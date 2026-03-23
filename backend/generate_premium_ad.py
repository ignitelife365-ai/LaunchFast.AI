"""
LaunchFast AI - Premium Cinematic Video Ad Generator
Creates a top-tier, dramatic, inspiring promotional video
"""

import os
import time
from dotenv import load_dotenv
from emergentintegrations.llm.openai.video_generation import OpenAIVideoGeneration

load_dotenv()

# Dramatic, cinematic scene prompts (stock-footage style to pass moderation)
PREMIUM_SCENES = [
    {
        "name": "scene_dramatic_ocean",
        "prompt": "Cinematic aerial shot of massive ocean waves crashing against rocky cliffs at golden hour, dramatic lighting with sun rays breaking through clouds, 4K ultra HD quality, slow motion, epic and inspiring atmosphere, nature documentary style",
        "output": "/app/frontend/public/ad_scene_ocean.mp4",
        "duration": 4
    },
    {
        "name": "scene_mountain_peak",
        "prompt": "Breathtaking cinematic drone shot flying over snow-capped mountain peaks at sunrise, golden light painting the peaks, clouds below, epic scale, inspirational, IMAX quality, slow camera movement revealing vast landscape",
        "output": "/app/frontend/public/ad_scene_mountain.mp4",
        "duration": 4
    },
    {
        "name": "scene_night_lights",
        "prompt": "Stunning timelapse of a modern city at night, thousands of lights twinkling, cars creating light trails on highways, skyscrapers glowing, cinematic aerial perspective, smooth movement, professional quality, inspiring urban energy",
        "output": "/app/frontend/public/ad_scene_nightcity.mp4",
        "duration": 4
    },
    {
        "name": "scene_rocket_launch",
        "prompt": "Majestic rocket launching into space with massive flames and smoke, cinematic slow motion, dramatic lighting, triumphant moment, NASA documentary style, 4K quality, inspiring achievement, clear blue sky background",
        "output": "/app/frontend/public/ad_scene_rocket.mp4",
        "duration": 4
    }
]

def generate_scene(scene_config):
    """Generate a single video scene with Sora 2"""
    print(f"\n{'='*60}")
    print(f"Generating: {scene_config['name']}")
    print(f"Prompt: {scene_config['prompt'][:80]}...")
    print(f"{'='*60}")
    
    # Create fresh instance for each video
    video_gen = OpenAIVideoGeneration(api_key=os.environ['EMERGENT_LLM_KEY'])
    
    try:
        video_bytes = video_gen.text_to_video(
            prompt=scene_config['prompt'],
            model="sora-2",
            size="1280x720",  # HD widescreen for professional ads
            duration=scene_config['duration'],
            max_wait_time=600
        )
        
        if video_bytes:
            video_gen.save_video(video_bytes, scene_config['output'])
            print(f"SUCCESS: Video saved to {scene_config['output']}")
            return True
        else:
            print(f"FAILED: No video bytes returned for {scene_config['name']}")
            return False
            
    except Exception as e:
        print(f"ERROR generating {scene_config['name']}: {str(e)}")
        return False

def main():
    print("\n" + "="*60)
    print("LAUNCHFAST AI - PREMIUM CINEMATIC AD GENERATOR")
    print("="*60)
    
    results = []
    
    for scene in PREMIUM_SCENES:
        success = generate_scene(scene)
        results.append({
            "name": scene["name"],
            "output": scene["output"],
            "success": success
        })
        # Small delay between generations
        time.sleep(2)
    
    print("\n" + "="*60)
    print("GENERATION SUMMARY")
    print("="*60)
    
    for result in results:
        status = "SUCCESS" if result["success"] else "FAILED"
        print(f"  [{status}] {result['name']} -> {result['output']}")
    
    successful = sum(1 for r in results if r["success"])
    print(f"\nTotal: {successful}/{len(results)} scenes generated successfully")

if __name__ == "__main__":
    main()
