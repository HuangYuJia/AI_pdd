from models.schemas import ProductAnalysis
from config import PLATFORM_PROMPTS, IMAGE_TYPE_PROMPTS
from deep_translator import GoogleTranslator


def contains_chinese(text: str) -> bool:
    """Check if text contains Chinese characters."""
    return any('一' <= char <= '鿿' for char in text)


def translate_to_english(text: str) -> str:
    """Translate Chinese text to English using Google Translate."""
    if not text or not contains_chinese(text):
        return text
    try:
        translator = GoogleTranslator(source='zh-CN', target='en')
        result = translator.translate(text)
        return result if result else text
    except Exception:
        return text


def strip_chinese(text: str) -> str:
    """Remove any remaining Chinese characters as last resort."""
    import re
    return re.sub(r'[一-鿿]+', '', text).strip(', ')


def build_prompt(
    analysis: ProductAnalysis,
    image_type: str = "main",
    platform: str = "smart_match",
    requirements: str = "",
    language: str = "no-text",
    resolution: str = "1K",
) -> tuple[str, str]:
    parts = []

    # User requirements first (most important)
    if requirements:
        # Replace [主体名称] with actual product name
        req = requirements
        if analysis.product_name and "[主体名称]" in req:
            req = req.replace("[主体名称]", analysis.product_name)
        # Translate Chinese to English
        req = translate_to_english(req)
        parts.append(req)
    else:
        # Fallback to analysis prompt
        if analysis.sd_prompt:
            # Ensure sd_prompt is in English
            parts.append(translate_to_english(analysis.sd_prompt))
        else:
            parts.append(f"product: {translate_to_english(analysis.product_name)}")
            if analysis.colors:
                parts.append(f"colors: {', '.join(translate_to_english(c) for c in analysis.colors)}")
            if analysis.style:
                parts.append(f"style: {translate_to_english(analysis.style)}")
            if analysis.suggested_background:
                parts.append(f"background: {translate_to_english(analysis.suggested_background)}")

    # Image type base prompt (secondary)
    parts.append(IMAGE_TYPE_PROMPTS.get(image_type, IMAGE_TYPE_PROMPTS["main"]))

    # Resolution quality
    res = resolution.upper() if resolution else "1K"
    parts.append(f"{res}, high quality, detailed")

    # Platform-specific style
    if platform != "smart_match":
        parts.append(PLATFORM_PROMPTS.get(platform, ""))

    # Language
    if language != "no-text":
        parts.append(f"text in {language}")

    prompt = ", ".join(p for p in parts if p)

    # Negative prompt
    negative = translate_to_english(analysis.sd_negative_prompt or "")
    negative += ", low quality, blurry, distorted, deformed, watermark, text, logo"
    negative = negative.strip(", ")

    # Final safety: ensure no Chinese characters remain in prompts
    if contains_chinese(prompt):
        prompt = translate_to_english(prompt)
    if contains_chinese(prompt):
        prompt = strip_chinese(prompt)
    if contains_chinese(negative):
        negative = translate_to_english(negative)
    if contains_chinese(negative):
        negative = strip_chinese(negative)

    return prompt, negative


# Keep async version for backward compatibility
async def build_prompt_async(
    analysis: ProductAnalysis,
    image_type: str = "main",
    platform: str = "smart_match",
    requirements: str = "",
    language: str = "no-text",
    resolution: str = "1K",
) -> tuple[str, str]:
    return build_prompt(analysis, image_type, platform, requirements, language, resolution)
