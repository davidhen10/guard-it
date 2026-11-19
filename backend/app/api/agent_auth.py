import os
import secrets

from fastapi import Header, HTTPException, status
from dotenv import load_dotenv
from pathlib import Path

env_path = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(env_path)

AGENT_API_KEY = os.getenv("AGENT_API_KEY")


def verify_agent_key(
    x_agent_key: str = Header(...)
):
    if not AGENT_API_KEY:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Agent authentication is not configured"
        )

    if not secrets.compare_digest(x_agent_key, AGENT_API_KEY):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid agent API key"
        )

    return True