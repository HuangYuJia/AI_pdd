import httpx
import json
import logging
from config import OLLAMA_BASE_URL, OLLAMA_VISION_MODEL
from services.image_service import image_to_base64
from models.schemas import ProductAnalysis
from pathlib import Path

logger = logging.getLogger(__name__)

TRANSLATE_MODEL = "qwen3.5:9b"


ANALYSIS_PROMPT = """你是一个电商商品图片分析师。仔细观察这张商品图片，根据图片中的实际内容返回一个JSON对象。

严格规则：
- product_name、category、colors、materials、style、selling_points、suggested_background、suggested_mood 这些字段必须用中文填写，且必须基于图片中的实际商品
- sd_prompt 和 sd_negative_prompt 必须用英文填写（用于 Stable Diffusion 图像生成）
- sd_prompt 必须同时满足以下两点：
  1. 描述图片中商品的实际外观（材质、颜色、形态、细节）
  2. 融入用户的详细需求（场景、风格、构图、氛围等）
- 不要写泛泛的模板文字，要写针对这个商品+用户需求的具体描述
- sd_negative_prompt 写避免低质量画面的通用负面提示词
{requirements_section}
{{
  "product_name": "中文商品名称",
  "category": "中文商品类别",
  "colors": ["中文颜色名称"],
  "materials": ["中文材质名称"],
  "style": "中文风格描述",
  "selling_points": ["中文卖点描述"],
  "suggested_background": "中文背景建议",
  "suggested_mood": "中文氛围描述",
  "sd_prompt": "英文提示词，必须包含：商品外观描述+用户需求中的场景/风格/氛围+摄影参数（灯光、构图、背景、画质）",
  "sd_negative_prompt": "low quality, blurry, distorted, deformed, watermark, text, logo"
}}

只返回JSON对象，不要返回其他任何文字。"""


async def check_ollama() -> bool:
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(f"{OLLAMA_BASE_URL}/")
            return resp.status_code == 200
    except Exception:
        return False


async def analyze_product(image_paths: list[Path], requirements: str = "") -> ProductAnalysis:
    images_b64 = [image_to_base64(p) for p in image_paths]

    # Build requirements section for the prompt
    req_text = requirements.strip()
    if req_text:
        requirements_section = f"\n【用户详细需求 - 必须融入 sd_prompt 中】\n用户要求：{req_text}\n以上需求必须体现在 sd_prompt 中，包括场景、风格、氛围、构图等要素。\n"
    else:
        requirements_section = ""

    prompt = ANALYSIS_PROMPT.format(requirements_section=requirements_section)

    async with httpx.AsyncClient(timeout=180.0) as client:
        resp = await client.post(
            f"{OLLAMA_BASE_URL}/api/generate",
            json={
                "model": OLLAMA_VISION_MODEL,
                "prompt": prompt,
                "images": images_b64,
                "stream": False,
                "format": "json",
            },
        )
        resp.raise_for_status()
        data = resp.json()

        if "error" in data:
            raise Exception(data["error"])

        result = json.loads(data.get("response", "{}"))
        logger.info(f"Ollama raw response keys: {list(result.keys())}")
        logger.info(f"Ollama sd_prompt: {result.get('sd_prompt', 'MISSING')}")

        # Normalize list fields: Ollama may return strings instead of lists
        for field in ("colors", "materials", "selling_points"):
            val = result.get(field)
            if isinstance(val, str):
                result[field] = [s.strip() for s in val.replace("，", ",").replace("、", ",").split(",") if s.strip()]
            elif not isinstance(val, list):
                result[field] = []

        # Ensure critical fields are present
        if not result.get("sd_prompt"):
            result["sd_prompt"] = f"professional product photography, {result.get('product_name', 'product')}, {result.get('style', 'modern')}, {', '.join(result.get('colors', []))}, high quality, studio lighting"

        if not result.get("sd_negative_prompt"):
            result["sd_negative_prompt"] = "low quality, blurry, distorted, deformed, watermark, text, logo, ugly, oversaturated"

        # Force translate sd_prompt and sd_negative_prompt to English
        if "sd_prompt" in result:
            result["sd_prompt"] = await ensure_english_prompt(result["sd_prompt"])
        if "sd_negative_prompt" in result:
            result["sd_negative_prompt"] = await ensure_english_prompt(result["sd_negative_prompt"])

        return ProductAnalysis(**result)


async def unload_model():
    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            await client.post(
                f"{OLLAMA_BASE_URL}/api/generate",
                json={"model": OLLAMA_VISION_MODEL, "keep_alive": 0},
            )
    except Exception:
        pass


def get_default_analysis(requirements: str = "") -> ProductAnalysis:
    """Fallback analysis when Ollama is unavailable."""
    # Translate requirements to English if needed
    req_en = requirements
    if requirements and contains_chinese(requirements):
        try:
            from deep_translator import GoogleTranslator
            translator = GoogleTranslator(source='zh-CN', target='en')
            req_en = translator.translate(requirements) or requirements
        except Exception:
            req_en = requirements
    return ProductAnalysis(
        product_name="商品",
        category="通用",
        colors=["多色"],
        materials=["优质材料"],
        style="现代简约",
        selling_points=["高品质", "精美设计"],
        suggested_background="干净白色背景",
        suggested_mood="专业、高端",
        sd_prompt=f"professional product photography, centered composition, clean white background, high quality, studio lighting{', ' + req_en if req_en else ''}",
        sd_negative_prompt="low quality, blurry, distorted, deformed, watermark, text, logo",
    )


def contains_chinese(text: str) -> bool:
    """Check if text contains Chinese characters."""
    return any('一' <= char <= '鿿' for char in text)


async def ensure_english_prompt(text: str) -> str:
    """Ensure prompt text is in English, translate if needed."""
    if not text or not contains_chinese(text):
        return text

    # Try Ollama translation first
    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            resp = await client.post(
                f"{OLLAMA_BASE_URL}/api/generate",
                json={
                    "model": TRANSLATE_MODEL,
                    "prompt": f"Translate this Chinese text to English for Stable Diffusion image generation. Output ONLY the English translation, no explanations:\n\n{text}",
                    "stream": False,
                },
            )
            resp.raise_for_status()
            data = resp.json()
            result = data.get("response", "").strip()
            if result and not contains_chinese(result):
                return result
    except Exception:
        pass

    # Fallback to Google Translate
    try:
        from deep_translator import GoogleTranslator
        translator = GoogleTranslator(source='zh-CN', target='en')
        result = translator.translate(text)
        if result:
            return result
    except Exception:
        pass

    return text


async def translate_to_english(text: str) -> str:
    """Translate Chinese text to English using Ollama text model."""
    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            resp = await client.post(
                f"{OLLAMA_BASE_URL}/api/generate",
                json={
                    "model": TRANSLATE_MODEL,
                    "prompt": f"Translate the following Chinese text to English for Stable Diffusion image generation. Output ONLY the English translation, no explanations:\n\n{text}",
                    "stream": False,
                },
            )
            resp.raise_for_status()
            data = resp.json()
            result = data.get("response", "").strip()
            return result if result else text
    except Exception:
        return text
