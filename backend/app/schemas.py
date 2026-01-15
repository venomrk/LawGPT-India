from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr
from uuid import UUID


# Auth Schemas
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: Optional[str] = None
    phone: Optional[str] = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: UUID
    email: str
    full_name: Optional[str]
    phone: Optional[str]
    preferred_language: str
    avatar_url: Optional[str]
    role: str
    subscription_tier: str
    created_at: datetime

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


# Chat Schemas
class ChatMessage(BaseModel):
    role: str
    content: str
    citations: Optional[List[dict]] = None


class ChatRequest(BaseModel):
    message: str
    conversation_id: Optional[UUID] = None
    language: str = "en"


class ChatResponse(BaseModel):
    message: str
    citations: List[dict]
    conversation_id: UUID
    tokens_used: int


class ConversationResponse(BaseModel):
    id: UUID
    title: Optional[str]
    summary: Optional[str]
    language: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ConversationWithMessages(ConversationResponse):
    messages: List[ChatMessage]


# Template Schemas
class TemplateField(BaseModel):
    name: str
    label: str
    type: str  # text, date, number, select
    required: bool = True
    options: Optional[List[str]] = None
    placeholder: Optional[str] = None


class DocumentTemplateResponse(BaseModel):
    id: UUID
    name: str
    category: str
    description: Optional[str]
    fields: List[TemplateField]
    price_inr: int
    is_premium: bool
    download_count: int

    class Config:
        from_attributes = True


class GenerateDocumentRequest(BaseModel):
    template_id: UUID
    field_values: dict
    title: Optional[str] = None


class UserDocumentResponse(BaseModel):
    id: UUID
    title: Optional[str]
    template_id: Optional[UUID]
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


# Subscription Schemas
class SubscriptionCreate(BaseModel):
    tier: str
    payment_method_id: str


class SubscriptionResponse(BaseModel):
    id: UUID
    tier: str
    status: str
    current_period_start: Optional[datetime]
    current_period_end: Optional[datetime]
    cancel_at_period_end: bool

    class Config:
        from_attributes = True
