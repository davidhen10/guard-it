
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.alert import Alert
from app.schemas.alerts import AlertResponse, AlertStatusUpdate
from app.models.audit_log import AuditLog
from app.api.deps import get_current_user
from app.models.user import User

router = APIRouter(
    prefix="/api/alerts",
    tags=["Alerts"]
)


@router.get("/", response_model=list[AlertResponse])
def get_alerts(
    db: Session = Depends(get_db), 
    current_user: User = Depends(get_current_user)

):
    return (
        db.query(Alert)
        .order_by(Alert.created_at.desc())
        .all()
    )


@router.get("/{alert_id}", response_model=AlertResponse)
def get_alert(
    alert_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    alert = db.get(Alert, alert_id)

    if not alert:
        raise HTTPException(
            status_code=404,
            detail="Alert not found"
        )

    return alert



@router.patch("/{alert_id}/status", response_model=AlertResponse)
def update_alert_status(
    alert_id: int,
    status_data: AlertStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    alert = db.get(Alert, alert_id)

    if not alert:
        raise HTTPException(
            status_code=404,
            detail="Alert not found"
        )

    old_status = alert.status
    new_status = status_data.status

    if old_status == new_status:
        return alert

    alert.status = new_status

    audit_entry = AuditLog(
        actor="system",
        action="alert_status_changed",
        resource_type="alert",
        resource_id=alert.id,
        details=(
            f"Alert status changed from "
            f"{old_status} to {new_status}"
        )
    )

    db.add(audit_entry)
    db.commit()
    db.refresh(alert)

    return alert


