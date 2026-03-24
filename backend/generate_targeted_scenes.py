"""
Generate scenes for Individual and Business videos
"""

import os
from dotenv import load_dotenv
from emergentintegrations.llm.openai.video_generation import OpenAIVideoGeneration

load_dotenv()

INDIVIDUAL_SCENES = [
    {
        "name": "athlete_training",
        "prompt": "Athletic person checking fitness app on smartphone while at gym, workout statistics visible, motivational setting, natural lighting, cinematic quality, healthy lifestyle aesthetic, 4K",
        "output": "/app/frontend/public/scene_athlete.mp4"
    },
    {
        "name": "student_studying",
        "prompt": "Young student studying with laptop in modern library, books and notes around, focused and productive, warm lighting, academic success aesthetic, cinematic quality",
        "output": "/app/frontend/public/scene_student.mp4"
    }
]

BUSINESS_SCENES = [
    {
        "name": "busy_office",
        "prompt": "Modern corporate office with professionals working, screens showing dashboards and analytics, busy productive atmosphere, natural lighting through large windows, cinematic corporate aesthetic, 4K",
        "output": "/app/frontend/public/scene_office.mp4"
    },
    {
        "name": "customer_support",
        "prompt": "Professional customer service representative smiling while wearing headset, multiple monitors showing chat interfaces, modern call center environment, helpful and friendly atmosphere, cinematic quality",
        "output": "/app/frontend/public/scene_support.mp4"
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
    import sys
    scene_type = sys.argv[1] if len(sys.argv) > 1 else "individual"
    scenes = INDIVIDUAL_SCENES if scene_type == "individual" else BUSINESS_SCENES
    
    for scene in scenes:
        generate_scene(scene)
