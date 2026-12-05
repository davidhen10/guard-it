from datetime import datetime
from typing import Literal
from pydantic import BaseModel, Field


class SecurityEventCreate(BaseModel):
    device_id: int = Field(gt=0)
    event_id: int = Field(ge=0, le=65535)
    event_type: str = Field(min_length=1, max_length=100)
    severity: Literal["low", "medium", "high", "critical"] = "low"
    source: str = Field(min_length=1, max_length=255)
    message: str | None = Field(default=None, max_length=12000)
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