from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth import hash_password
from app.config import settings
from app.models import User, UserRole


async def seed_admin_user(db: AsyncSession) -> None:
    result = await db.execute(select(User).where(User.role == UserRole.ADMIN))
    if result.scalar_one_or_none():
        return

    admin = User(
        email=settings.admin_email,
        name="Admin",
        hashed_password=hash_password(settings.admin_password),
        role=UserRole.ADMIN,
        active=True,
    )
    db.add(admin)
    await db.commit()
