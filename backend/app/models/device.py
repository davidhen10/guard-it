from sqlalchemy import String, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column
from app.database import Base

class Device(Base):
  __tablename__ = "devices"

  id: Mapped[int] = mapped_column(primary_key=True, index=True)

  hostname: Mapped[str] = mapped_column(
    String(255),
    nullable=False
  )

  agent_key_hash: Mapped[str | None] = mapped_column(
    String(64),
    nullable=True,
    unique=True,
    index=True,
  )

  operating_system: Mapped[str] = mapped_column(
    String(100),
    nullable=False
  )

  ip_address: Mapped[str] = mapped_column(
    String(30),
    default="offline",
    nullable=False
  )

  status: Mapped[str] = mapped_column(
    String(30),
    default="offline",
    nullable=False
  )

  last_seen: Mapped[DateTime | None] = mapped_column(
    DateTime(timezone=True),
    nullable=True
  )

  created_at: Mapped[DateTime] = mapped_column(
    DateTime(timezone=True),
    server_default=func.now(),
    nullable=False
  )