from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.device import Device
from app.schemas.device import DeviceCreate, DeviceResponse
from app.api.deps import get_current_user
from app.models.user import User

router = APIRouter(
    prefix="/api/devices",
    tags=["Devices"]
)


@router.post("/", response_model=DeviceResponse, status_code=201)
def register_device(
    device_data: DeviceCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    device = Device(
        hostname=device_data.hostname,
        operating_system=device_data.operating_system,
        ip_address=device_data.ip_address,
        status="offline"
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