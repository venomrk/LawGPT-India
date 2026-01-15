from typing import List
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from jinja2 import Template
import io

from app.database import get_db
from app.models import User, DocumentTemplate, UserDocument
from app.schemas import DocumentTemplateResponse, GenerateDocumentRequest, UserDocumentResponse
from app.routes.auth import get_current_user

router = APIRouter()


@router.get("/", response_model=List[DocumentTemplateResponse])
async def list_templates(
    category: str = None,
    db: AsyncSession = Depends(get_db)
):
    """List all document templates"""
    query = select(DocumentTemplate)
    if category:
        query = query.where(DocumentTemplate.category == category)
    
    result = await db.execute(query.order_by(DocumentTemplate.name))
    return result.scalars().all()


@router.get("/{template_id}", response_model=DocumentTemplateResponse)
async def get_template(
    template_id: UUID,
    db: AsyncSession = Depends(get_db)
):
    """Get a specific template"""
    result = await db.execute(
        select(DocumentTemplate).where(DocumentTemplate.id == template_id)
    )
    template = result.scalar_one_or_none()
    
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
    
    return template


@router.post("/generate", response_model=UserDocumentResponse)
async def generate_document(
    request: GenerateDocumentRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Generate a document from template"""
    # Get template
    result = await db.execute(
        select(DocumentTemplate).where(DocumentTemplate.id == request.template_id)
    )
    template = result.scalar_one_or_none()
    
    if not template:
        raise HTTPException(status_code=404, detail="Template not found")
    
    # Check premium access
    if template.is_premium and current_user.subscription_tier == "free":
        raise HTTPException(
            status_code=403,
            detail="Premium template requires Pro or Business subscription"
        )
    
    # Render template
    jinja_template = Template(template.template_content)
    rendered_content = jinja_template.render(**request.field_values)
    
    # Save user document
    user_doc = UserDocument(
        user_id=current_user.id,
        template_id=template.id,
        title=request.title or f"{template.name} - {current_user.full_name}",
        content=rendered_content,
        field_values=request.field_values,
        status="completed"
    )
    db.add(user_doc)
    
    # Update download count
    template.download_count += 1
    
    await db.flush()
    await db.refresh(user_doc)
    
    return user_doc


@router.get("/categories")
async def list_categories(db: AsyncSession = Depends(get_db)):
    """List all template categories"""
    result = await db.execute(
        select(DocumentTemplate.category).distinct()
    )
    categories = [row[0] for row in result.all() if row[0]]
    return {"categories": categories}
