from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from api.deps import get_db, get_current_user
from services.expense_service import generate_excel_report
import io

router = APIRouter()

@router.get("/all")
async def export_all(period: str = "month", db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    excel_data = await generate_excel_report(db, period=period)
    if not excel_data:
        return {"detail": "Ma'lumot topilmadi"}
    return StreamingResponse(
        io.BytesIO(excel_data),
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f"attachment; filename=hisobot_{period}.xlsx"},
    )
