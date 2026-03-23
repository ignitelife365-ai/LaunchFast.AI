"""
Generate epic scenery and virtual agent scenes
"""

import os
from dotenv import load_dotenv
from emergentintegrations.llm.openai.video_generation import OpenAIVideoGeneration

load_dotenv()

SCENES = [
    {
        "name": "mountain_epic",
        "prompt": "Breathtaking cinematic aerial drone shot flying through majestic snow-capped mountain peaks at golden hour, clouds below, sun rays breaking through, IMAX documentary quality, slow smooth camera movement, awe-inspiring natural beauty, 4K",
        "output": "/app/frontend/public/scene_mountain.mp4"
    },
    {
        "name": "customer_service_chat",
        "prompt": "Close-up of smartphone screen showing friendly chat conversation with customer service agent, message bubbles appearing, typing indicator, modern clean interface, warm lighting on hands holding phone, satisfied customer interaction, professional quality",
        "output": "/app/frontend/public/scene_phone_chat.mp4"
    },
    {
        "name": "night_city_aerial",
        "prompt": "Stunning cinematic aerial shot of modern city skyline at night, millions of lights twinkling, cars creating light trails on highways below, skyscrapers glowing, smooth drone movement, professional documentary quality, vibrant urban energy",
        "output": "/app/frontend/public/scene_night_city.mp4"
    },
    {
        "name": "happy_business_owner",
        "prompt": "Happy small business owner smiling while looking at laptop showing positive sales dashboard, cozy cafe or small shop setting, warm natural lighting, genuine expression of success and relief, authentic lifestyle moment, cinematic shallow depth of field",
        "output": "/app/frontend/public/scene_happy_owner.mp4"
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
    for scene in SCENES:
        result = generate_scene(scene)
        if not result:
            print("Stopping due to error")
            break
