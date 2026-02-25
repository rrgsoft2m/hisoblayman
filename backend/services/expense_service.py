from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from database.models import Expense
from datetime import datetime, timedelta
import io

async def create_expense(db: AsyncSession, user_id: str, amount: float, category: str, description: str = None, input_type: str = "manual") -> Expense:
    expense = Expense(user_id=user_id, amount=amount, category=category, description=description, input_type=input_type)
    db.add(expense)
    await db.commit()
    await db.refresh(expense)
    return expense

async def get_user_expenses(db: AsyncSession, user_id: str, limit: int = 10):
    result = await db.execute(
        select(Expense).where(Expense.user_id == user_id).order_by(Expense.created_at.desc()).limit(limit)
    )
    return result.scalars().all()

def _get_period_start(period: str) -> datetime:
    now = datetime.utcnow()
    if period == "week":
        return now - timedelta(days=7)
    elif period == "year":
        return now - timedelta(days=365)
    return now - timedelta(days=30)

async def get_expense_summary(db: AsyncSession, user_id: str, period: str = "month"):
    start = _get_period_start(period)
    
    total_q = await db.execute(
        select(func.sum(Expense.amount), func.count(Expense.id))
        .where(Expense.user_id == user_id, Expense.created_at >= start)
    )
    row = total_q.one()
    total_amount = row[0] or 0
    total_count = row[1] or 0

    cat_q = await db.execute(
        select(Expense.category, func.sum(Expense.amount).label("total"), func.count(Expense.id).label("count"))
        .where(Expense.user_id == user_id, Expense.created_at >= start)
        .group_by(Expense.category)
        .order_by(func.sum(Expense.amount).desc())
    )
    categories = [{"category": r[0], "total": r[1], "count": r[2]} for r in cat_q.all()]

    return {"total_amount": total_amount, "total_count": total_count, "categories": categories}

async def generate_excel_report(db: AsyncSession, user_id: str = None, period: str = "month"):
    try:
        import openpyxl
        start = _get_period_start(period)
        
        query = select(Expense).where(Expense.created_at >= start).order_by(Expense.created_at.desc())
        if user_id:
            query = query.where(Expense.user_id == user_id)
        
        result = await db.execute(query)
        expenses = result.scalars().all()
        
        if not expenses:
            return None
        
        wb = openpyxl.Workbook()
        ws = wb.active
        ws.title = "Xarajatlar"
        ws.append(["#", "Miqdor", "Kategoriya", "Tavsif", "Turi", "Sana"])
        
        for i, e in enumerate(expenses, 1):
            ws.append([i, e.amount, e.category, e.description or "-", e.input_type, str(e.created_at) if e.created_at else "-"])
        
        output = io.BytesIO()
        wb.save(output)
        return output.getvalue()
    except Exception as e:
        print(f"Excel error: {e}")
        return None
