from fastapi import APIRouter, Depends
from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.api.deps import require_admin
from app.models.user import User
from app.database import get_db
from app.models.user import User
from app.schemas.auth import UserResponse, UserAdminUpdate
from app.models.audit_log import AuditLog

router = APIRouter(
    prefix="/api/admin",
    tags=["Administration"]
)


@router.get("/dashboard")
def admin_dashboard(
    current_user: User = Depends(require_admin)
):
    return {
        "message": "Welcome to the Sentinel IT admin dashboard",
        "user": current_user.email,
        "role": current_user.role
    }

@router.get("/users", response_model=list[UserResponse])
def get_users(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    return db.query(User).order_by(User.id.asc()).all()

@router.patch("/users/{user_id}", response_model=UserResponse)
def update_user(
    user_id: int,
    update_data: UserAdminUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    user = db.get(User, user_id)

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    if user.id == current_user.id and (
        update_data.role != "admin" or not update_data.is_active
    ):
        raise HTTPException(
            status_code=400,
            detail="You cannot remove your own admin access or deactivate your account"
        )

    old_role = user.role
    old_active = user.is_active

    user.role = update_data.role
    user.is_active = update_data.is_active

    if old_role != user.role or old_active != user.is_active:
        audit_entry = AuditLog(
            actor=current_user.email,
            action="user_updated",
            resource_type="user",
            resource_id=user.id,
            details=(
                f"Role: {old_role} -> {user.role}; "
                f"Active: {old_active} -> {user.is_active}"
            )
        )
        db.add(audit_entry)

    db.commit()
    db.refresh(user)

    return user