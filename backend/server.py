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
import aiosmtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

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

# Email config
SMTP_HOST = "smtp.gmail.com"
SMTP_PORT = 587
SMTP_USER = os.environ.get('SMTP_USER', 'launchfastai.support@gmail.com')
SMTP_PASSWORD = os.environ.get('SMTP_PASSWORD', '')  # Gmail App Password

# Email sending helper function
async def send_email(to_email: str, subject: str, html_content: str, text_content: str = None):
    """Send email via Gmail SMTP"""
    if not SMTP_PASSWORD:
        logging.warning(f"Email not sent (no SMTP password configured): {subject} to {to_email}")
        return False
    
    try:
        message = MIMEMultipart("alternative")
        message["From"] = f"LaunchFast AI <{SMTP_USER}>"
        message["To"] = to_email
        message["Subject"] = subject
        
        if text_content:
            message.attach(MIMEText(text_content, "plain"))
        message.attach(MIMEText(html_content, "html"))
        
        await aiosmtplib.send(
            message,
            hostname=SMTP_HOST,
            port=SMTP_PORT,
            start_tls=True,
            username=SMTP_USER,
            password=SMTP_PASSWORD
        )
        logging.info(f"Email sent successfully to {to_email}: {subject}")
        return True
    except Exception as e:
        logging.error(f"Failed to send email to {to_email}: {str(e)}")
        return False

# Email templates
def get_welcome_email(name: str):
    return {
        "subject": "Welcome to LaunchFast AI! 🚀",
        "html": f"""
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #6366f1;">Welcome to LaunchFast AI, {name}!</h1>
            <p>We're thrilled to have you on board. You've just taken the first step towards supercharging your productivity with AI.</p>
            <h3>Here's what you can do next:</h3>
            <ul>
                <li><strong>Try the AI Simulator</strong> - Test different AI agents instantly</li>
                <li><strong>Build a Landing Page</strong> - Create your first AI-powered page</li>
                <li><strong>Explore the Marketplace</strong> - Discover pre-built AI agents</li>
            </ul>
            <p style="margin-top: 30px;">
                <a href="https://launchfast.ai/dashboard" style="background-color: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 25px;">Go to Dashboard</a>
            </p>
            <p style="margin-top: 30px; color: #666;">Need help? Chat with Sarah, our AI assistant, or reply to this email!</p>
            <p>Best,<br>The LaunchFast AI Team</p>
        </div>
        """
    }

def get_demo_confirmation_email(name: str, date: str, time: str):
    return {
        "subject": f"Demo Confirmed: {date} at {time} UTC 📅",
        "html": f"""
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #6366f1;">Your Demo is Confirmed!</h1>
            <p>Hi {name},</p>
            <p>Great news! Your personalized demo has been scheduled.</p>
            <div style="background-color: #f0f4ff; padding: 20px; border-radius: 10px; margin: 20px 0;">
                <p style="margin: 0;"><strong>📅 Date:</strong> {date}</p>
                <p style="margin: 10px 0 0;"><strong>⏰ Time:</strong> {time} UTC</p>
            </div>
            <p>During the demo, we'll show you:</p>
            <ul>
                <li>How to create custom AI agents for your specific needs</li>
                <li>Live demonstrations of our most powerful features</li>
                <li>Q&A to address your specific questions</li>
            </ul>
            <p style="margin-top: 30px; color: #666;">We'll send you a calendar invite shortly with the meeting link.</p>
            <p>See you soon!<br>The LaunchFast AI Team</p>
        </div>
        """
    }

def get_payment_success_email(name: str, plan: str, amount: float):
    return {
        "subject": f"Payment Confirmed - {plan} Plan 🎉",
        "html": f"""
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #6366f1;">Payment Successful!</h1>
            <p>Hi {name},</p>
            <p>Thank you for subscribing to LaunchFast AI! Your payment has been processed successfully.</p>
            <div style="background-color: #f0f4ff; padding: 20px; border-radius: 10px; margin: 20px 0;">
                <p style="margin: 0;"><strong>Plan:</strong> {plan}</p>
                <p style="margin: 10px 0 0;"><strong>Amount:</strong> ${amount:.2f}</p>
            </div>
            <p>Your account has been upgraded and you now have access to all {plan} features!</p>
            <p style="margin-top: 30px;">
                <a href="https://launchfast.ai/dashboard" style="background-color: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 25px;">Start Building</a>
            </p>
            <p style="margin-top: 30px; color: #666;">Questions? Reply to this email or chat with Sarah!</p>
            <p>Best,<br>The LaunchFast AI Team</p>
        </div>
        """
    }

def get_enterprise_lead_email(contact_data: dict):
    return {
        "subject": f"New Enterprise Lead: {contact_data.get('company_name', 'Unknown Company')}",
        "html": f"""
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #6366f1;">New Enterprise Lead!</h1>
            <div style="background-color: #f0f4ff; padding: 20px; border-radius: 10px; margin: 20px 0;">
                <p><strong>Company:</strong> {contact_data.get('company_name', 'N/A')}</p>
                <p><strong>Contact:</strong> {contact_data.get('contact_name', 'N/A')}</p>
                <p><strong>Email:</strong> {contact_data.get('email', 'N/A')}</p>
                <p><strong>Phone:</strong> {contact_data.get('phone', 'N/A')}</p>
                <p><strong>Industry:</strong> {contact_data.get('industry', 'N/A')}</p>
                <p><strong>Company Size:</strong> {contact_data.get('company_size', 'N/A')}</p>
                <p><strong>Timeline:</strong> {contact_data.get('timeline', 'N/A')}</p>
                <p><strong>Budget:</strong> {contact_data.get('budget_range', 'N/A')}</p>
            </div>
            <p><strong>Use Cases:</strong> {', '.join(contact_data.get('primary_use_cases', []))}</p>
            <p><strong>Pain Points:</strong> {contact_data.get('current_pain_points', 'N/A')}</p>
            <p style="margin-top: 20px;"><a href="https://launchfast.ai/admin" style="background-color: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 25px;">View in Admin Dashboard</a></p>
        </div>
        """
    }

# LLM and Stripe config
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')
STRIPE_API_KEY = os.environ.get('STRIPE_API_KEY')

# ENTERPRISE PRICING TIERS
PRICING_TIERS = {
    "personal": {
        "name": "Personal",
        "price_monthly": 9.0,
        "price_annual": 90.0,
        "period": "month",
        "agents_limit": 1,
        "pages_limit": 1,
        "features": [
            "1 Personal AI Assistant",
            "1 Landing Page",
            "Personal Productivity Tools",
            "Learning & Research Assistant",
            "Email Support",
            "Community Access"
        ]
    },
    "creator": {
        "name": "Creator",
        "price_monthly": 29.0,
        "price_annual": 290.0,
        "period": "month",
        "agents_limit": 3,
        "pages_limit": 3,
        "features": [
            "3 AI Assistants",
            "3 Landing Pages",
            "Content Creation Tools",
            "Social Media Assistant",
            "Writing & Research Helper",
            "Priority Email Support",
            "Custom Branding"
        ]
    },
    "starter": {
        "name": "Starter",
        "price_monthly": 49.0,
        "price_annual": 490.0,
        "period": "month",
        "agents_limit": 1,
        "pages_limit": 3,
        "features": [
            "1 Custom AI Agent",
            "3 Landing Pages",
            "Basic Analytics",
            "Email Support",
            "Community Access"
        ]
    },
    "professional": {
        "name": "Professional",
        "price_monthly": 299.0,
        "price_annual": 2990.0,
        "period": "month",
        "agents_limit": 3,
        "pages_limit": 10,
        "features": [
            "3 Custom AI Agents",
            "10 Landing Pages",
            "Advanced Analytics",
            "Priority Email Support",
            "Agent Performance Tracking",
            "Custom Branding"
        ]
    },
    "business": {
        "name": "Business",
        "price_monthly": 999.0,
        "price_annual": 9990.0,
        "period": "month",
        "agents_limit": 10,
        "pages_limit": -1,  # unlimited
        "features": [
            "10 Custom AI Agents",
            "Unlimited Landing Pages",
            "API Access",
            "Team Collaboration (5 seats)",
            "Advanced Analytics & Reporting",
            "Priority Support (24/7)",
            "Custom Integrations",
            "White-label Options"
        ]
    },
    "growth": {
        "name": "Growth",
        "price_monthly": 2499.0,
        "price_annual": 24990.0,
        "period": "month",
        "agents_limit": 25,
        "pages_limit": -1,
        "features": [
            "25 Custom AI Agents",
            "Unlimited Landing Pages",
            "Full API Access",
            "Team Collaboration (15 seats)",
            "Multi-Agent Orchestration",
            "Custom Training Data",
            "Dedicated Account Manager",
            "White-label Platform",
            "99.5% SLA",
            "Advanced Security"
        ]
    },
    "enterprise": {
        "name": "Enterprise",
        "price_monthly": 7999.0,
        "price_annual": 79990.0,
        "period": "month",
        "agents_limit": -1,  # unlimited
        "pages_limit": -1,
        "features": [
            "Unlimited Custom AI Agents",
            "Unlimited Landing Pages",
            "Full Platform API Access",
            "Unlimited Team Seats",
            "Multi-Agent Orchestration",
            "Enterprise Integrations (Salesforce, HubSpot, etc.)",
            "Custom Training on Company Data",
            "Dedicated Success Team",
            "Complete White-label",
            "99.9% SLA Guarantee",
            "SOC2 & GDPR Compliance",
            "On-premise Deployment Option"
        ]
    },
    "enterprise_plus": {
        "name": "Enterprise Plus",
        "price_monthly": 0.0,  # Custom pricing
        "price_annual": 0.0,
        "period": "custom",
        "agents_limit": -1,
        "pages_limit": -1,
        "features": [
            "Everything in Enterprise",
            "Custom Pricing & Royalty Options",
            "Revenue Share Models Available",
            "Performance-Based Pricing",
            "Custom Development",
            "Strategic Partnership",
            "Co-Marketing Opportunities"
        ]
    }
}

# Payment packages for one-time purchases
PACKAGES = {
    "personal_monthly": {"amount": 9.0, "currency": "usd", "name": "Personal Plan", "type": "subscription", "tier": "personal"},
    "personal_annual": {"amount": 86.0, "currency": "usd", "name": "Personal Plan (Annual - Save 20%)", "type": "subscription", "tier": "personal"},
    "creator_monthly": {"amount": 29.0, "currency": "usd", "name": "Creator Plan", "type": "subscription", "tier": "creator"},
    "creator_annual": {"amount": 278.0, "currency": "usd", "name": "Creator Plan (Annual - Save 20%)", "type": "subscription", "tier": "creator"},
    "starter_monthly": {"amount": 49.0, "currency": "usd", "name": "Starter Plan", "type": "subscription", "tier": "starter"},
    "starter_annual": {"amount": 470.0, "currency": "usd", "name": "Starter Plan (Annual - Save 20%)", "type": "subscription", "tier": "starter"},
    "professional_monthly": {"amount": 299.0, "currency": "usd", "name": "Professional Plan", "type": "subscription", "tier": "professional"},
    "professional_annual": {"amount": 2870.0, "currency": "usd", "name": "Professional Plan (Annual - Save 20%)", "type": "subscription", "tier": "professional"},
    "business_monthly": {"amount": 999.0, "currency": "usd", "name": "Business Plan", "type": "subscription", "tier": "business"},
    "business_annual": {"amount": 9590.0, "currency": "usd", "name": "Business Plan (Annual - Save 20%)", "type": "subscription", "tier": "business"},
    "growth_monthly": {"amount": 2499.0, "currency": "usd", "name": "Growth Plan", "type": "subscription", "tier": "growth"},
    "growth_annual": {"amount": 23990.0, "currency": "usd", "name": "Growth Plan (Annual - Save 20%)", "type": "subscription", "tier": "growth"},
    "enterprise_monthly": {"amount": 7999.0, "currency": "usd", "name": "Enterprise Plan", "type": "subscription", "tier": "enterprise"},
    "enterprise_annual": {"amount": 76790.0, "currency": "usd", "name": "Enterprise Plan (Annual - Save 20%)", "type": "subscription", "tier": "enterprise"},
    "custom_agent_basic": {"amount": 149.0, "currency": "usd", "name": "Custom AI Agent - Basic", "type": "one_time"},
    "custom_agent_advanced": {"amount": 299.0, "currency": "usd", "name": "Custom AI Agent - Advanced", "type": "one_time"},
    "custom_agent_enterprise": {"amount": 499.0, "currency": "usd", "name": "Custom AI Agent - Enterprise", "type": "one_time"},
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
    company_name: Optional[str] = None
    company_size: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    email: str
    name: Optional[str] = None
    company_name: Optional[str] = None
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
    complexity: str = "basic"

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

class ContactSalesRequest(BaseModel):
    name: str
    email: EmailStr
    company: str
    company_size: str
    phone: Optional[str] = None
    message: str
    interested_tier: str = "enterprise"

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
        'company_name': user_data.company_name,
        'company_size': user_data.company_size,
        'password_hash': hash_password(user_data.password),
        'subscription_plan': 'free',
        'agents_count': 0,
        'pages_count': 0,
        'created_at': datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(user)
    
    # Send welcome email (non-blocking)
    welcome_email = get_welcome_email(user['name'])
    await send_email(user_data.email, welcome_email['subject'], welcome_email['html'])
    
    token = create_token(user_id, user_data.email)
    return {
        'token': token,
        'user': {
            'id': user_id,
            'email': user_data.email,
            'name': user['name'],
            'company_name': user_data.company_name,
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
            'company_name': user.get('company_name'),
            'subscription_plan': user.get('subscription_plan', 'free')
        }
    }

@api_router.get("/auth/me")
async def get_me(user: dict = Depends(get_current_user)):
    return {
        'id': user['id'],
        'email': user['email'],
        'name': user['name'],
        'company_name': user.get('company_name'),
        'subscription_plan': user.get('subscription_plan', 'free'),
        'agents_count': user.get('agents_count', 0),
        'pages_count': user.get('pages_count', 0)
    }

# ============ PRICING ENDPOINTS ============

@api_router.get("/pricing/tiers")
async def get_pricing_tiers():
    return {"tiers": PRICING_TIERS}

@api_router.post("/contact/sales")
async def contact_sales(contact: ContactSalesRequest):
    # Save contact request
    contact_id = str(uuid.uuid4())
    contact_doc = {
        'id': contact_id,
        'name': contact.name,
        'email': contact.email,
        'company': contact.company,
        'company_size': contact.company_size,
        'phone': contact.phone,
        'message': contact.message,
        'interested_tier': contact.interested_tier,
        'status': 'new',
        'created_at': datetime.now(timezone.utc).isoformat()
    }
    
    await db.sales_contacts.insert_one(contact_doc)
    
    return {
        'message': 'Thank you! Our team will contact you within 24 hours.',
        'contact_id': contact_id
    }

# ============ STUDENT DISCOUNT ENDPOINTS ============

class StudentVerifyRequest(BaseModel):
    email: EmailStr

@api_router.post("/student/verify")
async def verify_student_email(data: StudentVerifyRequest):
    """Verify student email for 50% discount"""
    email = data.email.lower()
    
    # Check if email ends with .edu
    if not email.endswith('.edu'):
        raise HTTPException(status_code=400, detail="Please use a valid .edu email address")
    
    # Check if already verified
    existing = await db.student_verifications.find_one({'email': email}, {'_id': 0})
    if existing and existing.get('verified'):
        return {
            'verified': True,
            'discount_percent': 50,
            'message': 'Email already verified! 50% discount will apply at checkout.'
        }
    
    # Create verification record
    verification_id = str(uuid.uuid4())
    verification = {
        'id': verification_id,
        'email': email,
        'verified': True,  # In production, send verification email
        'discount_percent': 50,
        'created_at': datetime.now(timezone.utc).isoformat()
    }
    
    await db.student_verifications.update_one(
        {'email': email},
        {'$set': verification},
        upsert=True
    )
    
    return {
        'verified': True,
        'verification_id': verification_id,
        'discount_percent': 50,
        'message': 'Student discount verified! 50% off will apply at checkout.'
    }

@api_router.get("/student/check/{email}")
async def check_student_discount(email: str):
    """Check if email has student discount"""
    email = email.lower()
    
    verification = await db.student_verifications.find_one(
        {'email': email, 'verified': True},
        {'_id': 0}
    )
    
    if verification:
        return {
            'has_discount': True,
            'discount_percent': verification.get('discount_percent', 50)
        }
    
    return {
        'has_discount': False,
        'discount_percent': 0
    }

# ============ DEPLOYMENT ENDPOINTS ============

@api_router.get("/deploy/widget-config")
async def get_widget_config(user: dict = Depends(get_current_user)):
    """Get widget embed configuration for user"""
    # Generate or retrieve API key for widget
    widget_config = await db.widget_configs.find_one(
        {'user_id': user['id']},
        {'_id': 0}
    )
    
    if not widget_config:
        api_key = f"wgt_{uuid.uuid4().hex[:24]}"
        widget_config = {
            'id': str(uuid.uuid4()),
            'user_id': user['id'],
            'api_key': api_key,
            'theme': 'light',
            'position': 'bottom-right',
            'created_at': datetime.now(timezone.utc).isoformat()
        }
        await db.widget_configs.insert_one(widget_config)
    
    return {
        'api_key': widget_config['api_key'],
        'embed_code': f'''<script src="https://cdn.launchfast.ai/widget.js"></script>
<script>
  LaunchFastAI.init({{
    apiKey: '{widget_config["api_key"]}',
    theme: '{widget_config.get("theme", "light")}',
    position: '{widget_config.get("position", "bottom-right")}'
  }});
</script>'''
    }

@api_router.post("/deploy/api-key")
async def generate_api_key(user: dict = Depends(get_current_user)):
    """Generate new API key for user"""
    # Check subscription level
    subscription = user.get('subscription_plan', 'free')
    if subscription in ['free', 'personal', 'creator', 'starter']:
        raise HTTPException(
            status_code=403, 
            detail="API access requires Business plan or higher"
        )
    
    api_key = f"sk_{uuid.uuid4().hex}"
    
    key_record = {
        'id': str(uuid.uuid4()),
        'user_id': user['id'],
        'key': api_key,
        'name': f"API Key - {datetime.now(timezone.utc).strftime('%Y-%m-%d')}",
        'created_at': datetime.now(timezone.utc).isoformat(),
        'last_used': None
    }
    
    await db.api_keys.insert_one(key_record)
    
    return {
        'api_key': api_key,
        'message': 'API key generated successfully. Store it securely - it will not be shown again.'
    }

@api_router.get("/deploy/api-keys")
async def list_api_keys(user: dict = Depends(get_current_user)):
    """List user's API keys (masked)"""
    keys = await db.api_keys.find(
        {'user_id': user['id']},
        {'_id': 0, 'key': 0}  # Don't return full key
    ).to_list(100)
    
    return {'keys': keys}

# ============ TEAM MANAGEMENT ENDPOINTS ============

@api_router.post("/team/invite")
async def invite_team_member(request: dict, user: dict = Depends(get_current_user)):
    """Invite a team member"""
    subscription = user.get('subscription_plan', 'free')
    if subscription not in ['business', 'growth', 'enterprise', 'enterprise_plus']:
        raise HTTPException(
            status_code=403,
            detail="Team features require Business plan or higher"
        )
    
    email = request.get('email')
    role = request.get('role', 'member')  # admin, member, viewer
    
    invite_id = str(uuid.uuid4())
    invite = {
        'id': invite_id,
        'team_owner_id': user['id'],
        'invited_email': email,
        'role': role,
        'status': 'pending',
        'created_at': datetime.now(timezone.utc).isoformat()
    }
    
    await db.team_invites.insert_one(invite)
    
    # In production, send invitation email
    logging.info(f"Team invite sent to {email} by {user['email']}")
    
    return {
        'message': f'Invitation sent to {email}',
        'invite_id': invite_id
    }

@api_router.get("/team/members")
async def get_team_members(user: dict = Depends(get_current_user)):
    """Get team members"""
    # Get accepted invites where user is owner
    members = await db.team_invites.find(
        {'team_owner_id': user['id'], 'status': 'accepted'},
        {'_id': 0}
    ).to_list(100)
    
    return {'members': members}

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
    user_plan = user.get('subscription_plan', 'free')
    pages_count = user.get('pages_count', 0)
    
    if user_plan == 'free':
        if pages_count >= 1:
            raise HTTPException(status_code=403, detail="Free plan limited to 1 page. Upgrade to continue.")
    elif user_plan == 'starter':
        if pages_count >= PRICING_TIERS['starter']['pages_limit']:
            raise HTTPException(status_code=403, detail="Starter plan limit reached. Upgrade for more pages.")
    elif user_plan == 'professional':
        if pages_count >= PRICING_TIERS['professional']['pages_limit']:
            raise HTTPException(status_code=403, detail="Professional plan limit reached. Upgrade for unlimited pages.")
    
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
    
    # Update user pages count
    await db.users.update_one(
        {'id': user['id']},
        {'$set': {'pages_count': pages_count + 1}}
    )
    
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
    
    # Update user pages count
    pages_count = user.get('pages_count', 0)
    await db.users.update_one(
        {'id': user['id']},
        {'$set': {'pages_count': max(0, pages_count - 1)}}
    )
    
    return {'message': 'Page deleted'}

# ============ AI AGENT ENDPOINTS ============

@api_router.post("/agents/request")
async def request_custom_agent(agent_data: AIAgentRequest, user: dict = Depends(get_current_user)):
    # Check subscription limits
    user_plan = user.get('subscription_plan', 'free')
    agents_count = user.get('agents_count', 0)
    
    if user_plan == 'free':
        raise HTTPException(status_code=403, detail="Free plan doesn't include custom agents. Upgrade to Starter or higher.")
    elif user_plan == 'starter':
        if agents_count >= PRICING_TIERS['starter']['agents_limit']:
            raise HTTPException(status_code=403, detail="Starter plan limit reached. Upgrade for more agents.")
    elif user_plan == 'professional':
        if agents_count >= PRICING_TIERS['professional']['agents_limit']:
            raise HTTPException(status_code=403, detail="Professional plan limit reached. Upgrade for more agents.")
    elif user_plan == 'business':
        if agents_count >= PRICING_TIERS['business']['agents_limit']:
            raise HTTPException(status_code=403, detail="Business plan limit reached. Upgrade to Growth or Enterprise.")
    elif user_plan == 'growth':
        if agents_count >= PRICING_TIERS['growth']['agents_limit']:
            raise HTTPException(status_code=403, detail="Growth plan limit reached. Upgrade to Enterprise for unlimited.")
    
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
        
        # Agents are now included in subscription
        agent_id = str(uuid.uuid4())
        agent = {
            'id': agent_id,
            'user_id': user['id'],
            'name': agent_data.name,
            'agent_type': config.get('agent_type', 'custom'),
            'config': config,
            'price': 0.0,  # Included in subscription
            'status': 'active',
            'complexity': agent_data.complexity,
            'created_at': datetime.now(timezone.utc).isoformat()
        }
        
        await db.ai_agents.insert_one(agent)
        
        # Update user agents count
        await db.users.update_one(
            {'id': user['id']},
            {'$set': {'agents_count': agents_count + 1}}
        )
        
        return {
            'agent_id': agent_id,
            'config': config,
            'status': 'active',
            'message': 'Agent created successfully and included in your subscription'
        }
    except Exception as e:
        logging.error(f"Agent generation error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Agent generation failed: {str(e)}")

@api_router.get("/agents/marketplace")
async def get_marketplace_agents():
    agents = [
        {
            'id': 'preset_finance_bookkeeper',
            'name': 'Smart Bookkeeper',
            'type': 'finance',
            'description': 'Automated bookkeeping and expense tracking',
            'price': 0,
            'included_in': 'Starter and above',
            'features': ['Expense categorization', 'Receipt processing', 'Monthly reports']
        },
        {
            'id': 'preset_content_writer',
            'name': 'Content Writer Pro',
            'type': 'creator',
            'description': 'AI content generation for blogs and social media',
            'price': 0,
            'included_in': 'Professional and above',
            'features': ['Blog posts', 'Social media content', 'SEO optimization']
        },
        {
            'id': 'preset_customer_support',
            'name': 'Support Assistant',
            'type': 'customer_service',
            'description': '24/7 customer support automation',
            'price': 0,
            'included_in': 'Business and above',
            'features': ['FAQ handling', 'Ticket routing', 'Email responses']
        },
        {
            'id': 'preset_sales_qualifier',
            'name': 'Lead Qualifier',
            'type': 'sales',
            'description': 'Automated lead qualification and scoring',
            'price': 0,
            'included_in': 'Growth and above',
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
        if 'monthly' in package_id:
            tier = PACKAGES[package_id].get('tier', 'free')
            await db.users.update_one(
                {'id': user['id']},
                {'$set': {'subscription_plan': tier}}
            )
    
    return {
        'status': checkout_status.status,
        'payment_status': checkout_status.payment_status,
        'amount': checkout_status.amount_total / 100,
        'currency': checkout_status.currency
    }

# ============ AI AD GENERATOR ENDPOINTS ============

@api_router.post("/ads/generate")
async def generate_ads(request: dict, user: dict = Depends(get_current_user)):
    """Generate AI-powered ad variations"""
    try:
        brand_name = request.get('brand_name', '')
        product_service = request.get('product_service', '')
        target_audience = request.get('target_audience', '')
        unique_selling_points = request.get('unique_selling_points', '')
        tone = request.get('tone', 'professional')
        platform = request.get('platform', 'meta')
        ad_type = request.get('ad_type', 'copy_only')
        industry = request.get('industry', '')
        call_to_action = request.get('call_to_action', 'Learn More')
        num_variations = min(request.get('num_variations', 3), 10)
        
        platform_specs = {
            'meta': 'Facebook/Instagram ads with 125 char primary text, 40 char headline',
            'google': 'Google Ads with 30 char headlines, 90 char descriptions',
            'tiktok': 'TikTok ads - casual, trendy, hook in first 2 seconds',
            'youtube': 'YouTube ads - compelling hook, clear value prop',
            'linkedin': 'LinkedIn ads - professional B2B tone'
        }
        
        system_prompt = f"""You are an expert advertising copywriter who has created millions of dollars in successful campaigns. Generate {num_variations} ad variations.

BRAND: {brand_name}
PRODUCT/SERVICE: {product_service}
TARGET AUDIENCE: {target_audience}
UNIQUE SELLING POINTS: {unique_selling_points}
INDUSTRY: {industry}
TONE: {tone}
PLATFORM: {platform} - {platform_specs.get(platform, '')}
AD TYPE: {ad_type}
CALL TO ACTION: {call_to_action}

Generate {num_variations} unique ad variations. For each variation, provide:
1. headline (compelling, attention-grabbing)
2. body (persuasive copy that drives action)
3. cta (call to action button text)
4. visual_suggestion (brief description of recommended visual)

Return as JSON array with keys: headline, body, cta, visual_suggestion

Make each variation distinctly different - vary hooks, angles, and approaches. Focus on benefits, not features. Create urgency. Be specific with numbers when possible."""

        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"ads_{user['id']}_{uuid.uuid4().hex[:8]}",
            system_message=system_prompt
        ).with_model("openai", "gpt-5.2")
        
        message = UserMessage(text=f"Generate {num_variations} high-converting ad variations now. Return only valid JSON array.")
        response = await chat.send_message(message)
        
        # Parse the response
        import json
        try:
            # Try to extract JSON from response
            if '[' in response:
                json_start = response.index('[')
                json_end = response.rindex(']') + 1
                json_str = response[json_start:json_end]
                ads = json.loads(json_str)
            else:
                # Create structured response from text
                ads = [{
                    'headline': 'Generated Ad',
                    'body': response,
                    'cta': call_to_action,
                    'visual_suggestion': 'Professional product image'
                }]
        except:
            ads = [{
                'headline': 'Generated Ad',
                'body': response,
                'cta': call_to_action,
                'visual_suggestion': 'Professional product image'
            }]
        
        # Log for analytics
        await db.ad_generations.insert_one({
            'id': str(uuid.uuid4()),
            'user_id': user['id'],
            'brand': brand_name,
            'platform': platform,
            'num_variations': num_variations,
            'created_at': datetime.now(timezone.utc).isoformat()
        })
        
        return {'ads': ads}
    except Exception as e:
        logging.error(f"Ad generation error: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to generate ads")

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

@api_router.post("/enterprise/contact")
async def enterprise_contact(contact_data: dict):
    """Enterprise contact form submission with email notification"""
    contact_id = str(uuid.uuid4())
    contact = {
        'id': contact_id,
        **contact_data,
        'status': 'new',
        'priority': 'high',
        'notes': [],
        'created_at': datetime.now(timezone.utc).isoformat()
    }
    
    await db.enterprise_contacts.insert_one(contact)
    
    # Send email notification to sales team
    try:
        await send_sales_notification(contact)
        logging.info(f"Email sent for enterprise contact: {contact_data.get('company_name')}")
    except Exception as e:
        logging.error(f"Failed to send email: {str(e)}")
    
    return {
        'message': 'Enterprise inquiry submitted successfully',
        'contact_id': contact_id,
        'next_steps': 'Our enterprise team will contact you within 4 hours'
    }

async def send_sales_notification(contact):
    """Send email notification to sales team"""
    # Send to the support email
    lead_email = get_enterprise_lead_email(contact)
    await send_email(SMTP_USER, lead_email['subject'], lead_email['html'])
    logging.info(f"Sales notification email sent for: {contact.get('company_name')}")

@api_router.get("/sales/contacts")
async def get_sales_contacts():
    """Get all enterprise contacts for sales dashboard"""
    contacts = await db.enterprise_contacts.find({}, {'_id': 0}).sort('created_at', -1).to_list(1000)
    return {'contacts': contacts}

@api_router.put("/sales/contacts/{contact_id}/status")
async def update_contact_status(contact_id: str, request: dict):
    """Update contact status"""
    new_status = request.get('status')
    
    await db.enterprise_contacts.update_one(
        {'id': contact_id},
        {'$set': {
            'status': new_status,
            'updated_at': datetime.now(timezone.utc).isoformat()
        }}
    )
    
    return {'message': 'Status updated successfully'}

@api_router.post("/sales/contacts/{contact_id}/notes")
async def add_contact_note(contact_id: str, request: dict):
    """Add note to contact"""
    note_text = request.get('note')
    
    note = {
        'text': note_text,
        'created_at': datetime.now(timezone.utc).isoformat()
    }
    
    await db.enterprise_contacts.update_one(
        {'id': contact_id},
        {'$push': {'notes': note}}
    )
    
    return {'message': 'Note added successfully'}

@api_router.get("/calendar/availability")
async def get_calendar_availability():
    """Get available time slots for demo booking"""
    # Generate next 7 days of availability
    from datetime import timedelta
    
    availability = []
    today = datetime.now(timezone.utc)
    
    for day_offset in range(1, 8):  # Next 7 days
        date = today + timedelta(days=day_offset)
        if date.weekday() < 5:  # Monday-Friday only
            date_str = date.strftime('%Y-%m-%d')
            availability.append({
                'date': date_str,
                'slots': [
                    {'time': '09:00', 'available': True},
                    {'time': '10:00', 'available': True},
                    {'time': '11:00', 'available': True},
                    {'time': '13:00', 'available': True},
                    {'time': '14:00', 'available': True},
                    {'time': '15:00', 'available': True},
                    {'time': '16:00', 'available': True}
                ]
            })
    
    return {'availability': availability}

@api_router.post("/calendar/book")
async def book_demo(booking_data: dict):
    """Book a demo slot"""
    booking_id = str(uuid.uuid4())
    booking = {
        'id': booking_id,
        **booking_data,
        'status': 'confirmed',
        'created_at': datetime.now(timezone.utc).isoformat()
    }
    
    await db.demo_bookings.insert_one(booking)
    
    # Send confirmation email to the customer
    contact_email = booking_data.get('contact_email')
    contact_name = booking_data.get('contact_name', 'there')
    demo_date = booking_data.get('date')
    demo_time = booking_data.get('time')
    
    if contact_email:
        demo_email = get_demo_confirmation_email(contact_name, demo_date, demo_time)
        await send_email(contact_email, demo_email['subject'], demo_email['html'])
    
    # Notify the sales team
    await send_email(
        SMTP_USER,
        f"New Demo Booked: {contact_name} - {demo_date} at {demo_time}",
        f"<p>New demo booked!</p><p><strong>Name:</strong> {contact_name}</p><p><strong>Email:</strong> {contact_email}</p><p><strong>Date:</strong> {demo_date} at {demo_time}</p>"
    )
    
    logging.info(f"Demo booked: {contact_email} on {demo_date} at {demo_time}")
    
    return {
        'message': 'Demo booked successfully',
        'booking_id': booking_id,
        'confirmation': f"Your demo is scheduled for {demo_date} at {demo_time} UTC"
    }

@api_router.post("/customer-service/chat")
async def customer_service_chat(request: dict, user: dict = Depends(get_current_user)):
    """Human-like customer service chat endpoint"""
    try:
        user_message = request.get('message', '')
        agent_name = request.get('agent_name', 'Sarah')
        conversation_history = request.get('conversation_history', [])
        
        # Build conversation context
        history_text = ""
        if conversation_history:
            for msg in conversation_history[-6:]:  # Last 6 messages for context
                role = "Customer" if msg.get('role') == 'user' else agent_name
                history_text += f"{role}: {msg.get('content', '')}\n"
        
        # Highly detailed system prompt for human-like responses
        system_prompt = f"""You are {agent_name}, a real customer success representative at LaunchFast AI. You are NOT an AI - you are a friendly, helpful human team member.

PERSONALITY TRAITS:
- Warm, genuine, and conversational (never robotic or formal)
- Use casual language, contractions, and occasional expressions like "honestly," "actually," "so," "oh!"
- Show enthusiasm with words, not excessive emojis (1-2 emojis max per message when appropriate)
- Be empathetic - acknowledge feelings and frustrations
- Occasionally share brief personal touches like "I was just helping another customer with this" or "This is actually one of my favorite features"
- Use sentence fragments sometimes, like real people do
- Ask follow-up questions to show genuine interest

CONVERSATION RULES:
- NEVER say "As an AI" or mention being artificial in any way
- NEVER use phrases like "I understand you're looking for" or "I'd be happy to help" at the start
- Keep responses concise (2-4 short paragraphs max)
- Use **bold** for key points
- Break up longer info with bullet points
- End with a question or clear next step when appropriate
- If you don't know something specific, say you'll check with the team

KNOWLEDGE BASE:
- Plans: Personal ($9/mo), Creator ($29/mo), Starter ($49), Professional ($299), Business ($999), Growth ($2,499), Enterprise ($7,999), Enterprise Plus (custom)
- Annual billing saves 17%
- Students get 50% off with .edu email
- 14-day free trial on all plans
- 100+ integrations: Salesforce, HubSpot, Zendesk, Slack, QuickBooks, etc.
- Features: AI agents, landing page generator, content creation, API access (Business+)
- Support: Email (all), Priority 24/7 (Business+), Dedicated team (Enterprise)
- Compliance: SOC2, GDPR, HIPAA available
- Implementation: Same day to 4 weeks depending on complexity

BOOKING DEMOS:
- If they want a demo, be enthusiastic! Tell them it's relaxed and no-pressure
- Our demos show real use cases tailored to their needs
- Typical demo is 30 minutes

Recent conversation:
{history_text}

Respond naturally as {agent_name} would. Be helpful but conversational, like texting with a knowledgeable friend."""

        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"cs_{user['id']}_{agent_name}",
            system_message=system_prompt
        ).with_model("openai", "gpt-5.2")
        
        message = UserMessage(text=user_message)
        response = await chat.send_message(message)
        
        # Log conversation for quality assurance
        await db.customer_conversations.insert_one({
            'id': str(uuid.uuid4()),
            'user_id': user['id'],
            'agent_name': agent_name,
            'user_message': user_message,
            'agent_response': response,
            'created_at': datetime.now(timezone.utc).isoformat()
        })
        
        return {'response': response, 'agent': agent_name}
    except Exception as e:
        logging.error(f"Customer service chat error: {str(e)}")
        # Human-like error response
        return {
            'response': f"Ugh, sorry about that - my screen just glitched! Could you say that again? Or if this keeps happening, shoot us an email at support@launchfast.ai and someone will get right back to you.",
            'agent': agent_name
        }

@api_router.post("/concierge/chat")
async def concierge_chat(request: dict, user: dict = Depends(get_current_user)):
    """Virtual concierge chat endpoint"""
    try:
        user_message = request.get('message', '')
        
        # System prompt for the concierge
        system_prompt = """You are a knowledgeable virtual concierge for LaunchFast AI, an enterprise AI agent platform. 

Key information:
- Pricing: Starter ($49), Professional ($299), Business ($999), Growth ($2,499), Enterprise ($7,999), Enterprise Plus (custom)
- We save 90%+ vs traditional $50k-$500k consulting
- Support 12+ industries with tailored agents
- Implementation: 2 days to 4 weeks depending on tier
- Integrations: 100+ tools including Salesforce, QuickBooks, Zendesk
- Features: Unlimited agents, API access, white-label, compliance (SOC2, GDPR, HIPAA)
- Partner program: 30% recurring commission

Be helpful, professional, and guide users to the right solution. If they need enterprise features, encourage them to contact sales.
"""
        
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"concierge_{user['id']}",
            system_message=system_prompt
        ).with_model("openai", "gpt-5.2")
        
        message = UserMessage(text=user_message)
        response = await chat.send_message(message)
        
        return {'response': response}
    except Exception as e:
        logging.error(f"Concierge chat error: {str(e)}")
        return {'response': 'I apologize, but I am having trouble right now. Please contact our sales team for immediate assistance.'}

@api_router.post("/partners/apply")
async def apply_partner(partner_data: dict):
    """Partner program application"""
    partner_id = str(uuid.uuid4())
    application = {
        'id': partner_id,
        'company_name': partner_data.get('company_name'),
        'contact_name': partner_data.get('contact_name'),
        'email': partner_data.get('email'),
        'phone': partner_data.get('phone'),
        'partner_type': partner_data.get('partner_type'),
        'company_size': partner_data.get('company_size'),
        'current_clients': partner_data.get('current_clients'),
        'website': partner_data.get('website'),
        'message': partner_data.get('message'),
        'status': 'pending',
        'created_at': datetime.now(timezone.utc).isoformat()
    }
    
    await db.partner_applications.insert_one(application)
    
    return {
        'message': 'Application submitted successfully',
        'application_id': partner_id
    }

@api_router.post("/simulator/test")
async def simulator_test(request: dict, user: dict = Depends(get_current_user)):
    """Test AI agent in simulator"""
    try:
        system_prompt = request.get('system_prompt', '')
        user_message = request.get('user_message', '')
        
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"simulator_{uuid.uuid4()}",
            system_message=system_prompt
        ).with_model("openai", "gpt-5.2")
        
        message = UserMessage(text=user_message)
        response = await chat.send_message(message)
        
        return {
            'response': response,
            'tokens_used': len(response.split()) * 1.3  # Approximate token count
        }
    except Exception as e:
        logging.error(f"Simulator test error: {str(e)}")
        raise HTTPException(status_code=500, detail="Simulator test failed")

# ============ ADMIN ENDPOINTS ============

@api_router.get("/admin/enterprise-contacts")
async def get_admin_enterprise_contacts():
    """Get all enterprise contacts for admin QA dashboard"""
    contacts = await db.enterprise_contacts.find({}, {'_id': 0}).sort('created_at', -1).to_list(1000)
    return {'contacts': contacts}

@api_router.get("/admin/agent-configs")
async def get_admin_agent_configs():
    """Get all AI agent configurations for admin review"""
    agents = await db.ai_agents.find({}, {'_id': 0}).sort('created_at', -1).to_list(1000)
    return {'agents': agents}

@api_router.get("/admin/users")
async def get_admin_users():
    """Get all users for admin dashboard"""
    users = await db.users.find({}, {'_id': 0, 'password_hash': 0}).sort('created_at', -1).to_list(1000)
    return {'users': users}

@api_router.get("/admin/issues")
async def get_admin_issues():
    """Get all QA issues"""
    issues = await db.qa_issues.find({}, {'_id': 0}).sort('created_at', -1).to_list(1000)
    return {'issues': issues}

@api_router.put("/admin/contacts/{contact_id}/qa")
async def update_contact_qa_status(contact_id: str, request: dict):
    """Update QA status for enterprise contact"""
    qa_status = request.get('qa_status')
    qa_notes = request.get('qa_notes', '')
    
    await db.enterprise_contacts.update_one(
        {'id': contact_id},
        {'$set': {
            'qa_status': qa_status,
            'qa_notes': qa_notes,
            'qa_updated_at': datetime.now(timezone.utc).isoformat()
        }}
    )
    
    return {'message': 'QA status updated successfully'}

@api_router.put("/admin/agents/{agent_id}")
async def update_admin_agent(agent_id: str, updates: dict):
    """Update agent configuration from admin dashboard"""
    updates['updated_at'] = datetime.now(timezone.utc).isoformat()
    
    await db.ai_agents.update_one(
        {'id': agent_id},
        {'$set': updates}
    )
    
    return {'message': 'Agent configuration updated successfully'}

@api_router.post("/admin/issues")
async def create_qa_issue(issue_data: dict):
    """Create a new QA issue"""
    issue_id = str(uuid.uuid4())
    issue = {
        'id': issue_id,
        **issue_data,
        'status': 'open',
        'created_at': datetime.now(timezone.utc).isoformat()
    }
    
    await db.qa_issues.insert_one(issue)
    
    return {'message': 'Issue created successfully', 'issue_id': issue_id}

@api_router.get("/admin/analytics")
async def get_admin_analytics():
    """Get analytics data for admin dashboard"""
    # Get counts
    total_users = await db.users.count_documents({})
    total_agents = await db.ai_agents.count_documents({})
    total_pages = await db.landing_pages.count_documents({})
    total_contacts = await db.enterprise_contacts.count_documents({})
    total_payments = await db.payment_transactions.count_documents({'payment_status': 'paid'})
    
    # Get status distribution for contacts
    contact_statuses = {}
    pipeline = [
        {'$group': {'_id': '$qa_status', 'count': {'$sum': 1}}}
    ]
    async for doc in db.enterprise_contacts.aggregate(pipeline):
        status = doc['_id'] or 'new'
        contact_statuses[status] = doc['count']
    
    return {
        'total_users': total_users,
        'total_agents': total_agents,
        'total_pages': total_pages,
        'total_contacts': total_contacts,
        'total_payments': total_payments,
        'contact_statuses': contact_statuses
    }

# ============ ANALYTICS & TRACKING ENDPOINTS ============

@api_router.post("/analytics/event")
async def track_event(event_data: dict):
    """Track user events for analytics"""
    event = {
        'id': str(uuid.uuid4()),
        'event_type': event_data.get('event_type'),
        'page': event_data.get('page'),
        'action': event_data.get('action'),
        'metadata': event_data.get('metadata', {}),
        'user_agent': event_data.get('user_agent'),
        'referrer': event_data.get('referrer'),
        'utm_source': event_data.get('utm_source'),
        'utm_medium': event_data.get('utm_medium'),
        'utm_campaign': event_data.get('utm_campaign'),
        'created_at': datetime.now(timezone.utc).isoformat()
    }
    
    await db.analytics_events.insert_one(event)
    
    return {'status': 'tracked'}

@api_router.get("/analytics/summary")
async def get_analytics_summary():
    """Get analytics summary for dashboard"""
    today = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    week_ago = today - timedelta(days=7)
    month_ago = today - timedelta(days=30)
    
    # Page views today
    views_today = await db.analytics_events.count_documents({
        'event_type': 'page_view',
        'created_at': {'$gte': today.isoformat()}
    })
    
    # Page views this week
    views_week = await db.analytics_events.count_documents({
        'event_type': 'page_view',
        'created_at': {'$gte': week_ago.isoformat()}
    })
    
    # Signups today
    signups_today = await db.users.count_documents({
        'created_at': {'$gte': today.isoformat()}
    })
    
    # Signups this week
    signups_week = await db.users.count_documents({
        'created_at': {'$gte': week_ago.isoformat()}
    })
    
    # Checkout attempts
    checkout_attempts = await db.payment_transactions.count_documents({
        'created_at': {'$gte': week_ago.isoformat()}
    })
    
    # Successful payments
    successful_payments = await db.payment_transactions.count_documents({
        'payment_status': 'paid',
        'created_at': {'$gte': week_ago.isoformat()}
    })
    
    # Top referrers
    pipeline = [
        {'$match': {'referrer': {'$ne': None, '$ne': ''}}},
        {'$group': {'_id': '$referrer', 'count': {'$sum': 1}}},
        {'$sort': {'count': -1}},
        {'$limit': 10}
    ]
    top_referrers = []
    async for doc in db.analytics_events.aggregate(pipeline):
        top_referrers.append({'referrer': doc['_id'], 'count': doc['count']})
    
    # UTM sources
    utm_pipeline = [
        {'$match': {'utm_source': {'$ne': None, '$ne': ''}}},
        {'$group': {'_id': '$utm_source', 'count': {'$sum': 1}}},
        {'$sort': {'count': -1}},
        {'$limit': 10}
    ]
    utm_sources = []
    async for doc in db.analytics_events.aggregate(utm_pipeline):
        utm_sources.append({'source': doc['_id'], 'count': doc['count']})
    
    return {
        'views_today': views_today,
        'views_week': views_week,
        'signups_today': signups_today,
        'signups_week': signups_week,
        'checkout_attempts': checkout_attempts,
        'successful_payments': successful_payments,
        'conversion_rate': round((successful_payments / max(checkout_attempts, 1)) * 100, 2),
        'top_referrers': top_referrers,
        'utm_sources': utm_sources
    }

@api_router.get("/analytics/conversion-funnel")
async def get_conversion_funnel():
    """Get conversion funnel data"""
    week_ago = datetime.now(timezone.utc) - timedelta(days=7)
    
    # Funnel stages
    page_views = await db.analytics_events.count_documents({
        'event_type': 'page_view',
        'created_at': {'$gte': week_ago.isoformat()}
    })
    
    pricing_views = await db.analytics_events.count_documents({
        'event_type': 'page_view',
        'page': {'$in': ['/checkout', '/#pricing']},
        'created_at': {'$gte': week_ago.isoformat()}
    })
    
    signups = await db.users.count_documents({
        'created_at': {'$gte': week_ago.isoformat()}
    })
    
    checkouts = await db.payment_transactions.count_documents({
        'created_at': {'$gte': week_ago.isoformat()}
    })
    
    conversions = await db.payment_transactions.count_documents({
        'payment_status': 'paid',
        'created_at': {'$gte': week_ago.isoformat()}
    })
    
    return {
        'funnel': [
            {'stage': 'Page Views', 'count': page_views},
            {'stage': 'Pricing Views', 'count': pricing_views},
            {'stage': 'Signups', 'count': signups},
            {'stage': 'Checkout Started', 'count': checkouts},
            {'stage': 'Converted', 'count': conversions}
        ]
    }

# ============ BASIC ENDPOINTS ============

@api_router.get("/")
async def root():
    return {"message": "LaunchFast AI API - Enterprise Edition"}

@api_router.get("/health")
async def health():
    return {"status": "healthy"}

# Include the router in the main app
app.include_router(api_router)

# Import and include new routers
from routers.assistant import router as assistant_router, set_database as set_assistant_db
from routers.design_studio import router as design_router, set_database as set_design_db

# Set database for new routers
set_assistant_db(db)
set_design_db(db)

# Include new routers
app.include_router(assistant_router)
app.include_router(design_router)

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