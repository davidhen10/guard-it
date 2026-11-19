
import platform
import socket
import time
import psutil
import requests

from config import API_BASE_URL, AGENT_API_KEY, HEARTBEAT_INTERVAL


HEADERS = {
    "X-Agent-Key": AGENT_API_KEY
}


def get_system_info():
    hostname = socket.gethostname()

    try:
        ip_address = socket.gethostbyname(hostname)
    except socket.gaierror:
        ip_address = None

    operating_system = f"{platform.system()} {platform.release()}"

    return {
        "hostname": hostname,
        "operating_system": operating_system,
        "ip_address": ip_address,
    }


def register_device():
    system_info = get_system_info()

    print("Registering Windows device...")

    try:
        response = requests.post(
            f"{API_BASE_URL}/devices/register",
            json=system_info,
            headers=HEADERS,
            timeout=10,
        )

        response.raise_for_status()

        device = response.json()

        print(f"Device registered successfully: {device['hostname']}")
        print(f"Device ID: {device['id']}")

        return device

    except requests.RequestException as error:
        print(f"Registration failed: {error}")
        return None


def collect_metrics():
    return {
        "cpu_usage": psutil.cpu_percent(interval=1),
        "memory_usage": psutil.virtual_memory().percent,
        "disk_usage": psutil.disk_usage("C:\\").percent,
    }


def send_metrics(device_id):
    metrics = collect_metrics()

    payload = {
        "device_id": device_id,
        **metrics,
    }

    try:
        response = requests.post(
            f"{API_BASE_URL}/metrics/",
            json=payload,
            headers=HEADERS,
            timeout=10,
        )

        response.raise_for_status()

        print(
            f"Metrics sent | "
            f"CPU: {metrics['cpu_usage']}% | "
            f"RAM: {metrics['memory_usage']}% | "
            f"Disk: {metrics['disk_usage']}%"
        )

    except requests.RequestException as error:
        print(f"Metrics submission failed: {error}")


def main():
    device = register_device()

    if not device:
        return

    device_id = device["id"]

    print("\nStarting monitoring agent...")
    print(f"Sending metrics every {HEARTBEAT_INTERVAL} seconds.")
    print("Press CTRL+C to stop.\n")

    while True:
        send_metrics(device_id)
        time.sleep(HEARTBEAT_INTERVAL)


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\nMonitoring agent stopped.")
