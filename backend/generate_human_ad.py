"""
LaunchFast AI - HUMAN-LIKE Video Ad
Natural conversational voice, virtual agent demos, epic scenery
"""

import asyncio
import os
from dotenv import load_dotenv
from emergentintegrations.llm.openai import OpenAITextToSpeech

load_dotenv()

# NATURAL, CONVERSATIONAL SCRIPT - Sounds like a real person talking
# Written to flow naturally, with pauses and emotional beats
HUMAN_SCRIPT = """
Hey... what if I told you... there's a better way?

You know that feeling... when you're drowning in emails, missing calls, losing customers... 
while your competitors seem to have it all figured out?

Here's their secret. They're not working harder. They're working smarter.

Meet your new team member. An AI assistant that sounds just like... well... me.

She answers your customers at 2 AM. Books appointments while you sleep. 
Handles questions you don't have time for.

And the best part? Your customers will never know the difference.

Real conversations. Real results. Real growth.

Small businesses are scaling like never before.
Creators are building empires.
Entrepreneurs are finally... breathing.

This isn't science fiction. This is LaunchFast AI.

And it starts at just nine dollars a month.

So... what are you waiting for?

Your future customers are calling. Let's make sure someone answers.

LaunchFast AI. Start free today.
"""

async def generate_human_narration():
    """Generate a natural, human-like voiceover"""
    print("=" * 60)
    print("GENERATING HUMAN-LIKE NARRATION")
    print("=" * 60)
    
    tts = OpenAITextToSpeech(api_key=os.getenv("EMERGENT_LLM_KEY"))
    
    try:
        # Using 'shimmer' voice - bright, warm, friendly
        # Speed 0.95 for natural, relaxed pace
        audio_bytes = await tts.generate_speech(
            text=HUMAN_SCRIPT,
            model="tts-1-hd",
            voice="shimmer",  # Warm, friendly, natural
            speed=0.95,  # Slightly slower for natural feel
            response_format="mp3"
        )
        
        output_path = "/app/frontend/public/ad_narration_human.mp3"
        with open(output_path, "wb") as f:
            f.write(audio_bytes)
        
        print(f"SUCCESS! Human-like narration saved to: {output_path}")
        return output_path
        
    except Exception as e:
        print(f"ERROR: {str(e)}")
        return None

if __name__ == "__main__":
    asyncio.run(generate_human_narration())
