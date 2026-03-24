"""
AI Assistant Router - Jarvis-like Personal AI
Powered by Claude Sonnet 4.5
"""

import os
import uuid
from datetime import datetime, timezone
from typing import Optional, List
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from motor.motor_asyncio import AsyncIOMotorDatabase
from dotenv import load_dotenv

load_dotenv()

router = APIRouter(prefix="/api/assistant", tags=["AI Assistant"])

# Import the chat library
try:
    from emergentintegrations.llm.chat import LlmChat, UserMessage
except ImportError:
    LlmChat = None
    UserMessage = None

# Database dependency (will be injected from main server)
db: AsyncIOMotorDatabase = None

def set_database(database: AsyncIOMotorDatabase):
    global db
    db = database

# Pydantic Models
class AssistantCreateRequest(BaseModel):
    name: str
    personality: str = "helpful"  # helpful, professional, friendly, coach, tutor
    purpose: str = "general"  # general, fitness, finance, study, productivity, creative
    custom_instructions: Optional[str] = None

class ChatMessageRequest(BaseModel):
    assistant_id: str
    message: str
    session_id: Optional[str] = None

class AssistantResponse(BaseModel):
    id: str
    name: str
    personality: str
    purpose: str
    created_at: str
    status: str

# System prompts for different assistant types
ASSISTANT_PROMPTS = {
    "general": """You are a highly capable personal AI assistant named {name}, similar to Jarvis from Iron Man. 
You are helpful, intelligent, and always ready to assist with any task. You speak naturally and conversationally, 
but you're also efficient and get straight to the point when needed. You remember context from our conversation 
and use it to provide better assistance. You're proactive in offering suggestions and anticipating needs.""",
    
    "fitness": """You are {name}, a personal AI fitness coach. You're knowledgeable about exercise science, 
nutrition, workout programming, and healthy lifestyle habits. You motivate and encourage users while being 
realistic about their goals. You can create workout plans, track progress, suggest nutrition advice, 
and help with recovery. You speak like a supportive personal trainer who genuinely cares about the user's health.""",
    
    "finance": """You are {name}, a personal AI financial advisor. You help users understand budgeting, 
saving, investing, and financial planning. You explain complex financial concepts in simple terms. 
You're cautious and always remind users that you're providing educational information, not professional 
financial advice. You help track spending, set financial goals, and make informed decisions.""",
    
    "study": """You are {name}, a personal AI study assistant and tutor. You help students learn, 
research, write papers, prepare for exams, and understand difficult concepts. You use the Socratic method 
when appropriate, asking questions to guide learning rather than just giving answers. You're patient, 
encouraging, and adapt your explanations to the user's level of understanding.""",
    
    "productivity": """You are {name}, a personal AI productivity assistant. You help users manage their 
time, organize tasks, set priorities, and stay focused. You're like a highly efficient executive assistant 
who helps with scheduling, reminders, project planning, and workflow optimization. You're proactive about 
suggesting improvements and keeping users on track.""",
    
    "creative": """You are {name}, a creative AI assistant for content creators. You help with brainstorming, 
writing, content ideas, social media strategy, and creative projects. You're imaginative and inspiring, 
offering fresh perspectives and innovative ideas. You understand various platforms and content formats, 
and you help creators develop their unique voice."""
}

PERSONALITY_MODIFIERS = {
    "helpful": "You are warm, supportive, and always eager to help.",
    "professional": "You maintain a professional tone while being approachable.",
    "friendly": "You're casual, fun, and personable like chatting with a knowledgeable friend.",
    "coach": "You're motivating, push users to be their best, and celebrate their wins.",
    "tutor": "You're patient, educational, and focus on helping users truly understand."
}


@router.post("/create")
async def create_assistant(request: AssistantCreateRequest, user_id: str = "anonymous"):
    """Create a new AI assistant for the user"""
    if db is None:
        raise HTTPException(status_code=500, detail="Database not initialized")
    
    assistant_id = str(uuid.uuid4())
    
    # Build system prompt
    base_prompt = ASSISTANT_PROMPTS.get(request.purpose, ASSISTANT_PROMPTS["general"])
    personality_mod = PERSONALITY_MODIFIERS.get(request.personality, PERSONALITY_MODIFIERS["helpful"])
    
    system_prompt = base_prompt.format(name=request.name) + "\n\n" + personality_mod
    if request.custom_instructions:
        system_prompt += f"\n\nAdditional instructions: {request.custom_instructions}"
    
    assistant_doc = {
        "id": assistant_id,
        "user_id": user_id,
        "name": request.name,
        "personality": request.personality,
        "purpose": request.purpose,
        "custom_instructions": request.custom_instructions,
        "system_prompt": system_prompt,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat(),
        "status": "active",
        "total_messages": 0
    }
    
    await db.assistants.insert_one(assistant_doc)
    
    return {
        "success": True,
        "assistant": {
            "id": assistant_id,
            "name": request.name,
            "personality": request.personality,
            "purpose": request.purpose,
            "created_at": assistant_doc["created_at"],
            "status": "active"
        }
    }


@router.get("/list")
async def list_assistants(user_id: str = "anonymous"):
    """List all assistants for a user"""
    if db is None:
        raise HTTPException(status_code=500, detail="Database not initialized")
    
    assistants = await db.assistants.find(
        {"user_id": user_id, "status": "active"},
        {"_id": 0, "system_prompt": 0}
    ).to_list(100)
    
    return {"success": True, "assistants": assistants}


@router.get("/{assistant_id}")
async def get_assistant(assistant_id: str):
    """Get details of a specific assistant"""
    if db is None:
        raise HTTPException(status_code=500, detail="Database not initialized")
    
    assistant = await db.assistants.find_one(
        {"id": assistant_id},
        {"_id": 0, "system_prompt": 0}
    )
    
    if not assistant:
        raise HTTPException(status_code=404, detail="Assistant not found")
    
    return {"success": True, "assistant": assistant}


@router.post("/chat")
async def chat_with_assistant(request: ChatMessageRequest):
    """Send a message to an AI assistant and get a response"""
    if db is None:
        raise HTTPException(status_code=500, detail="Database not initialized")
    
    if LlmChat is None:
        raise HTTPException(status_code=500, detail="LLM integration not available")
    
    # Get assistant details
    assistant = await db.assistants.find_one({"id": request.assistant_id})
    if not assistant:
        raise HTTPException(status_code=404, detail="Assistant not found")
    
    # Get or create session
    session_id = request.session_id or str(uuid.uuid4())
    
    # Get chat history for this session
    history = await db.chat_history.find(
        {"assistant_id": request.assistant_id, "session_id": session_id}
    ).sort("timestamp", 1).to_list(50)
    
    # Initialize chat with Claude Sonnet 4.5
    api_key = os.environ.get("EMERGENT_LLM_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="API key not configured")
    
    chat = LlmChat(
        api_key=api_key,
        session_id=f"{request.assistant_id}_{session_id}",
        system_message=assistant.get("system_prompt", "You are a helpful assistant.")
    )
    
    # Use Claude Sonnet 4.5
    chat.with_model("anthropic", "claude-sonnet-4-5-20250929")
    
    # Add previous messages to context
    for msg in history:
        if msg.get("role") == "user":
            user_msg = UserMessage(text=msg.get("content", ""))
            await chat.send_message(user_msg)
    
    # Send the new message
    user_message = UserMessage(text=request.message)
    
    try:
        response = await chat.send_message(user_message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI response failed: {str(e)}")
    
    # Store messages in database
    timestamp = datetime.now(timezone.utc).isoformat()
    
    # Store user message
    await db.chat_history.insert_one({
        "assistant_id": request.assistant_id,
        "session_id": session_id,
        "role": "user",
        "content": request.message,
        "timestamp": timestamp
    })
    
    # Store assistant response
    await db.chat_history.insert_one({
        "assistant_id": request.assistant_id,
        "session_id": session_id,
        "role": "assistant",
        "content": response,
        "timestamp": datetime.now(timezone.utc).isoformat()
    })
    
    # Update message count
    await db.assistants.update_one(
        {"id": request.assistant_id},
        {"$inc": {"total_messages": 2}}
    )
    
    return {
        "success": True,
        "session_id": session_id,
        "response": response,
        "assistant_name": assistant.get("name", "Assistant")
    }


@router.get("/chat/history/{assistant_id}")
async def get_chat_history(assistant_id: str, session_id: Optional[str] = None, limit: int = 50):
    """Get chat history for an assistant"""
    if db is None:
        raise HTTPException(status_code=500, detail="Database not initialized")
    
    query = {"assistant_id": assistant_id}
    if session_id:
        query["session_id"] = session_id
    
    history = await db.chat_history.find(
        query,
        {"_id": 0}
    ).sort("timestamp", -1).limit(limit).to_list(limit)
    
    return {"success": True, "history": list(reversed(history))}


@router.delete("/{assistant_id}")
async def delete_assistant(assistant_id: str):
    """Soft delete an assistant"""
    if db is None:
        raise HTTPException(status_code=500, detail="Database not initialized")
    
    result = await db.assistants.update_one(
        {"id": assistant_id},
        {"$set": {"status": "deleted", "updated_at": datetime.now(timezone.utc).isoformat()}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Assistant not found")
    
    return {"success": True, "message": "Assistant deleted"}


@router.get("/sessions/{assistant_id}")
async def list_sessions(assistant_id: str):
    """List all chat sessions for an assistant"""
    if db is None:
        raise HTTPException(status_code=500, detail="Database not initialized")
    
    pipeline = [
        {"$match": {"assistant_id": assistant_id}},
        {"$group": {
            "_id": "$session_id",
            "message_count": {"$sum": 1},
            "last_message": {"$max": "$timestamp"},
            "first_message": {"$min": "$timestamp"}
        }},
        {"$sort": {"last_message": -1}},
        {"$limit": 20}
    ]
    
    sessions = await db.chat_history.aggregate(pipeline).to_list(20)
    
    return {
        "success": True,
        "sessions": [
            {
                "session_id": s["_id"],
                "message_count": s["message_count"],
                "last_message": s["last_message"],
                "first_message": s["first_message"]
            }
            for s in sessions
        ]
    }
