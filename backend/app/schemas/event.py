from datetime import datetime
from pydantic import BaseModel


class SecurityEventCreate(BaseModel):
    device_id: int
    event_id: int
    event_type: str
    severity: str = "low"
    source: str
    message: str | None = None
    occurred_at: datetime


class SecurityEventResponse(BaseModel):
    id: int
    device_id: int
    event_id: int
    event_type: str
    severity: str
    source: str
    message: str | None
    occurred_at: datetime
    received_at: datetime

    model_config = {"from_attributes": True}