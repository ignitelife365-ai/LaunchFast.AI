"""
LaunchFast AI - Business Video Ad Generator
Focus: Customer Service, Sales, Marketing, Operations, Enterprise
"""

import asyncio
import os
from dotenv import load_dotenv
from emergentintegrations.llm.openai import OpenAITextToSpeech

load_dotenv()

# BUSINESS-FOCUSED SCRIPT - AI Agents for Business Growth
BUSINESS_SCRIPT = """
Picture this.

It's 3 AM. A customer has a question.

In the old world? They wait. They leave. They go to your competitor.

But in YOUR world?

An AI agent answers instantly. Professionally. Perfectly.

Welcome to LaunchFast AI for Business.

We're not just another tool. We're your unfair advantage.

Customer service that never sleeps.
Sales teams that never stop.
Marketing that runs itself.
Operations that actually... operate.

Your competitors are spending tens of thousands on AI consultants.
Waiting months for deployment.
Drowning in complexity.

But you? You'll be live... in minutes.

Small businesses are scaling like corporations.
Agencies are serving more clients with smaller teams.
Enterprises are automating what used to take armies.

Same powerful AI. Fraction of the cost. Zero technical skills required.

This is how modern businesses win.

This is LaunchFast AI.

Book a demo today. See why thousands of businesses are switching.

Your customers are waiting. Let's make sure someone answers.
"""

async def generate_business_narration():
    """Generate narration for business-focused ad"""
    print("=" * 60)
    print("GENERATING BUSINESS-FOCUSED NARRATION")
    print("=" * 60)
    
    tts = OpenAITextToSpeech(api_key=os.getenv("EMERGENT_LLM_KEY"))
    
    try:
        audio_bytes = await tts.generate_speech(
            text=BUSINESS_SCRIPT,
            model="tts-1-hd",
            voice="onyx",  # Professional, authoritative
            speed=0.98,
            response_format="mp3"
        )
        
        output_path = "/app/frontend/public/ad_business_narration.mp3"
        with open(output_path, "wb") as f:
            f.write(audio_bytes)
        
        print(f"SUCCESS! Business narration saved to: {output_path}")
        return output_path
        
    except Exception as e:
        print(f"ERROR: {str(e)}")
        return None

if __name__ == "__main__":
    asyncio.run(generate_business_narration())
