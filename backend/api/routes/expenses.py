from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from database.models import Expense, User
from api.deps import get_db, get_current_user

router = APIRouter()

@router.get("/")
async def get_expenses(skip: int = 0, limit: int = 20, db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    result = await db.execute(
        select(Expense).join(User).offset(skip).limit(limit).order_by(Expense.created_at.desc())
    )
    expenses = result.scalars().all()
    total_result = await db.execute(select(func.count(Expense.id)))
    total = total_result.scalar() or 0
    
    data = []
    for e in expenses:
        user_result = await db.execute(select(User).where(User.id == e.user_id))
        user = user_result.scalar_one_or_none()
        data.append({
            "id": e.id,
            "user_id": e.user_id,
            "amount": e.amount,
            "category": e.category,
            "description": e.description,
            "input_type": e.input_type,
            "created_at": e.created_at.isoformat() if e.created_at else None,
            "user": {
                "first_name": user.first_name if user else None,
                "last_name": user.last_name if user else None,
                "telegram_id": user.telegram_id if user else None,
            } if user else None,
        })
    
    return {"data": data, "total": total}

@router.delete("/{expense_id}")
async def delete_expense(expense_id: str, db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    result = await db.execute(select(Expense).where(Expense.id == expense_id))
    expense = result.scalar_one_or_none()
    if not expense:
        return {"detail": "Topilmadi"}
    await db.delete(expense)
    await db.commit()
    return {"detail": "O'chirildi"}
