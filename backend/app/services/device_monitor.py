from datetime import datetime, timedelta, timezone

from sqlalchemy.orm import Session

from app.models.device import Device


OFFLINE_THRESHOLD_MINUTES = 3


def update_device_statuses(db: Session):
    now = datetime.now(timezone.utc)

    cutoff = now - timedelta(minutes=OFFLINE_THRESHOLD_MINUTES)

    devices = db.query(Device).all()

    updated_count = 0

    for device in devices:
        if device.last_seen is None:
            new_status = "offline"
        elif device.last_seen < cutoff:
            new_status = "offline"
        else:
            new_status = "online"

        if device.status != new_status:
            device.status = new_status
            updated_count += 1

    db.commit()

    return updated_count