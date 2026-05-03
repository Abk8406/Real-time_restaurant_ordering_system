from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.deps import require_roles
from app.models import Order, Restaurant, User, UserRole
from app.schemas import UserRead


router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/users", response_model=list[UserRead])
def list_users(_: User = Depends(require_roles([UserRole.admin])), db: Session = Depends(get_db)):
    return db.query(User).order_by(User.created_at.desc()).all()


@router.get("/stats")
def stats(_: User = Depends(require_roles([UserRole.admin])), db: Session = Depends(get_db)):
    return {
        "users": db.query(User).count(),
        "restaurants": db.query(Restaurant).count(),
        "orders": db.query(Order).count(),
    }
