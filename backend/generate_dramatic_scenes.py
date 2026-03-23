"""
Generate additional dramatic scenes
"""

import os
from dotenv import load_dotenv
from emergentintegrations.llm.openai.video_generation import OpenAIVideoGeneration

load_dotenv()

DRAMATIC_SCENES = [
    {
        "name": "aurora_borealis",
        "prompt": "Breathtaking cinematic shot of vibrant green and purple aurora borealis dancing across the night sky over a frozen lake, stars visible, reflections on water, ethereal and magical atmosphere, IMAX documentary quality, slow movement, 4K",
        "output": "/app/frontend/public/scene_aurora.mp4"
    },
    {
        "name": "dramatic_waterfall",
        "prompt": "Majestic cinematic aerial shot of a massive powerful waterfall cascading down cliff face, mist rising, rainbow in spray, lush green forest surroundings, epic scale, slow motion water, documentary quality, awe-inspiring natural wonder",
        "output": "/app/frontend/public/scene_waterfall.mp4"
    }
]

def generate_scene(scene):
    print(f"\n{'='*50}")
    print(f"Generating: {scene['name']}")
    print(f"{'='*50}")
    
    video_gen = OpenAIVideoGeneration(api_key=os.environ['EMERGENT_LLM_KEY'])
    
    try:
        video_bytes = video_gen.text_to_video(
            prompt=scene['prompt'],
            model="sora-2",
            size="1280x720",
            duration=4,
            max_wait_time=600
        )
        
        if video_bytes:
            video_gen.save_video(video_bytes, scene['output'])
            print(f"SUCCESS: {scene['output']}")
            return True
    except Exception as e:
        print(f"ERROR: {str(e)}")
    return False

if __name__ == "__main__":
    for scene in DRAMATIC_SCENES:
        generate_scene(scene)
