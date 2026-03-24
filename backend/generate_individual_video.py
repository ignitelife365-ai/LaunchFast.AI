"""
LaunchFast AI - Individual Video Ad Generator
Focus: Athletes, Students, Finance, Content Creators, Productivity
"""

import asyncio
import os
from dotenv import load_dotenv
from emergentintegrations.llm.openai import OpenAITextToSpeech

load_dotenv()

# INDIVIDUAL-FOCUSED SCRIPT - Personal AI Assistant for everyday life
INDIVIDUAL_SCRIPT = """
Hey you... yeah, you.

The one juggling a million things at once.

The student pulling all-nighters.
The athlete tracking every rep.
The creator with a thousand ideas.
The busy professional drowning in tasks.

What if you had... a personal assistant?

Not just any assistant. YOUR assistant.

One that knows your workout goals... and pushes you to hit them.
One that helps you study smarter... not harder.
One that tracks your spending... and keeps you on budget.
One that brainstorms with you... at 2 AM.

Meet LaunchFast AI.

Your personal Jarvis. Available on your phone, your laptop, everywhere you go.

Athletes are crushing their fitness goals.
Students are acing their exams.
Creators are building empires.
And everyday people? They're finally... breathing.

No coding. No complexity. Just you... and your AI.

Starting at prices anyone can afford.

This isn't the future. This is YOUR life... upgraded.

LaunchFast AI. Your AI. Your Way.

Try it free. Right now.
"""

async def generate_individual_narration():
    """Generate narration for individual-focused ad"""
    print("=" * 60)
    print("GENERATING INDIVIDUAL-FOCUSED NARRATION")
    print("=" * 60)
    
    tts = OpenAITextToSpeech(api_key=os.getenv("EMERGENT_LLM_KEY"))
    
    try:
        audio_bytes = await tts.generate_speech(
            text=INDIVIDUAL_SCRIPT,
            model="tts-1-hd",
            voice="shimmer",  # Warm, friendly
            speed=0.95,
            response_format="mp3"
        )
        
        output_path = "/app/frontend/public/ad_individual_narration.mp3"
        with open(output_path, "wb") as f:
            f.write(audio_bytes)
        
        print(f"SUCCESS! Individual narration saved to: {output_path}")
        return output_path
        
    except Exception as e:
        print(f"ERROR: {str(e)}")
        return None

if __name__ == "__main__":
    asyncio.run(generate_individual_narration())
