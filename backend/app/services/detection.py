from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session

from app.models.alert import Alert
from app.models.event import SecurityEvent


FAILED_LOGIN_EVENT_ID = 4625
FAILED_LOGIN_THRESHOLD = 5
FAILED_LOGIN_WINDOW_MINUTES = 10

# Event IDs collected from Windows Security and PowerShell logs.
EVENT_RULES = {
    4720: {
        "key": "new-local-account",
        "title": "New Windows Account Created",
        "description": "Windows reported that a new user account was created.",
        "severity": "medium",
    },
    4732: {
        "key": "local-admin-group-change",
        "title": "Local Security Group Membership Changed",
        "description": "A user was added to a local security-enabled group. Review whether the group is privileged.",
        "severity": "high",
    },
    4728: {
        "key": "global-admin-group-change",
        "title": "Global Security Group Membership Changed",
        "description": "A user was added to a global security-enabled group. Review whether the group is privileged.",
        "severity": "high",
    },
    1102: {
        "key": "security-log-cleared",
        "title": "Windows Security Log Cleared",
        "description": "The Windows Security audit log was cleared.",
        "severity": "critical",
    },
}


def _upsert_alert(
    db: Session,
    *,
    device_id: int,
    rule_key: str,
    title: str,
    description: str,
    severity: str,
    first_seen: datetime,
    last_seen: datetime,
    event_count: int = 1,
) -> Alert:
    """Update an unresolved alert for this rule, or create a new incident."""
    existing = (
        db.query(Alert)
        .filter(
            Alert.device_id == device_id,
            Alert.rule_key == rule_key,
            Alert.status != "resolved",
        )
        .order_by(Alert.created_at.desc())
        .first()
    )

    if existing:
        existing.event_count += event_count
        existing.last_seen = max(existing.last_seen, last_seen)
        existing.first_seen = min(existing.first_seen, first_seen)
        existing.description = description
        db.commit()
        db.refresh(existing)
        return existing

    alert = Alert(
        device_id=device_id,
        rule_key=rule_key,
        title=title,
        description=description,
        severity=severity,
        status="open",
        event_count=event_count,
        first_seen=first_seen,
        last_seen=last_seen,
    )
    db.add(alert)
    db.commit()
    db.refresh(alert)
    return alert


def detect_repeated_failed_logins(db: Session, device_id: int):
    now = datetime.now(timezone.utc)
    window_start = now - timedelta(minutes=FAILED_LOGIN_WINDOW_MINUTES)

    events = (
        db.query(SecurityEvent)
        .filter(
            SecurityEvent.device_id == device_id,
            SecurityEvent.event_id == FAILED_LOGIN_EVENT_ID,
            SecurityEvent.occurred_at >= window_start,
            SecurityEvent.occurred_at <= now,
        )
        .order_by(SecurityEvent.occurred_at.asc())
        .all()
    )

    if len(events) < FAILED_LOGIN_THRESHOLD:
        return None

    latest_events = events[-FAILED_LOGIN_THRESHOLD:]
    first_seen = latest_events[0].occurred_at
    last_seen = latest_events[-1].occurred_at
    if last_seen - first_seen > timedelta(minutes=FAILED_LOGIN_WINDOW_MINUTES):
        return None

    rule_key = f"repeated-failed-logins:{device_id}"
    existing = (
        db.query(Alert)
        .filter(
            Alert.device_id == device_id,
            Alert.rule_key == rule_key,
            Alert.status != "resolved",
        )
        .order_by(Alert.created_at.desc())
        .first()
    )

    if existing:
        existing.event_count = max(existing.event_count, len(events))
        existing.first_seen = min(existing.first_seen, first_seen)
        existing.last_seen = max(existing.last_seen, last_seen)
        db.commit()
        db.refresh(existing)
        return existing

    alert = Alert(
        device_id=device_id,
        rule_key=rule_key,
        title="Repeated Failed Login Attempts",
        description=(
            f"Detected {len(events)} failed login attempts within "
            f"{FAILED_LOGIN_WINDOW_MINUTES} minutes."
        ),
        severity="high",
        status="open",
        event_count=len(events),
        first_seen=first_seen,
        last_seen=last_seen,
    )
    db.add(alert)
    db.commit()
    db.refresh(alert)
    return alert


def detect_event_rules(db: Session, event: SecurityEvent):
    """Create alerts for high-signal Windows audit events."""
    rule = EVENT_RULES.get(event.event_id)

    if rule:
        return _upsert_alert(
            db,
            device_id=event.device_id,
            rule_key=f"{rule['key']}:{event.device_id}",
            title=rule["title"],
            description=rule["description"],
            severity=rule["severity"],
            first_seen=event.occurred_at,
            last_seen=event.occurred_at,
        )

    if event.event_id == 4104:
        text = (event.message or "").lower()
        suspicious_terms = (
            "downloadstring",
            "invoke-webrequest",
            "encodedcommand",
            "frombase64string",
            "start-bitstransfer",
            "invoke-expression",
            " iwr ",
            " iex ",
        )
        if any(term in text for term in suspicious_terms):
            return _upsert_alert(
                db,
                device_id=event.device_id,
                rule_key=f"suspicious-powershell:{event.device_id}",
                title="Potentially Suspicious PowerShell Activity",
                description=(
                    "A PowerShell script block contained a pattern commonly "
                    "associated with encoded commands or remote content retrieval. "
                    "Review the full event before deciding whether it is malicious."
                ),
                severity="high",
                first_seen=event.occurred_at,
                last_seen=event.occurred_at,
            )

    return None
