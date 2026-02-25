from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database.models import User

async def get_or_create_user(db: AsyncSession, telegram_id: int, first_name: str = None, last_name: str = None) -> User:
    result = await db.execute(select(User).where(User.telegram_id == telegram_id))
    user = result.scalar_one_or_none()
    if user:
        if first_name and user.first_name != first_name:
            user.first_name = first_name
        if last_name and user.last_name != last_name:
            user.last_name = last_name
        await db.commit()
        return user
    
    user = User(telegram_id=telegram_id, first_name=first_name, last_name=last_name)
    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user

async def set_user_language(db: AsyncSession, telegram_id: int, language: str):
    result = await db.execute(select(User).where(User.telegram_id == telegram_id))
    user = result.scalar_one_or_none()
    if user:
        user.language = language
        await db.commit()
    return user

async def set_user_phone(db: AsyncSession, telegram_id: int, phone: str):
    result = await db.execute(select(User).where(User.telegram_id == telegram_id))
    user = result.scalar_one_or_none()
    if user:
        user.phone = phone
        await db.commit()
    return user
