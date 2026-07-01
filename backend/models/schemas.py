from pydantic import BaseModel
from typing import Optional


class ProductAnalysis(BaseModel):
    product_name: str = ""
    category: str = ""
    colors: list[str] = []
    materials: list[str] = []
    style: str = ""
    selling_points: list[str] = []
    suggested_background: str = ""
    suggested_mood: str = ""
    sd_prompt: str = ""
    sd_negative_prompt: str = ""


class GenerateRequest(BaseModel):
    image_ids: list[str]
    image_type: str = "main"  # main, detail, ad
    platform: str = "smart_match"
    requirements: str = ""
    language: str = "no-text"
    aspect_ratio: str = "3:4"
    resolution: str = "4K"
    count: int = 1
    analysis: Optional[ProductAnalysis] = None


class WorkflowSettings(BaseModel):
    image_type: str = "main"
    platform: str = "smart_match"
    requirements: str = ""
    language: str = "no-text"
    model: str = "sdxl"
    aspect_ratio: str = "3:4"
    resolution: str = "4K"
    count: int = 1
    strength: float = 0.65
