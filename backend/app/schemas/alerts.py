from datetime import datetime
from pydantic import BaseModel
from typing import Literal


class AlertResponse(BaseModel):
    id: int
    device_id: int
    rule_key: str
    title: str
    description: str
    severity: str
    status: str
    event_count: int
    first_seen: datetime
    last_seen: datetime
    created_at: datetime

    model_config = {"from_attributes": True}

class AlertStatusUpdate(BaseModel):
    status: Literal["open", "investigating", "resolved"]
