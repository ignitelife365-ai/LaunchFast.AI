from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, Header
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
from emergentintegrations.llm.chat import LlmChat, UserMessage
from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionResponse, CheckoutStatusResponse, CheckoutSessionRequest

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT and Auth config
JWT_SECRET = os.environ.get('JWT_SECRET', 'launchfast_ai_secret')
JWT_ALGORITHM = 'HS256'
JWT_EXPIRATION = 7  # days

# LLM and Stripe config
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')
STRIPE_API_KEY = os.environ.get('STRIPE_API_KEY')

# Pricing packages
PACKAGES = {
    "pro_monthly": {"amount": 29.0, "currency": "usd", "name": "Pro Monthly", "type": "subscription"},
    "custom_agent_basic": {"amount": 149.0, "currency": "usd", "name": "Custom AI Agent - Basic", "type": "one_time"},
    "custom_agent_advanced": {"amount": 299.0, "currency": "usd", "name": "Custom AI Agent - Advanced", "type": "one_time"},
    "custom_agent_enterprise": {"amount": 499.0, "currency": "usd", "name": "Custom AI Agent - Enterprise", "type": "one_time"},
    "agent_hosting_basic": {"amount": 29.0, "currency": "usd", "name": "Agent Hosting - Basic", "type": "subscription"},
    "agent_hosting_pro": {"amount": 49.0, "currency": "usd", "name": "Agent Hosting - Pro", "type": "subscription"},
    "agent_hosting_enterprise": {"amount": 99.0, "currency": "usd", "name": "Agent Hosting - Enterprise", "type": "subscription"},
}

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

security = HTTPBearer()

# ============ MODELS ============

class UserRegister(BaseModel):
    email: EmailStr
    password: str
    name: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    email: str
    name: Optional[str] = None
    subscription_plan: str = "free"
    created_at: str

class LandingPageGenerate(BaseModel):
    business_type: str
    target_audience: str
    key_features: List[str]
    tone: str = "professional"

class LandingPageCreate(BaseModel):
    title: str
    content: Dict[str, Any]
    published: bool = False

class LandingPageResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    user_id: str
    title: str
    content: Dict[str, Any]
    published: bool
    created_at: str

class AIAgentRequest(BaseModel):
    name: str
    industry: str
    task: str
    requirements: str
    tone: str = "professional"
    complexity: str = "basic"  # basic, advanced, enterprise

class AIAgentResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    user_id: str
    name: str
    agent_type: str
    config: Dict[str, Any]
    price: float
    status: str
    created_at: str

class CheckoutRequest(BaseModel):
    package_id: str
    origin_url: str
    metadata: Optional[Dict[str, str]] = None

# ============ AUTH UTILITIES ============

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str, email: str) -> str:
    expiration = datetime.now(timezone.utc) + timedelta(days=JWT_EXPIRATION)
    payload = {
        'user_id': user_id,
        'email': email,
        'exp': expiration
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def decode_token(token: str) -> Dict:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    payload = decode_token(token)
    user = await db.users.find_one({'id': payload['user_id']}, {'_id': 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

# ============ AUTH ENDPOINTS ============

@api_router.post("/auth/register")
async def register(user_data: UserRegister):
    # Check if user exists
    existing = await db.users.find_one({'email': user_data.email}, {'_id': 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    user_id = str(uuid.uuid4())
    user = {
        'id': user_id,
        'email': user_data.email,
        'name': user_data.name or user_data.email.split('@')[0],
        'password_hash': hash_password(user_data.password),
        'subscription_plan': 'free',
        'created_at': datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(user)
    
    token = create_token(user_id, user_data.email)
    return {
        'token': token,
        'user': {
            'id': user_id,
            'email': user_data.email,
            'name': user['name'],
            'subscription_plan': 'free'
        }
    }

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    user = await db.users.find_one({'email': credentials.email}, {'_id': 0})
    if not user or not verify_password(credentials.password, user['password_hash']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user['id'], user['email'])
    return {
        'token': token,
        'user': {
            'id': user['id'],
            'email': user['email'],
            'name': user['name'],
            'subscription_plan': user.get('subscription_plan', 'free')
        }
    }

@api_router.get("/auth/me")
async def get_me(user: dict = Depends(get_current_user)):
    return {
        'id': user['id'],
        'email': user['email'],
        'name': user['name'],
        'subscription_plan': user.get('subscription_plan', 'free')
    }

# ============ LANDING PAGE ENDPOINTS ============

@api_router.post("/generate/landing-page")
async def generate_landing_page(data: LandingPageGenerate, user: dict = Depends(get_current_user)):
    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"landing_gen_{uuid.uuid4()}",
            system_message="You are an expert landing page copywriter. Generate compelling, conversion-focused landing page content in JSON format."
        ).with_model("openai", "gpt-5.2")
        
        prompt = f"""Generate a high-converting landing page for:
        Business Type: {data.business_type}
        Target Audience: {data.target_audience}
        Key Features: {', '.join(data.key_features)}
        Tone: {data.tone}
        
        Return ONLY valid JSON with this structure (no markdown, no code blocks):
        {{
            "hero_headline": "Main headline",
            "hero_subheadline": "Supporting text",
            "cta_text": "Call to action",
            "features": [
                {{"title": "Feature 1", "description": "Description"}},
                {{"title": "Feature 2", "description": "Description"}},
                {{"title": "Feature 3", "description": "Description"}}
            ],
            "benefits": ["Benefit 1", "Benefit 2", "Benefit 3"],
            "closing_cta": "Final call to action text"
        }}"""
        
        message = UserMessage(text=prompt)
        response = await chat.send_message(message)
        
        # Parse JSON from response
        import json
        response_text = response.strip()
        if response_text.startswith('```'):
            response_text = response_text.split('```')[1]
            if response_text.startswith('json'):
                response_text = response_text[4:]
        
        content = json.loads(response_text.strip())
        
        return {'content': content}
    except Exception as e:
        logging.error(f"Landing page generation error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Generation failed: {str(e)}")

@api_router.post("/pages", response_model=LandingPageResponse)
async def create_page(page_data: LandingPageCreate, user: dict = Depends(get_current_user)):
    # Check subscription limits
    if user.get('subscription_plan') == 'free':
        existing_count = await db.landing_pages.count_documents({'user_id': user['id']})
        if existing_count >= 1:
            raise HTTPException(status_code=403, detail="Free plan limited to 1 page. Upgrade to Pro for unlimited.")
    
    page_id = str(uuid.uuid4())
    page = {
        'id': page_id,
        'user_id': user['id'],
        'title': page_data.title,
        'content': page_data.content,
        'published': page_data.published,
        'created_at': datetime.now(timezone.utc).isoformat()
    }
    
    await db.landing_pages.insert_one(page)
    return LandingPageResponse(**page)

@api_router.get("/pages", response_model=List[LandingPageResponse])
async def get_pages(user: dict = Depends(get_current_user)):
    pages = await db.landing_pages.find({'user_id': user['id']}, {'_id': 0}).to_list(100)
    return [LandingPageResponse(**page) for page in pages]

@api_router.delete("/pages/{page_id}")
async def delete_page(page_id: str, user: dict = Depends(get_current_user)):
    result = await db.landing_pages.delete_one({'id': page_id, 'user_id': user['id']})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Page not found")
    return {'message': 'Page deleted'}

# ============ AI AGENT ENDPOINTS ============

@api_router.post("/agents/request")
async def request_custom_agent(agent_data: AIAgentRequest, user: dict = Depends(get_current_user)):
    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"agent_gen_{uuid.uuid4()}",
            system_message="You are an AI agent architect. Design custom AI agent configurations based on business requirements."
        ).with_model("openai", "gpt-5.2")
        
        prompt = f"""Design a custom AI agent with these specifications:
        Name: {agent_data.name}
        Industry: {agent_data.industry}
        Task: {agent_data.task}
        Requirements: {agent_data.requirements}
        Tone: {agent_data.tone}
        Complexity: {agent_data.complexity}
        
        Return ONLY valid JSON (no markdown, no code blocks):
        {{
            "agent_type": "Type category (finance/customer_service/content/sales/operations)",
            "system_prompt": "Detailed system prompt for the agent",
            "capabilities": ["capability1", "capability2", "capability3"],
            "suggested_integrations": ["integration1", "integration2"],
            "use_cases": ["use_case1", "use_case2", "use_case3"],
            "implementation_notes": "Brief implementation guidance"
        }}"""
        
        message = UserMessage(text=prompt)
        response = await chat.send_message(message)
        
        # Parse JSON
        import json
        response_text = response.strip()
        if response_text.startswith('```'):
            response_text = response_text.split('```')[1]
            if response_text.startswith('json'):
                response_text = response_text[4:]
        
        config = json.loads(response_text.strip())
        
        # Get price based on complexity
        price_map = {
            'basic': PACKAGES['custom_agent_basic']['amount'],
            'advanced': PACKAGES['custom_agent_advanced']['amount'],
            'enterprise': PACKAGES['custom_agent_enterprise']['amount']
        }
        price = price_map.get(agent_data.complexity, 149.0)
        
        # Save agent request
        agent_id = str(uuid.uuid4())
        agent = {
            'id': agent_id,
            'user_id': user['id'],
            'name': agent_data.name,
            'agent_type': config.get('agent_type', 'custom'),
            'config': config,
            'price': price,
            'status': 'pending_payment',
            'created_at': datetime.now(timezone.utc).isoformat()
        }
        
        await db.ai_agents.insert_one(agent)
        
        return {
            'agent_id': agent_id,
            'config': config,
            'price': price,
            'complexity': agent_data.complexity
        }
    except Exception as e:
        logging.error(f"Agent generation error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Agent generation failed: {str(e)}")

@api_router.get("/agents/marketplace")
async def get_marketplace_agents():
    # Pre-built agents for marketplace
    agents = [
        {
            'id': 'preset_finance_bookkeeper',
            'name': 'Smart Bookkeeper',
            'type': 'finance',
            'description': 'Automated bookkeeping and expense tracking',
            'price': 49.0,
            'features': ['Expense categorization', 'Receipt processing', 'Monthly reports']
        },
        {
            'id': 'preset_content_writer',
            'name': 'Content Writer Pro',
            'type': 'creator',
            'description': 'AI content generation for blogs and social media',
            'price': 99.0,
            'features': ['Blog posts', 'Social media content', 'SEO optimization']
        },
        {
            'id': 'preset_customer_support',
            'name': 'Support Assistant',
            'type': 'customer_service',
            'description': '24/7 customer support automation',
            'price': 149.0,
            'features': ['FAQ handling', 'Ticket routing', 'Email responses']
        },
        {
            'id': 'preset_sales_qualifier',
            'name': 'Lead Qualifier',
            'type': 'sales',
            'description': 'Automated lead qualification and scoring',
            'price': 199.0,
            'features': ['Lead scoring', 'Automated follow-up', 'CRM integration']
        }
    ]
    return {'agents': agents}

@api_router.get("/agents/my-agents")
async def get_my_agents(user: dict = Depends(get_current_user)):
    agents = await db.ai_agents.find({'user_id': user['id']}, {'_id': 0}).to_list(100)
    return {'agents': agents}

# ============ PAYMENT ENDPOINTS ============

@api_router.post("/checkout/session")
async def create_checkout_session(checkout_data: CheckoutRequest, user: dict = Depends(get_current_user)):
    # Validate package
    if checkout_data.package_id not in PACKAGES:
        raise HTTPException(status_code=400, detail="Invalid package")
    
    package = PACKAGES[checkout_data.package_id]
    amount = package['amount']
    currency = package['currency']
    
    # Build URLs from origin
    success_url = f"{checkout_data.origin_url}/payment-success?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{checkout_data.origin_url}/payment-cancel"
    
    # Initialize Stripe
    webhook_url = f"{checkout_data.origin_url}/api/webhook/stripe"
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url=webhook_url)
    
    # Create metadata
    metadata = checkout_data.metadata or {}
    metadata.update({
        'user_id': user['id'],
        'user_email': user['email'],
        'package_id': checkout_data.package_id,
        'package_name': package['name']
    })
    
    # Create checkout session
    checkout_request = CheckoutSessionRequest(
        amount=amount,
        currency=currency,
        success_url=success_url,
        cancel_url=cancel_url,
        metadata=metadata
    )
    
    session: CheckoutSessionResponse = await stripe_checkout.create_checkout_session(checkout_request)
    
    # Save transaction
    transaction = {
        'id': str(uuid.uuid4()),
        'session_id': session.session_id,
        'user_id': user['id'],
        'package_id': checkout_data.package_id,
        'amount': amount,
        'currency': currency,
        'status': 'initiated',
        'payment_status': 'pending',
        'metadata': metadata,
        'created_at': datetime.now(timezone.utc).isoformat()
    }
    
    await db.payment_transactions.insert_one(transaction)
    
    return {'url': session.url, 'session_id': session.session_id}

@api_router.get("/checkout/status/{session_id}")
async def get_checkout_status(session_id: str, user: dict = Depends(get_current_user)):
    # Get transaction
    transaction = await db.payment_transactions.find_one({'session_id': session_id, 'user_id': user['id']}, {'_id': 0})
    if not transaction:
        raise HTTPException(status_code=404, detail="Transaction not found")
    
    # If already processed, return cached status
    if transaction['payment_status'] == 'paid':
        return {
            'status': 'complete',
            'payment_status': 'paid',
            'amount': transaction['amount'],
            'currency': transaction['currency']
        }
    
    # Check with Stripe
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url="")
    checkout_status: CheckoutStatusResponse = await stripe_checkout.get_checkout_status(session_id)
    
    # Update transaction
    if checkout_status.payment_status == 'paid' and transaction['payment_status'] != 'paid':
        await db.payment_transactions.update_one(
            {'session_id': session_id},
            {'$set': {
                'status': checkout_status.status,
                'payment_status': checkout_status.payment_status,
                'updated_at': datetime.now(timezone.utc).isoformat()
            }}
        )
        
        # Update user subscription if it's a subscription package
        package_id = transaction.get('package_id', '')
        if 'pro_monthly' in package_id:
            await db.users.update_one(
                {'id': user['id']},
                {'$set': {'subscription_plan': 'pro'}}
            )
        elif 'agent' in package_id and transaction.get('metadata', {}).get('agent_id'):
            # Activate the agent
            agent_id = transaction['metadata']['agent_id']
            await db.ai_agents.update_one(
                {'id': agent_id},
                {'$set': {'status': 'active'}}
            )
    
    return {
        'status': checkout_status.status,
        'payment_status': checkout_status.payment_status,
        'amount': checkout_status.amount_total / 100,
        'currency': checkout_status.currency
    }

@api_router.post("/webhook/stripe")
async def stripe_webhook(request: Request, stripe_signature: str = Header(None)):
    body = await request.body()
    
    stripe_checkout = StripeCheckout(api_key=STRIPE_API_KEY, webhook_url="")
    
    try:
        webhook_response = await stripe_checkout.handle_webhook(body, stripe_signature)
        
        # Update transaction based on webhook
        if webhook_response.payment_status == 'paid':
            await db.payment_transactions.update_one(
                {'session_id': webhook_response.session_id},
                {'$set': {
                    'status': webhook_response.event_type,
                    'payment_status': webhook_response.payment_status,
                    'webhook_received_at': datetime.now(timezone.utc).isoformat()
                }}
            )
        
        return {'status': 'success'}
    except Exception as e:
        logging.error(f"Webhook error: {str(e)}")
        raise HTTPException(status_code=400, detail="Webhook processing failed")

# ============ BASIC ENDPOINTS ============

@api_router.get("/")
async def root():
    return {"message": "LaunchFast AI API"}

@api_router.get("/health")
async def health():
    return {"status": "healthy"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()