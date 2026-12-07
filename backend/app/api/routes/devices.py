from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timezone

from app.database import get_db
from app.models.device import Device
from app.schemas.device import DeviceCreate, DeviceResponse
from app.api.deps import get_current_user
from app.api.agent_auth import verify_agent_key
from app.models.user import User

router = APIRouter(
    prefix="/api/devices",
    tags=["Devices"]
)



@router.post("/register", response_model=DeviceResponse, status_code=201)
def register_device(
    device_data: DeviceCreate,
    db: Session = Depends(get_db),
    agent_device: Device = Depends(verify_agent_key),
):
    if agent_device.hostname.casefold() != device_data.hostname.casefold():
        raise HTTPException(
            status_code=403,
            detail="Device credentials do not match this hostname",
        )

    agent_device.operating_system = device_data.operating_system
    agent_device.ip_address = device_data.ip_address or "Unknown"
    agent_device.status = "online"
    agent_device.last_seen = datetime.now(timezone.utc)

    db.commit()
    db.refresh(agent_device)

    return agent_device



@router.get("/", response_model=list[DeviceResponse])
def get_devices(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Device).order_by(Device.id.desc()).all()
