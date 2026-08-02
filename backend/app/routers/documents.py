from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.auth import get_current_admin, get_current_user
from app.database import get_db
from app.models import Document, DocumentRecipient, User, UserRole
from app.schemas import DocumentOut, PresignedDownload
from app.storage import generate_download_url

router = APIRouter()


@router.get("", response_model=list[DocumentOut])
async def list_my_documents(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Document)
        .join(DocumentRecipient)
        .where(
            DocumentRecipient.user_id == current_user.id,
            Document.deleted_at.is_(None),
        )
        .options(
            selectinload(Document.recipients).selectinload(DocumentRecipient.user),
            selectinload(Document.uploaded_by),
        )
        .order_by(Document.uploaded_at.desc())
    )
    return result.scalars().all()


@router.get("/{document_id}/download", response_model=PresignedDownload)
async def download_document(
    document_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Document)
        .where(Document.id == document_id, Document.deleted_at.is_(None))
        .options(selectinload(Document.recipients))
    )
    document = result.scalar_one_or_none()
    if document is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")

    # Admins can download any document; users only their assigned ones.
    if current_user.role != UserRole.ADMIN:
        recipient_ids = {str(recipient.user_id) for recipient in document.recipients}
        if str(current_user.id) not in recipient_ids:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have access to this document",
            )

    download_url = generate_download_url(document.storage_key)
    return {"download_url": download_url}
