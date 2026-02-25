from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from database.models import User
from api.deps import get_db, get_current_user

router = APIRouter()

@router.get("/")
async def get_users(skip: int = 0, limit: int = 20, db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    result = await db.execute(select(User).offset(skip).limit(limit).order_by(User.created_at.desc()))
    users = result.scalars().all()
    total_result = await db.execute(select(func.count(User.id)))
    total = total_result.scalar() or 0
    return {
        "data": [
            {
                "id": u.id,
                "telegram_id": u.telegram_id,
                "first_name": u.first_name,
                "last_name": u.last_name,
                "phone": u.phone,
                "language": u.language,
                "created_at": u.created_at.isoformat() if u.created_at else None,
            }
            for u in users
        ],
        "total": total,
    }
