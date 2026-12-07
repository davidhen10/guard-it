from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timezone

from app.database import get_db
from app.models.device import Device
from app.models.device_metric import DeviceMetric
from app.schemas.device_metric import (
    DeviceMetricCreate,
    DeviceMetricResponse,
)
from app.api.agent_auth import verify_agent_key
from app.api.deps import get_current_user
from app.models.user import User

router = APIRouter(
    prefix="/api/metrics",
    tags=["Device Metrics"]
)


@router.post("/", response_model=DeviceMetricResponse, status_code=201)
def submit_metrics(
    metric_data: DeviceMetricCreate,
    db: Session = Depends(get_db),
    agent_device: Device = Depends(verify_agent_key),
):
    if metric_data.device_id != agent_device.id:
        raise HTTPException(
            status_code=403,
            detail="Device credentials cannot submit metrics for another device",
        )

    metric = DeviceMetric(**metric_data.model_dump())

    agent_device.status = "online"
    agent_device.last_seen = datetime.now(timezone.utc)

    db.add(metric)
    db.commit()
    db.refresh(metric)

    return metric


@router.get("/{device_id}", response_model=list[DeviceMetricResponse])
def get_device_metrics(
    device_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user)
):
    device = db.get(Device, device_id)

    if not device:
        raise HTTPException(status_code=404, detail="Device not found")

    return (
        db.query(DeviceMetric)
        .filter(DeviceMetric.device_id == device_id)
        .order_by(DeviceMetric.recorded_at.desc())
        .limit(100)
        .all()
    )