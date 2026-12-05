import csv
from datetime import datetime
from io import StringIO

from fastapi import APIRouter, Depends, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.database import get_db
from app.models.alert import Alert
from app.models.event import SecurityEvent
from app.models.user import User

router = APIRouter(prefix="/api/reports", tags=["Reports"])


def safe_cell(value):
    text = "" if value is None else str(value)
    # Prevent spreadsheet formula execution when CSV files are opened.
    if text.startswith(("=", "+", "-", "@", "\\t", "\\r")):
        return "'" + text
    return text


def csv_response(filename: str, rows: list[list[str]]):
    output = StringIO()
    writer = csv.writer(output)
    writer.writerows([[safe_cell(cell) for cell in row] for row in rows])
    output.seek(0)
    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/events.csv")
def export_events(
    since: datetime | None = Query(default=None),
    until: datetime | None = Query(default=None),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    query = db.query(SecurityEvent)
    if since:
        query = query.filter(SecurityEvent.occurred_at >= since)
    if until:
        query = query.filter(SecurityEvent.occurred_at <= until)

    events = query.order_by(SecurityEvent.occurred_at.desc()).limit(10000).all()
    rows = [["id", "device_id", "event_id", "event_type", "severity", "source", "message", "occurred_at", "received_at"]]
    rows.extend([
        [
            str(e.id), str(e.device_id), str(e.event_id), e.event_type,
            e.severity, e.source, e.message or "",
            e.occurred_at.isoformat(), e.received_at.isoformat(),
        ]
        for e in events
    ])
    return csv_response("guard-security-events.csv", rows)


@router.get("/alerts.csv")
def export_alerts(
    since: datetime | None = Query(default=None),
    until: datetime | None = Query(default=None),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    query = db.query(Alert)
    if since:
        query = query.filter(Alert.created_at >= since)
    if until:
        query = query.filter(Alert.created_at <= until)

    alerts = query.order_by(Alert.created_at.desc()).limit(10000).all()
    rows = [["id", "device_id", "title", "severity", "status", "event_count", "description", "first_seen", "last_seen", "created_at"]]
    rows.extend([
        [
            str(a.id), str(a.device_id), a.title, a.severity, a.status,
            str(a.event_count), a.description, a.first_seen.isoformat(),
            a.last_seen.isoformat(), a.created_at.isoformat(),
        ]
        for a in alerts
    ])
    return csv_response("guard-security-alerts.csv", rows)
