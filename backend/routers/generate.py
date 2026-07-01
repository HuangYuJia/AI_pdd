from fastapi import APIRouter
from fastapi.responses import FileResponse
from models.schemas import GenerateRequest, ProductAnalysis
from services.sd_service import sd_service
from services.prompt_builder import build_prompt
from services.image_service import upscale_image
from config import ASPECT_RATIOS, RESOLUTION_MAP
from PIL import Image
from pathlib import Path
import random

router = APIRouter(prefix="/api", tags=["generate"])


@router.post("/generate")
async def generate_images(req: GenerateRequest):
    analysis = req.analysis or ProductAnalysis()

    # Build prompt
    prompt, negative = build_prompt(
        analysis=analysis,
        image_type=req.image_type,
        platform=req.platform,
        requirements=req.requirements,
        language=req.language,
    )

    # Get dimensions
    width, height = ASPECT_RATIOS.get(req.aspect_ratio, (512, 512))

    # Generate images
    results = []
    for i in range(req.count):
        seed = random.randint(0, 2**32 - 1)
        output_path = sd_service.generate(
            prompt=prompt,
            negative_prompt=negative,
            width=width,
            height=height,
            seed=seed,
        )

        # Upscale if needed
        scale = RESOLUTION_MAP.get(req.resolution, 1.0)
        if scale > 1.0:
            img = Image.open(output_path)
            img = upscale_image(img, scale)
            img.save(output_path)

        results.append({
            "image_id": output_path.stem,
            "path": str(output_path),
            "seed": seed,
        })

    # Unload SD to free VRAM
    sd_service.unload()

    return {"images": results, "prompt": prompt, "negative_prompt": negative}


@router.get("/images/{image_id}")
async def get_image(image_id: str):
    from config import OUTPUT_DIR
    path = OUTPUT_DIR / f"{image_id}.png"
    if path.exists():
        return FileResponse(path)
    return {"error": "Image not found"}
