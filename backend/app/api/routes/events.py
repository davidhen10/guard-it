from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.device import Device
from app.models.event import SecurityEvent
from app.schemas.event import SecurityEventCreate, SecurityEventResponse
from app.api.deps import get_current_user
from app.api.agent_auth import verify_agent_key
from app.models.user import User
from app.services.detection import (
    detect_event_rules,
    detect_repeated_failed_logins,
)

router = APIRouter(prefix="/api/events", tags=["Security Events"])


def save_event(event_data: SecurityEventCreate, db: Session):
    device = db.get(Device, event_data.device_id)
    if not device:
        raise HTTPException(status_code=404, detail="Device not found")

    event = SecurityEvent(**event_data.model_dump())
    db.add(event)
    db.commit()
    db.refresh(event)

    # Any Windows event with a configured rule is evaluated immediately.
    detect_event_rules(db, event)

    if event.event_id == 4625:
        detect_repeated_failed_logins(db=db, device_id=event.device_id)

    return event


@router.post("/", response_model=SecurityEventResponse, status_code=201)
def create_event(
    event_data: SecurityEventCreate,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    return save_event(event_data, db)


@router.post("/agent", response_model=SecurityEventResponse, status_code=201)
def create_agent_event(
    event_data: SecurityEventCreate,
    db: Session = Depends(get_db),
    agent_device: Device = Depends(verify_agent_key),
):
    if event_data.device_id != agent_device.id:
        raise HTTPException(
            status_code=403,
            detail="Device credentials cannot submit events for another device",
        )

    return save_event(event_data, db)


@router.get("/", response_model=list[SecurityEventResponse])
def get_events(
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    return (
        db.query(SecurityEvent)
        .order_by(SecurityEvent.occurred_at.desc())
        .limit(1000)
        .all()
    )
