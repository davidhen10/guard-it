from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.api.deps import get_current_user
from app.models.user import User
from app.services.device_monitor import update_device_statuses

router = APIRouter(
    prefix="/api/monitor",
    tags=["Device Monitoring"]
)


@router.post("/check-offline")
def check_offline_devices(
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user)
):
    updated_count = update_device_statuses(db)

    return {
        "message": "Device status check completed",
        "updated_devices": updated_count
    }