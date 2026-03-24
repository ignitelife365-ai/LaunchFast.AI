"""
AI Design Studio Router - Canva-like AI Image Generation
Powered by Seedream 4.5 via WaveSpeedAI and GPT Image 1
"""

import os
import uuid
import httpx
from datetime import datetime, timezone
from typing import Optional, List
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from motor.motor_asyncio import AsyncIOMotorDatabase
from dotenv import load_dotenv

load_dotenv()

router = APIRouter(prefix="/api/design", tags=["AI Design Studio"])

# Database dependency
db: AsyncIOMotorDatabase = None

def set_database(database: AsyncIOMotorDatabase):
    global db
    db = database


# Pydantic Models
class DesignGenerateRequest(BaseModel):
    prompt: str
    style: str = "auto"  # auto, photorealistic, illustration, 3d, artistic, minimal
    size: str = "1024x1024"  # 1024x1024, 1024x1536, 1536x1024, 2048x2048
    provider: str = "openai"  # openai, seedream (when available)

class DesignTemplateRequest(BaseModel):
    template_type: str  # social_post, story, banner, logo, ad, presentation
    content: dict  # Template-specific content (headline, subtext, brand colors, etc.)

class DesignProject(BaseModel):
    name: str
    description: Optional[str] = None


# Design templates with prompts
DESIGN_TEMPLATES = {
    "social_post": {
        "name": "Social Media Post",
        "size": "1024x1024",
        "prompt_template": "Create a visually stunning social media post with the headline '{headline}'. Style: {style}. The design should be eye-catching, modern, and shareable. Include space for text overlay."
    },
    "story": {
        "name": "Instagram/TikTok Story",
        "size": "1024x1536",
        "prompt_template": "Design a vertical story image for social media. Theme: {theme}. Style: {style}. Modern, engaging, with strong visual hierarchy suitable for mobile viewing."
    },
    "banner": {
        "name": "Website Banner",
        "size": "1536x1024",
        "prompt_template": "Create a professional website banner image. Message: '{headline}'. Style: {style}. Clean, modern design suitable for a hero section."
    },
    "logo": {
        "name": "Logo Design",
        "size": "1024x1024",
        "prompt_template": "Design a modern, professional logo for '{brand_name}'. Industry: {industry}. Style: {style}. The logo should be simple, memorable, and work well at any size."
    },
    "ad": {
        "name": "Advertisement",
        "size": "1024x1024",
        "prompt_template": "Create a compelling advertisement image. Product/Service: {product}. Key message: '{headline}'. Style: {style}. The design should drive action and conversions."
    },
    "presentation": {
        "name": "Presentation Slide",
        "size": "1536x1024",
        "prompt_template": "Design a professional presentation slide background. Theme: {theme}. Style: {style}. Clean and minimal with space for text content."
    }
}

STYLE_PROMPTS = {
    "auto": "",
    "photorealistic": "Photorealistic, high-quality photography style, natural lighting, detailed textures.",
    "illustration": "Modern digital illustration style, clean lines, vibrant colors, artistic.",
    "3d": "3D rendered style, glossy materials, professional 3D graphics, depth and dimension.",
    "artistic": "Artistic and creative style, unique aesthetic, painterly qualities.",
    "minimal": "Minimalist design, clean and simple, lots of white space, elegant."
}


@router.post("/generate")
async def generate_design(request: DesignGenerateRequest, user_id: str = "anonymous"):
    """Generate an AI design image"""
    if db is None:
        raise HTTPException(status_code=500, detail="Database not initialized")
    
    # Add style to prompt
    style_addition = STYLE_PROMPTS.get(request.style, "")
    full_prompt = f"{request.prompt}. {style_addition}".strip()
    
    # Generate image using OpenAI GPT Image 1
    api_key = os.environ.get("EMERGENT_LLM_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="API key not configured")
    
    try:
        # Use emergentintegrations for image generation
        from emergentintegrations.llm.openai import OpenAIImageGeneration
        
        image_gen = OpenAIImageGeneration(api_key=api_key)
        
        # Parse size
        size = request.size if request.size in ["1024x1024", "1024x1536", "1536x1024"] else "1024x1024"
        
        image_url = await image_gen.generate_image(
            prompt=full_prompt,
            model="gpt-image-1",
            size=size,
            quality="high"
        )
        
        # Store in database
        design_id = str(uuid.uuid4())
        design_doc = {
            "id": design_id,
            "user_id": user_id,
            "prompt": request.prompt,
            "full_prompt": full_prompt,
            "style": request.style,
            "size": size,
            "provider": request.provider,
            "image_url": image_url,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "status": "completed"
        }
        
        await db.designs.insert_one(design_doc)
        
        return {
            "success": True,
            "design_id": design_id,
            "image_url": image_url,
            "prompt": request.prompt,
            "style": request.style,
            "size": size
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Image generation failed: {str(e)}")


@router.post("/template")
async def generate_from_template(request: DesignTemplateRequest, user_id: str = "anonymous"):
    """Generate a design from a template"""
    if db is None:
        raise HTTPException(status_code=500, detail="Database not initialized")
    
    template = DESIGN_TEMPLATES.get(request.template_type)
    if not template:
        raise HTTPException(status_code=400, detail=f"Unknown template type: {request.template_type}")
    
    # Build prompt from template
    try:
        content = request.content
        content.setdefault("style", "modern and professional")
        prompt = template["prompt_template"].format(**content)
    except KeyError as e:
        raise HTTPException(status_code=400, detail=f"Missing required field: {e}")
    
    # Generate the image
    api_key = os.environ.get("EMERGENT_LLM_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="API key not configured")
    
    try:
        from emergentintegrations.llm.openai import OpenAIImageGeneration
        
        image_gen = OpenAIImageGeneration(api_key=api_key)
        
        image_url = await image_gen.generate_image(
            prompt=prompt,
            model="gpt-image-1",
            size=template["size"],
            quality="high"
        )
        
        # Store in database
        design_id = str(uuid.uuid4())
        design_doc = {
            "id": design_id,
            "user_id": user_id,
            "template_type": request.template_type,
            "template_content": request.content,
            "prompt": prompt,
            "size": template["size"],
            "image_url": image_url,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "status": "completed"
        }
        
        await db.designs.insert_one(design_doc)
        
        return {
            "success": True,
            "design_id": design_id,
            "image_url": image_url,
            "template_type": request.template_type,
            "size": template["size"]
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Image generation failed: {str(e)}")


@router.get("/templates")
async def list_templates():
    """List all available design templates"""
    templates = [
        {
            "id": key,
            "name": value["name"],
            "size": value["size"],
            "required_fields": _extract_fields(value["prompt_template"])
        }
        for key, value in DESIGN_TEMPLATES.items()
    ]
    return {"success": True, "templates": templates}


def _extract_fields(template: str) -> List[str]:
    """Extract required fields from a template string"""
    import re
    return re.findall(r'\{(\w+)\}', template)


@router.get("/history")
async def get_design_history(user_id: str = "anonymous", limit: int = 20):
    """Get user's design history"""
    if db is None:
        raise HTTPException(status_code=500, detail="Database not initialized")
    
    designs = await db.designs.find(
        {"user_id": user_id},
        {"_id": 0}
    ).sort("created_at", -1).limit(limit).to_list(limit)
    
    return {"success": True, "designs": designs}


@router.get("/{design_id}")
async def get_design(design_id: str):
    """Get a specific design"""
    if db is None:
        raise HTTPException(status_code=500, detail="Database not initialized")
    
    design = await db.designs.find_one(
        {"id": design_id},
        {"_id": 0}
    )
    
    if not design:
        raise HTTPException(status_code=404, detail="Design not found")
    
    return {"success": True, "design": design}


@router.delete("/{design_id}")
async def delete_design(design_id: str):
    """Delete a design"""
    if db is None:
        raise HTTPException(status_code=500, detail="Database not initialized")
    
    result = await db.designs.delete_one({"id": design_id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Design not found")
    
    return {"success": True, "message": "Design deleted"}


@router.post("/project")
async def create_project(project: DesignProject, user_id: str = "anonymous"):
    """Create a design project to organize designs"""
    if db is None:
        raise HTTPException(status_code=500, detail="Database not initialized")
    
    project_id = str(uuid.uuid4())
    project_doc = {
        "id": project_id,
        "user_id": user_id,
        "name": project.name,
        "description": project.description,
        "designs": [],
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.design_projects.insert_one(project_doc)
    
    return {"success": True, "project_id": project_id, "name": project.name}


@router.get("/projects/list")
async def list_projects(user_id: str = "anonymous"):
    """List all design projects"""
    if db is None:
        raise HTTPException(status_code=500, detail="Database not initialized")
    
    projects = await db.design_projects.find(
        {"user_id": user_id},
        {"_id": 0}
    ).sort("updated_at", -1).to_list(50)
    
    return {"success": True, "projects": projects}
