"""
LaunchFast AI - ULTIMATE Video Ad Generator
Maximum energy, more visuals, business transformation focus
"""

import asyncio
import os
from dotenv import load_dotenv
from emergentintegrations.llm.openai import OpenAITextToSpeech

load_dotenv()

# ULTRA ENERGETIC SCRIPT - Faster, more exciting, business transformation focus (~45 seconds)
ULTRA_SCRIPT = """
STOP! What if everything you thought was impossible... became EASY?!

Imagine waking up tomorrow... and your business runs itself!

Customer questions? ANSWERED instantly!
Content creation? DONE in seconds!
Marketing campaigns? LAUNCHED while you sleep!

THIS is LaunchFast AI!

We're not just software. We're a REVOLUTION!

Picture this: An AI assistant that talks to YOUR customers... 24/7... like a HUMAN!
Booking appointments! Answering questions! Closing deals!

While YOU focus on what matters most!

Content creators are 10X-ing their output!
Small businesses are competing with GIANTS!
Entrepreneurs are turning ideas into EMPIRES!

No coding! No tech skills! No limits!

Just pure, unstoppable POWER... at your fingertips!

From just NINE dollars a month!

The future of business isn't coming...

You're looking at it RIGHT NOW!

LaunchFast AI!

Stop dreaming! Start DOMINATING!

Get started FREE... TODAY!
"""

async def generate_ultra_narration():
    """Generate an ultra-energetic voiceover"""
    print("=" * 60)
    print("GENERATING ULTRA-ENERGETIC NARRATION")
    print("=" * 60)
    print(f"\nScript length: {len(ULTRA_SCRIPT)} characters\n")
    
    tts = OpenAITextToSpeech(api_key=os.getenv("EMERGENT_LLM_KEY"))
    
    try:
        # Using 'nova' voice with slightly faster speed for more energy
        audio_bytes = await tts.generate_speech(
            text=ULTRA_SCRIPT,
            model="tts-1-hd",
            voice="nova",
            speed=1.12,  # Faster for more energy
            response_format="mp3"
        )
        
        output_path = "/app/frontend/public/ad_narration_ultra.mp3"
        with open(output_path, "wb") as f:
            f.write(audio_bytes)
        
        print(f"SUCCESS! Ultra narration saved to: {output_path}")
        return output_path
        
    except Exception as e:
        print(f"ERROR: {str(e)}")
        return None

if __name__ == "__main__":
    asyncio.run(generate_ultra_narration())
