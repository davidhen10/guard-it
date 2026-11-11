
from datetime import datetime, timedelta, timezone

from sqlalchemy.orm import Session

from app.models.event import SecurityEvent
from app.models.alert import Alert


FAILED_LOGIN_EVENT_ID = 4625
FAILED_LOGIN_THRESHOLD = 5
FAILED_LOGIN_WINDOW_MINUTES = 10


def detect_repeated_failed_logins(
    db: Session,
    device_id: int
):
    now = datetime.now(timezone.utc)
    window_start = now - timedelta(
        minutes=FAILED_LOGIN_WINDOW_MINUTES
    )

    events = (
        db.query(SecurityEvent)
        .filter(
            SecurityEvent.device_id == device_id,
            SecurityEvent.event_id == FAILED_LOGIN_EVENT_ID,
            SecurityEvent.occurred_at >= window_start,
            SecurityEvent.occurred_at <= now
        )
        .order_by(SecurityEvent.occurred_at.asc())
        .all()
    )

    if len(events) < FAILED_LOGIN_THRESHOLD:
        return None

    # Use the latest 10-minute detection window.
    latest_events = events[-FAILED_LOGIN_THRESHOLD:]

    first_seen = latest_events[0].occurred_at
    last_seen = latest_events[-1].occurred_at

    # Make sure the selected events fit within 10 minutes.
    if last_seen - first_seen > timedelta(
        minutes=FAILED_LOGIN_WINDOW_MINUTES
    ):
        return None

    rule_key = (
        f"repeated-failed-logins:"
        f"{device_id}:"
        f"{last_seen.isoformat()}"
    )

    existing_alert = (
        db.query(Alert)
        .filter(Alert.rule_key == rule_key)
        .first()
    )

    if existing_alert:
        return existing_alert

    alert = Alert(
        device_id=device_id,
        rule_key=rule_key,
        title="Repeated Failed Login Attempts",
        description=(
            f"Detected {len(latest_events)} failed login "
            f"attempts within "
            f"{FAILED_LOGIN_WINDOW_MINUTES} minutes."
        ),
        severity="high",
        status="open",
        event_count=len(latest_events),
        first_seen=first_seen,
        last_seen=last_seen
    )

    db.add(alert)
    db.commit()
    db.refresh(alert)

    return alert
