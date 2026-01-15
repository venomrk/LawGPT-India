from typing import List
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import io

from app.database import get_db
from app.models import User, UserDocument
from app.schemas import UserDocumentResponse
from app.routes.auth import get_current_user

router = APIRouter()


@router.get("/", response_model=List[UserDocumentResponse])
async def list_documents(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """List user's generated documents"""
    result = await db.execute(
        select(UserDocument)
        .where(UserDocument.user_id == current_user.id)
        .order_by(UserDocument.created_at.desc())
    )
    return result.scalars().all()


@router.get("/{document_id}")
async def get_document(
    document_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get a user document"""
    result = await db.execute(
        select(UserDocument)
        .where(UserDocument.id == document_id)
        .where(UserDocument.user_id == current_user.id)
    )
    document = result.scalar_one_or_none()
    
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    return {
        "id": document.id,
        "title": document.title,
        "content": document.content,
        "field_values": document.field_values,
        "status": document.status,
        "created_at": document.created_at
    }


@router.get("/{document_id}/download")
async def download_document(
    document_id: UUID,
    format: str = "txt",
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Download a document"""
    result = await db.execute(
        select(UserDocument)
        .where(UserDocument.id == document_id)
        .where(UserDocument.user_id == current_user.id)
    )
    document = result.scalar_one_or_none()
    
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # Generate file
    content = document.content or ""
    filename = f"{document.title or 'document'}.{format}"
    
    if format == "txt":
        media_type = "text/plain"
    elif format == "md":
        media_type = "text/markdown"
    else:
        media_type = "text/plain"
    
    return StreamingResponse(
        io.BytesIO(content.encode("utf-8")),
        media_type=media_type,
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )


@router.delete("/{document_id}")
async def delete_document(
    document_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Delete a user document"""
    result = await db.execute(
        select(UserDocument)
        .where(UserDocument.id == document_id)
        .where(UserDocument.user_id == current_user.id)
    )
    document = result.scalar_one_or_none()
    
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    
    await db.delete(document)
    return {"message": "Document deleted"}
