import secrets

from sqlalchemy import func

from app.api.agent_auth import hash_agent_key
from app.database import SessionLocal
from app.models.device import Device


def main():
    hostname = input("Windows device hostname: ").strip()
    if not hostname or len(hostname) > 255:
        raise SystemExit("Hostname must contain between 1 and 255 characters.")

    db = SessionLocal()
    try:
        device = (
            db.query(Device)
            .filter(func.lower(Device.hostname) == hostname.lower())
            .first()
        )

        if device and device.agent_key_hash:
            confirmation = input(
                "This device already has a key. Type ROTATE to replace it: "
            )
            if confirmation != "ROTATE":
                raise SystemExit("Credential rotation cancelled.")

        agent_key = secrets.token_urlsafe(32)
        if device:
            device.agent_key_hash = hash_agent_key(agent_key)
            device.status = "offline"
        else:
            device = Device(
                hostname=hostname,
                operating_system="Pending enrollment",
                ip_address="Not reported",
                status="offline",
                agent_key_hash=hash_agent_key(agent_key),
            )
            db.add(device)

        db.commit()
        print(f"Device credential created for {hostname}.")
        print("Copy this per-device key into that device's agent/.env:")
        print(agent_key)
        print("It will not be shown again.")
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    main()
