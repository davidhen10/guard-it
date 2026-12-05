import json
import platform
import socket
import subprocess
import time

import psutil
import requests

from config import (
    API_BASE_URL,
    AGENT_API_KEY,
    HEARTBEAT_INTERVAL,
    EVENT_POLL_INTERVAL,
    STATE_FILE,
)

HEADERS = {"X-Agent-Key": AGENT_API_KEY}
SECURITY_LOG = "Security"
POWERSHELL_LOG = "Microsoft-Windows-PowerShell/Operational"

# Read-only collection: the agent never executes commands from the server.
WATCHED_EVENTS = {
    4625: ("Failed Windows Logon", "medium"),
    4720: ("Windows User Account Created", "medium"),
    4732: ("Local Security Group Membership Changed", "high"),
    4728: ("Global Security Group Membership Changed", "high"),
    1102: ("Windows Security Log Cleared", "critical"),
    4104: ("PowerShell Script Block Logged", "low"),
}

REQUEST_TIMEOUT = 15


def load_state():
    try:
        with open(STATE_FILE, "r", encoding="utf-8") as file:
            return json.load(file)
    except (FileNotFoundError, json.JSONDecodeError, OSError):
        return {}


def save_state(state):
    temporary = STATE_FILE.with_suffix(".tmp")
    with open(temporary, "w", encoding="utf-8") as file:
        json.dump(state, file, indent=2)
    temporary.replace(STATE_FILE)


def get_system_info():
    hostname = socket.gethostname()
    try:
        ip_address = socket.gethostbyname(hostname)
    except socket.gaierror:
        ip_address = None

    return {
        "hostname": hostname,
        "operating_system": f"{platform.system()} {platform.release()}",
        "ip_address": ip_address,
    }


def register_device():
    print("Registering Windows endpoint...")
    try:
        response = requests.post(
            f"{API_BASE_URL}/devices/register",
            json=get_system_info(),
            headers=HEADERS,
            timeout=REQUEST_TIMEOUT,
        )
        response.raise_for_status()
        device = response.json()
        print(f"Registered {device['hostname']} (device ID {device['id']}).")
        return device
    except requests.RequestException as error:
        print(f"Device registration failed: {error}")
        return None


def collect_metrics():
    return {
        "cpu_usage": psutil.cpu_percent(interval=1),
        "memory_usage": psutil.virtual_memory().percent,
        "disk_usage": psutil.disk_usage("C:\\").percent,
    }


def send_metrics(device_id):
    payload = {"device_id": device_id, **collect_metrics()}
    try:
        response = requests.post(
            f"{API_BASE_URL}/metrics/",
            json=payload,
            headers=HEADERS,
            timeout=REQUEST_TIMEOUT,
        )
        response.raise_for_status()
        print(
            f"Metrics sent | CPU {payload['cpu_usage']:.1f}% | "
            f"RAM {payload['memory_usage']:.1f}% | "
            f"Disk {payload['disk_usage']:.1f}%"
        )
    except requests.RequestException as error:
        print(f"Metrics submission failed: {error}")


def post_event(payload):
    response = requests.post(
        f"{API_BASE_URL}/events/agent",
        json=payload,
        headers=HEADERS,
        timeout=REQUEST_TIMEOUT,
    )
    response.raise_for_status()


def read_new_records(channel, last_record_number):
    """Use Get-WinEvent to query modern Windows event channels."""
    event_ids = "4625 or 4720 or 4732 or 4728 or 1102" if channel == SECURITY_LOG else "4104"
    xpath = (
        f"*[System[({ 'EventID=' + event_ids.replace(' or ', ' or EventID=') }) "
        f"and (EventRecordID > {last_record_number})]]"
    )

    script = f"""
$OutputEncoding = [Console]::OutputEncoding = [System.Text.UTF8Encoding]::new()
try {{
    $items = Get-WinEvent -LogName '{channel}' -FilterXPath \"{xpath}\" -Oldest -MaxEvents 500 -ErrorAction Stop
    $items | Select-Object `
        @{{Name='RecordId';Expression={{$_.RecordId}}}}, `
        @{{Name='EventId';Expression={{$_.Id}}}}, `
        @{{Name='Provider';Expression={{$_.ProviderName}}}}, `
        @{{Name='OccurredAt';Expression={{$_.TimeCreated.ToUniversalTime().ToString('o')}}}}, `
        @{{Name='Message';Expression={{$_.Message}}}} |
        ConvertTo-Json -Compress -Depth 3
}} catch {{
    if ($_.FullyQualifiedErrorId -like 'NoMatchingEventsFound*') {{
        '[]'
    }} else {{
        Write-Error $_
        exit 1
    }}
}}
"""
    result = subprocess.run(
        [
            "powershell.exe", "-NoProfile", "-NonInteractive",
            "-Command", script,
        ],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        timeout=35,
    )
    if result.returncode != 0:
        raise RuntimeError(result.stderr.strip() or "Get-WinEvent failed")

    output = result.stdout.strip()
    if not output:
        return []

    parsed = json.loads(output)
    if isinstance(parsed, dict):
        parsed = [parsed]
    return sorted(parsed, key=lambda item: int(item["RecordId"]))


def record_to_payload(record, device_id, channel):
    event_id = int(record["EventId"])
    if event_id not in WATCHED_EVENTS:
        return None

    event_type, severity = WATCHED_EVENTS[event_id]
    message = (record.get("Message") or "").strip()
    if len(message) > 12000:
        message = message[:12000] + " [truncated]"

    return {
        "device_id": device_id,
        "event_id": event_id,
        "event_type": event_type,
        "severity": severity,
        "source": f"{channel} / {record.get('Provider', 'Windows')}",
        "message": message or None,
        "occurred_at": record["OccurredAt"],
    }


def collect_security_events(device_id):
    state = load_state()
    channels = (SECURITY_LOG, POWERSHELL_LOG)

    for channel in channels:
        last_record = int(state.get(channel, 0))
        try:
            records = read_new_records(channel, last_record)
        except Exception as error:
            print(
                f"Cannot read '{channel}': {error}. "
                "Check Windows Event Log permissions and channel availability."
            )
            continue

        for record in records:
            payload = record_to_payload(record, device_id, channel)
            if payload:
                try:
                    post_event(payload)
                    print(
                        f"Security event submitted: "
                        f"{payload['event_id']} from {channel}"
                    )
                except requests.RequestException as error:
                    print(f"Event submission failed; will retry next cycle: {error}")
                    break

            # Save each processed record so failed requests are retried.
            state[channel] = int(record["RecordId"])
            save_state(state)


def main():
    device = None
    while device is None:
        device = register_device()
        if device is None:
            print("Retrying registration in 30 seconds...")
            time.sleep(30)

    device_id = device["id"]
    print("\nGuard IT monitoring agent started.")
    print(f"Metrics interval: {HEARTBEAT_INTERVAL}s")
    print(f"Windows event scan interval: {EVENT_POLL_INTERVAL}s")
    print("Collection is read-only. Press CTRL+C to stop.\n")

    last_metrics = 0.0
    last_event_scan = 0.0

    while True:
        now = time.monotonic()

        if now - last_metrics >= HEARTBEAT_INTERVAL:
            send_metrics(device_id)
            last_metrics = now

        if now - last_event_scan >= EVENT_POLL_INTERVAL:
            collect_security_events(device_id)
            last_event_scan = now

        time.sleep(2)


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\nGuard IT monitoring agent stopped.")
