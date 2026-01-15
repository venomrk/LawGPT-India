from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Request, Header
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import stripe

from app.database import get_db
from app.models import User, Subscription
from app.schemas import SubscriptionCreate, SubscriptionResponse
from app.routes.auth import get_current_user
from app.config import settings

router = APIRouter()

# Configure Stripe
stripe.api_key = settings.stripe_secret_key

PRICE_MAP = {
    "pro": settings.stripe_price_pro,
    "business": settings.stripe_price_business
}


@router.post("/create", response_model=SubscriptionResponse)
async def create_subscription(
    request: SubscriptionCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Create a new subscription"""
    if request.tier not in PRICE_MAP:
        raise HTTPException(status_code=400, detail="Invalid subscription tier")
    
    try:
        # Create or get Stripe customer
        if not current_user.stripe_customer_id:
            customer = stripe.Customer.create(
                email=current_user.email,
                name=current_user.full_name,
                metadata={"user_id": str(current_user.id)}
            )
            current_user.stripe_customer_id = customer.id
        
        # Attach payment method
        stripe.PaymentMethod.attach(
            request.payment_method_id,
            customer=current_user.stripe_customer_id
        )
        
        # Set as default payment method
        stripe.Customer.modify(
            current_user.stripe_customer_id,
            invoice_settings={"default_payment_method": request.payment_method_id}
        )
        
        # Create subscription
        stripe_sub = stripe.Subscription.create(
            customer=current_user.stripe_customer_id,
            items=[{"price": PRICE_MAP[request.tier]}],
            expand=["latest_invoice.payment_intent"]
        )
        
        # Save to database
        subscription = Subscription(
            user_id=current_user.id,
            stripe_subscription_id=stripe_sub.id,
            tier=request.tier,
            status=stripe_sub.status,
            current_period_start=datetime.fromtimestamp(stripe_sub.current_period_start),
            current_period_end=datetime.fromtimestamp(stripe_sub.current_period_end)
        )
        db.add(subscription)
        
        # Update user tier
        current_user.subscription_tier = request.tier
        current_user.subscription_expires_at = datetime.fromtimestamp(stripe_sub.current_period_end)
        
        await db.flush()
        await db.refresh(subscription)
        
        return subscription
        
    except stripe.error.StripeError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/current", response_model=SubscriptionResponse)
async def get_current_subscription(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get current subscription"""
    result = await db.execute(
        select(Subscription)
        .where(Subscription.user_id == current_user.id)
        .where(Subscription.status == "active")
        .order_by(Subscription.created_at.desc())
    )
    subscription = result.scalar_one_or_none()
    
    if not subscription:
        raise HTTPException(status_code=404, detail="No active subscription")
    
    return subscription


@router.post("/cancel")
async def cancel_subscription(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Cancel subscription at period end"""
    result = await db.execute(
        select(Subscription)
        .where(Subscription.user_id == current_user.id)
        .where(Subscription.status == "active")
    )
    subscription = result.scalar_one_or_none()
    
    if not subscription:
        raise HTTPException(status_code=404, detail="No active subscription")
    
    try:
        stripe.Subscription.modify(
            subscription.stripe_subscription_id,
            cancel_at_period_end=True
        )
        subscription.cancel_at_period_end = True
        
        return {"message": "Subscription will be cancelled at period end"}
        
    except stripe.error.StripeError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/webhook")
async def stripe_webhook(
    request: Request,
    stripe_signature: str = Header(None),
    db: AsyncSession = Depends(get_db)
):
    """Handle Stripe webhooks"""
    payload = await request.body()
    
    try:
        event = stripe.Webhook.construct_event(
            payload, stripe_signature, settings.stripe_webhook_secret
        )
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid payload")
    except stripe.error.SignatureVerificationError:
        raise HTTPException(status_code=400, detail="Invalid signature")
    
    # Handle events
    if event.type == "customer.subscription.updated":
        stripe_sub = event.data.object
        result = await db.execute(
            select(Subscription)
            .where(Subscription.stripe_subscription_id == stripe_sub.id)
        )
        subscription = result.scalar_one_or_none()
        if subscription:
            subscription.status = stripe_sub.status
            subscription.current_period_end = datetime.fromtimestamp(stripe_sub.current_period_end)
    
    elif event.type == "customer.subscription.deleted":
        stripe_sub = event.data.object
        result = await db.execute(
            select(Subscription)
            .where(Subscription.stripe_subscription_id == stripe_sub.id)
        )
        subscription = result.scalar_one_or_none()
        if subscription:
            subscription.status = "cancelled"
            
            # Update user to free tier
            user_result = await db.execute(
                select(User).where(User.id == subscription.user_id)
            )
            user = user_result.scalar_one_or_none()
            if user:
                user.subscription_tier = "free"
    
    return {"status": "success"}
