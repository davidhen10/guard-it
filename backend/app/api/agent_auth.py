import hashlib
from pathlib import Path

from dotenv import load_dotenv
from fastapi import Depends, Header, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.device import Device

env_path = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(env_path)


def hash_agent_key(agent_key: str) -> str:
    return hashlib.sha256(agent_key.encode("utf-8")).hexdigest()


def verify_agent_key(
    x_agent_key: str = Header(...),
    db: Session = Depends(get_db),
) -> Device:
    key_hash = hash_agent_key(x_agent_key)
    device = (
        db.query(Device)
        .filter(Device.agent_key_hash == key_hash)
        .first()
    )

    if not device:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid device credentials",
        )

    return device