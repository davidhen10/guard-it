from pydantic import BaseModel
from datetime import datetime

class DeviceCreate(BaseModel):
  hostname: str
  operating_system: str
  ip_address: str | None = None

class DeviceResponse(BaseModel):
  id: int
  hostname: str
  operating_system: str
  ip_address: str | None
  status: str
  last_seen: datetime | None
  created_at: datetime

  model_config = {"from_attributes": True}