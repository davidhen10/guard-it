"""add per-device agent credentials

Revision ID: 2a6f41b9d03c
Revises: 07610b99e516
Create Date: 2026-12-06

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "2a6f41b9d03c"
down_revision: Union[str, Sequence[str], None] = "07610b99e516"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "devices",
        sa.Column("agent_key_hash", sa.String(length=64), nullable=True),
    )
    op.create_index(
        "ix_devices_agent_key_hash",
        "devices",
        ["agent_key_hash"],
        unique=True,
    )


def downgrade() -> None:
    op.drop_index("ix_devices_agent_key_hash", table_name="devices")
    op.drop_column("devices", "agent_key_hash")
