"""
Generate additional video scenes for the ultimate ad
Focus on: AI chat agents, business transformation, success
"""

import os
from dotenv import load_dotenv
from emergentintegrations.llm.openai.video_generation import OpenAIVideoGeneration

load_dotenv()

# Safe prompts that will pass moderation - focusing on business/productivity
SCENES = [
    {
        "name": "professional_workspace",
        "prompt": "Professional woman smiling at laptop in modern bright office, chat interface visible on screen, productive and happy, natural lighting, shallow depth of field, cinematic quality, successful business aesthetic",
        "output": "/app/frontend/public/scene_workspace.mp4"
    },
    {
        "name": "team_celebration",
        "prompt": "Diverse business team high-fiving and celebrating success in modern glass office, charts showing growth on screens behind them, natural sunlight, joyful moment, professional corporate aesthetic, cinematic slow motion",
        "output": "/app/frontend/public/scene_celebration.mp4"
    },
    {
        "name": "entrepreneur_success",
        "prompt": "Young entrepreneur looking triumphantly at multiple screens showing business dashboards and chat conversations, modern home office setup, warm golden hour lighting, success and achievement mood, cinematic quality",
        "output": "/app/frontend/public/scene_entrepreneur.mp4"
    },
    {
        "name": "coffee_shop_work",
        "prompt": "Creative professional working on laptop in trendy coffee shop, focused and productive, natural ambient lighting, modern lifestyle, freelancer success story aesthetic, shallow depth of field, 4K cinematic",
        "output": "/app/frontend/public/scene_coffeeshop.mp4"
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
        generate_scene(scene)
        print("")
