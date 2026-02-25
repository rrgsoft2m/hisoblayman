from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from database.models import User, Expense
from api.deps import get_db, get_current_user

router = APIRouter()

@router.get("/dashboard")
async def get_dashboard_stats(db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    total_users = (await db.execute(select(func.count(User.id)))).scalar() or 0
    total_expenses = (await db.execute(select(func.count(Expense.id)))).scalar() or 0
    total_amount = (await db.execute(select(func.sum(Expense.amount)))).scalar() or 0
    avg_amount = (await db.execute(select(func.avg(Expense.amount)))).scalar() or 0

    # Recent expenses
    recent_result = await db.execute(
        select(Expense).join(User).order_by(Expense.created_at.desc()).limit(10)
    )
    recent = recent_result.scalars().all()

    recent_data = []
    for e in recent:
        user_result = await db.execute(select(User).where(User.id == e.user_id))
        user = user_result.scalar_one_or_none()
        recent_data.append({
            "id": e.id,
            "amount": e.amount,
            "category": e.category,
            "description": e.description,
            "created_at": e.created_at.isoformat() if e.created_at else None,
            "user": {"first_name": user.first_name if user else "Noma'lum"},
        })

    # By category
    cat_result = await db.execute(
        select(Expense.category, func.sum(Expense.amount).label("total"), func.count(Expense.id).label("count"))
        .group_by(Expense.category)
    )
    categories = [{"category": r[0], "total": r[1], "count": r[2]} for r in cat_result.all()]

    return {
        "total_users": total_users,
        "total_expenses": total_expenses,
        "total_amount": total_amount,
        "avg_amount": round(avg_amount, 0),
        "recent_expenses": recent_data,
        "categories": categories,
    }
