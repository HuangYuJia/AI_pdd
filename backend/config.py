import os
from pathlib import Path

# Paths
BASE_DIR = Path(__file__).parent
UPLOAD_DIR = BASE_DIR / "uploads"
OUTPUT_DIR = BASE_DIR / "outputs"
UPLOAD_DIR.mkdir(exist_ok=True)
OUTPUT_DIR.mkdir(exist_ok=True)

# Ollama
OLLAMA_BASE_URL = "http://localhost:11434"
OLLAMA_VISION_MODEL = "minicpm-v"

# Stable Diffusion
SD_MODEL_ID = "stabilityai/stable-diffusion-xl-base-1.0"
DEVICE = "cuda"

# SDXL recommended parameters
SDXL_DEFAULT_STEPS = 40
SDXL_GUIDANCE_SCALE = 7.5

# Upload limits
MAX_UPLOAD_IMAGES = 6
MAX_FILE_SIZE_MB = 10

# Aspect ratio -> (width, height) for SDXL (1024 base)
ASPECT_RATIOS = {
    "3:4": (768, 1024),
    "4:3": (1024, 768),
    "1:1": (1024, 1024),
    "16:9": (576, 1024),
    "9:16": (1024, 576),
}

# Resolution multiplier for upscaling output
RESOLUTION_MAP = {
    "1K": 1.0,
    "2K": 2.0,
    "4K": 4.0,
}

# Platform-specific prompt adjustments
PLATFORM_PROMPTS = {
    "smart_match": "",
    "pinduoduo": "bright colors, promotional style, eye-catching, pinduoduo e-commerce",
    "taobao": "clean background, professional product photography, taobao style",
    "douyin": "trendy, modern, dynamic composition, douyin marketing",
    "jd": "premium feel, high-end, clean white background, jd.com style",
}

# Image type prompt prefixes
IMAGE_TYPE_PROMPTS = {
    "main": "professional product photography, centered composition, clean background, high quality",
    "detail": "close-up product detail shot, showing texture and quality, macro photography, sharp focus",
    "ad": "marketing advertisement banner, promotional design, eye-catching layout, vibrant colors",
}
