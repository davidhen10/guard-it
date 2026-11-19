from datetime import datetime
from pydantic import BaseModel, Field


class DeviceMetricCreate(BaseModel):
    device_id: int
    cpu_usage: float = Field(ge=0, le=100)
    memory_usage: float = Field(ge=0, le=100)
    disk_usage: float = Field(ge=0, le=100)


class DeviceMetricResponse(BaseModel):
    id: int
    device_id: int
    cpu_usage: float
    memory_usage: float
    disk_usage: float
    recorded_at: datetime

    model_config = {"from_attributes": True}