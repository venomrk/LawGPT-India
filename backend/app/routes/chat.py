from typing import List, Optional
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update
import google.generativeai as genai

from app.database import get_db
from app.models import User, Conversation, Message, UsageLog
from app.schemas import ChatRequest, ChatResponse, ConversationResponse, ConversationWithMessages
from app.routes.auth import get_current_user
from app.config import settings

router = APIRouter()

# Configure Gemini
genai.configure(api_key=settings.gemini_api_key)

LEGAL_SYSTEM_PROMPT = """You are LawGPT India, an AI legal assistant specialized in Indian law. 
Your knowledge covers:
- Indian Penal Code (IPC)
- Code of Civil Procedure (CPC)
- Code of Criminal Procedure (CrPC)
- Companies Act 2013
- Indian Contract Act
- Consumer Protection Act
- Labour Laws
- Property Laws
- Family Laws
- GST and Tax Laws

Guidelines:
1. Always cite relevant legal sections when applicable
2. Clarify that you're providing legal information, not legal advice
3. Suggest consulting a qualified lawyer for specific cases
4. Respond in the user's language preference (English/Hindi)
5. Be concise but thorough in explanations
6. Format citations as: [Section X of Act Name]

Respond in a helpful, professional manner."""


async def check_usage_limit(user: User, db: AsyncSession) -> bool:
    """Check if user has exceeded daily query limit"""
    from datetime import datetime, timedelta
    
    today = datetime.utcnow().date()
    result = await db.execute(
        select(UsageLog)
        .where(UsageLog.user_id == user.id)
        .where(UsageLog.action_type == "query")
        .where(UsageLog.created_at >= datetime(today.year, today.month, today.day))
    )
    daily_queries = len(result.scalars().all())
    
    limit = settings.free_queries_per_day if user.subscription_tier == "free" else settings.pro_queries_per_day
    return daily_queries < limit


async def generate_legal_response(message: str, conversation_history: List[dict]) -> dict:
    """Generate response using Gemini AI"""
    model = genai.GenerativeModel("gemini-1.5-flash")
    
    # Build conversation context
    messages = [{"role": "user", "parts": [LEGAL_SYSTEM_PROMPT]}]
    for msg in conversation_history[-10:]:  # Last 10 messages for context
        messages.append({
            "role": "user" if msg["role"] == "user" else "model",
            "parts": [msg["content"]]
        })
    messages.append({"role": "user", "parts": [message]})
    
    chat = model.start_chat(history=messages[:-1])
    response = chat.send_message(message)
    
    # Extract citations from response
    import re
    citations = []
    citation_pattern = r'\[Section \d+[A-Za-z]* of [^\]]+\]'
    matches = re.findall(citation_pattern, response.text)
    for match in matches:
        citations.append({"reference": match, "source": "Indian Legal Database"})
    
    return {
        "response": response.text,
        "citations": citations,
        "tokens": response.usage_metadata.total_token_count if hasattr(response, 'usage_metadata') else 0
    }


@router.post("/", response_model=ChatResponse)
async def send_message(
    request: ChatRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Send a message and get AI legal response"""
    # Check usage limit
    if not await check_usage_limit(current_user, db):
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Daily query limit exceeded. Please upgrade your plan."
        )
    
    # Get or create conversation
    if request.conversation_id:
        result = await db.execute(
            select(Conversation)
            .where(Conversation.id == request.conversation_id)
            .where(Conversation.user_id == current_user.id)
        )
        conversation = result.scalar_one_or_none()
        if not conversation:
            raise HTTPException(status_code=404, detail="Conversation not found")
    else:
        conversation = Conversation(
            user_id=current_user.id,
            title=request.message[:50] + "..." if len(request.message) > 50 else request.message,
            language=request.language
        )
        db.add(conversation)
        await db.flush()
    
    # Get conversation history
    history_result = await db.execute(
        select(Message)
        .where(Message.conversation_id == conversation.id)
        .order_by(Message.created_at)
    )
    history = [{"role": m.role, "content": m.content} for m in history_result.scalars().all()]
    
    # Save user message
    user_message = Message(
        conversation_id=conversation.id,
        role="user",
        content=request.message
    )
    db.add(user_message)
    
    # Generate AI response
    ai_result = await generate_legal_response(request.message, history)
    
    # Save AI response
    ai_message = Message(
        conversation_id=conversation.id,
        role="assistant",
        content=ai_result["response"],
        citations=ai_result["citations"],
        tokens_used=ai_result["tokens"]
    )
    db.add(ai_message)
    
    # Log usage
    usage = UsageLog(
        user_id=current_user.id,
        action_type="query",
        tokens_used=ai_result["tokens"],
        query_metadata={"conversation_id": str(conversation.id)}
    )
    db.add(usage)
    
    await db.flush()
    
    return ChatResponse(
        message=ai_result["response"],
        citations=ai_result["citations"],
        conversation_id=conversation.id,
        tokens_used=ai_result["tokens"]
    )


@router.get("/conversations", response_model=List[ConversationResponse])
async def list_conversations(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """List user's conversations"""
    result = await db.execute(
        select(Conversation)
        .where(Conversation.user_id == current_user.id)
        .where(Conversation.is_archived == False)
        .order_by(Conversation.updated_at.desc())
    )
    return result.scalars().all()


@router.get("/conversations/{conversation_id}", response_model=ConversationWithMessages)
async def get_conversation(
    conversation_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get a conversation with messages"""
    result = await db.execute(
        select(Conversation)
        .where(Conversation.id == conversation_id)
        .where(Conversation.user_id == current_user.id)
    )
    conversation = result.scalar_one_or_none()
    
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    messages_result = await db.execute(
        select(Message)
        .where(Message.conversation_id == conversation_id)
        .order_by(Message.created_at)
    )
    messages = [
        {"role": m.role, "content": m.content, "citations": m.citations}
        for m in messages_result.scalars().all()
    ]
    
    return {
        **conversation.__dict__,
        "messages": messages
    }


@router.delete("/conversations/{conversation_id}")
async def delete_conversation(
    conversation_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Archive a conversation"""
    result = await db.execute(
        select(Conversation)
        .where(Conversation.id == conversation_id)
        .where(Conversation.user_id == current_user.id)
    )
    conversation = result.scalar_one_or_none()
    
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    
    conversation.is_archived = True
    return {"message": "Conversation archived"}
