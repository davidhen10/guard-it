from getpass import getpass

from app.database import SessionLocal
from app.models.user import User
from app.services.security import hash_password


def main():
    email = input("Administrator email: ").strip().lower()
    full_name = input("Full name: ").strip()
    password = getpass("Password (minimum 12 characters): ")

    if len(password) < 12:
        raise SystemExit("Password must be at least 12 characters.")
    if len(password.encode("utf-8")) > 72:
        raise SystemExit("Password must be no more than 72 UTF-8 bytes.")

    db = SessionLocal()
    try:
        user = db.query(User).filter(User.email == email).first()
        if user:
            user.role = "admin"
            user.is_active = True
            user.full_name = full_name or user.full_name
            user.hashed_password = hash_password(password)
            print("Existing account promoted to administrator and password updated.")
        else:
            user = User(
                email=email,
                full_name=full_name,
                hashed_password=hash_password(password),
                role="admin",
                is_active=True,
            )
            db.add(user)
            print("Administrator account created.")

        db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    main()
