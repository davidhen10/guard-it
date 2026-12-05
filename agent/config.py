import os
from pathlib import Path

from dotenv import load_dotenv

AGENT_DIR = Path(__file__).resolve().parent
load_dotenv(AGENT_DIR / ".env")

API_BASE_URL = os.getenv("API_BASE_URL", "http://127.0.0.1:8000/api").rstrip("/")
AGENT_API_KEY = os.getenv("AGENT_API_KEY", "")
HEARTBEAT_INTERVAL = int(os.getenv("HEARTBEAT_INTERVAL", "60"))
EVENT_POLL_INTERVAL = int(os.getenv("EVENT_POLL_INTERVAL", "30"))
STATE_FILE = AGENT_DIR / "agent_state.json"

if not AGENT_API_KEY:
    raise RuntimeError(
        "AGENT_API_KEY is missing. Create agent/.env using agent/.env.example."
    )
