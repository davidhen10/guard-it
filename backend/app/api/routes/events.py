from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.device import Device
from app.models.event import SecurityEvent
from app.services.detection import detect_repeated_failed_logins
from app.schemas.event import (
    SecurityEventCreate,
    SecurityEventResponse
)
from app.api.deps import get_current_user
from app.models.user import User

router = APIRouter(
    prefix="/api/events",
    tags=["Security Events"]
)


@router.post("/", response_model=SecurityEventResponse, status_code=201)
def create_event(
    event_data: SecurityEventCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    device = db.get(Device, event_data.device_id)

    if not device:
        raise HTTPException(
            status_code=404,
            detail="Device not found"
        )

    event = SecurityEvent(**event_data.model_dump())

    db.add(event)
    db.commit()
    db.refresh(event)

    if event.event_id == 4625:
        detect_repeated_failed_logins(
            db=db,
            device_id=event.device_id
        )

    return event


@router.get("/", response_model=list[SecurityEventResponse])
def get_events(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return (
        db.query(SecurityEvent)
        .order_by(SecurityEvent.occurred_at.desc())
        .all()
    )