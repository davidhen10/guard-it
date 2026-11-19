from fastapi import APIRouter, Depends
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
    agent_authenticated: bool = Depends(verify_agent_key)
):
    device = (
        db.query(Device)
        .filter(Device.hostname == device_data.hostname)
        .first()
    )

    if device:
        device.operating_system = device_data.operating_system
        device.ip_address = device_data.ip_address
        device.status = "online"
        device.last_seen = datetime.now(timezone.utc)
    else:
        device = Device(
            hostname=device_data.hostname,
            operating_system=device_data.operating_system,
            ip_address=device_data.ip_address,
            status="online",
            last_seen=datetime.now(timezone.utc)
        )

        db.add(device)

    db.commit()
    db.refresh(device)

    return device



@router.get("/", response_model=list[DeviceResponse])
def get_devices(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Device).order_by(Device.id.desc()).all()
