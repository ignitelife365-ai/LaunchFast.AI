"""
LaunchFast AI - Empowering Video Ad Generator
Creates an energetic, dramatic promotional video with cinematic music
"""

import asyncio
import os
from dotenv import load_dotenv
from emergentintegrations.llm.openai import OpenAITextToSpeech

load_dotenv()

# EMPOWERING SCRIPT - Energetic and Inspiring (approx 25-30 seconds)
EMPOWERING_SCRIPT = """
Imagine a world where your ideas come to life... INSTANTLY!

Where the barriers between you and success... simply VANISH!

This is LaunchFast AI!

We're not just another tool. We're YOUR unfair advantage!

Generate stunning content! Create powerful ads! Build landing pages that CONVERT!

All powered by cutting-edge artificial intelligence. All at YOUR fingertips!

Whether you're a dreamer, a creator, or a business ready to DOMINATE...

LaunchFast AI gives you SUPERPOWERS!

No coding. No waiting. No limits!

Starting at just nine dollars a month...

The future isn't coming. It's HERE!

LaunchFast AI. UNLEASH your potential. Start FREE today!
"""

async def generate_empowering_narration():
    """Generate an energetic, empowering voiceover"""
    print("=" * 60)
    print("GENERATING EMPOWERING NARRATION")
    print("=" * 60)
    print(f"\nScript:\n{EMPOWERING_SCRIPT}\n")
    
    tts = OpenAITextToSpeech(api_key=os.getenv("EMERGENT_LLM_KEY"))
    
    try:
        # Using 'nova' voice - Energetic and upbeat
        # tts-1-hd for high quality
        # Speed 1.1 for slightly faster, more energetic delivery
        audio_bytes = await tts.generate_speech(
            text=EMPOWERING_SCRIPT,
            model="tts-1-hd",
            voice="nova",  # Energetic, upbeat voice
            speed=1.05,  # Slightly faster for energy
            response_format="mp3"
        )
        
        output_path = "/app/frontend/public/ad_narration_empowering.mp3"
        with open(output_path, "wb") as f:
            f.write(audio_bytes)
        
        print(f"SUCCESS! Narration saved to: {output_path}")
        return output_path
        
    except Exception as e:
        print(f"ERROR: {str(e)}")
        return None

if __name__ == "__main__":
    asyncio.run(generate_empowering_narration())
