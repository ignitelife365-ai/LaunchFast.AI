"""
LaunchFast AI - Video Ad Generator
Creates promotional video with AI-generated visuals and professional narration
"""

import asyncio
import os
from dotenv import load_dotenv
from emergentintegrations.llm.openai.video_generation import OpenAIVideoGeneration
from emergentintegrations.llm.openai import OpenAITextToSpeech

load_dotenv()

# Video Ad Script - Inspiring and Powerful
AD_SCRIPT = """
What if you could 10x your productivity... starting today?

Introducing LaunchFast AI - your personal AI assistant that actually works.

Whether you're a student researching papers, a creator making content, or a business automating operations...

LaunchFast AI does the heavy lifting. Generate scripts. Create ads. Build landing pages. All in seconds.

No coding required. No expensive consultants. Just results.

From just 9 dollars a month, join thousands who are already working smarter.

LaunchFast AI. Create more. Stress less. Start free today.
"""

# Shorter version for 15-second ad
AD_SCRIPT_SHORT = """
What if AI could do your work... in seconds?

LaunchFast AI creates content, generates ads, and automates tasks.

No coding. No consultants. Just results.

From 9 dollars a month. Start free today.

LaunchFast AI. Work smarter.
"""

async def generate_narration(script: str, output_path: str = "/app/frontend/public/ad_narration.mp3"):
    """Generate professional voiceover narration"""
    print("🎙️ Generating narration...")
    
    tts = OpenAITextToSpeech(api_key=os.getenv("EMERGENT_LLM_KEY"))
    
    # Using 'onyx' voice for deep, authoritative sound
    # 'nova' for energetic, 'shimmer' for bright
    audio_bytes = await tts.generate_speech(
        text=script,
        model="tts-1-hd",  # High quality for professional ad
        voice="onyx",  # Deep, authoritative voice
        speed=1.0,
        response_format="mp3"
    )
    
    with open(output_path, "wb") as f:
        f.write(audio_bytes)
    
    print(f"✅ Narration saved to: {output_path}")
    return output_path

def generate_video_scene(prompt: str, output_path: str, duration: int = 4):
    """Generate a video scene with Sora 2"""
    print(f"🎬 Generating video: {prompt[:50]}...")
    
    video_gen = OpenAIVideoGeneration(api_key=os.getenv("EMERGENT_LLM_KEY"))
    
    video_bytes = video_gen.text_to_video(
        prompt=prompt,
        model="sora-2",
        size="1280x720",  # HD horizontal for social ads
        duration=duration,
        max_wait_time=600
    )
    
    if video_bytes:
        video_gen.save_video(video_bytes, output_path)
        print(f"✅ Video saved to: {output_path}")
        return output_path
    
    print("❌ Video generation failed")
    return None

# Video scene prompts for the ad
VIDEO_SCENES = [
    {
        "prompt": "Cinematic shot of a person at a modern desk, laptop screen glowing with AI interface, purple and blue ambient lighting, looking inspired and confident, professional workspace, shallow depth of field, 4K quality",
        "output": "/app/frontend/public/ad_scene1.mp4",
        "duration": 4
    },
    {
        "prompt": "Dynamic montage of AI-generated content appearing on screens - social media posts, advertisements, landing pages, charts going up, fast-paced professional business aesthetic, purple gradient overlays, modern tech vibes",
        "output": "/app/frontend/public/ad_scene2.mp4",
        "duration": 4
    },
    {
        "prompt": "Happy diverse business team celebrating success around a conference table, high-fiving, modern office with large windows and city view, warm sunlight, triumphant moment, inspirational business aesthetic",
        "output": "/app/frontend/public/ad_scene3.mp4",
        "duration": 4
    }
]

async def main():
    print("=" * 50)
    print("🚀 LaunchFast AI - Video Ad Generator")
    print("=" * 50)
    
    # Generate narration first
    narration_path = await generate_narration(AD_SCRIPT_SHORT)
    
    # Generate video scenes
    for scene in VIDEO_SCENES:
        generate_video_scene(
            prompt=scene["prompt"],
            output_path=scene["output"],
            duration=scene["duration"]
        )
    
    print("\n" + "=" * 50)
    print("✅ Video Ad Assets Generated!")
    print("=" * 50)
    print(f"\n📁 Generated files:")
    print(f"   - Narration: {narration_path}")
    for scene in VIDEO_SCENES:
        print(f"   - Video: {scene['output']}")
    print("\n💡 Next steps:")
    print("   1. Combine videos and audio in video editor")
    print("   2. Add LaunchFast AI logo and text overlays")
    print("   3. Export for social media (9:16 for Reels/TikTok, 16:9 for YouTube)")

if __name__ == "__main__":
    asyncio.run(main())
