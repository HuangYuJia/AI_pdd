from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from models.schemas import ProductAnalysis, WorkflowSettings
from services.sd_service import sd_service
from services.prompt_builder import build_prompt_async
from services.image_service import upscale_image
from config import ASPECT_RATIOS, RESOLUTION_MAP, SDXL_DEFAULT_STEPS, SDXL_GUIDANCE_SCALE
from routers.upload import get_upload_path
from PIL import Image
from pathlib import Path
import json
import asyncio
import random

router = APIRouter(prefix="/api", tags=["workflow"])


class WorkflowRequest(BaseModel):
    image_ids: list[str]
    settings: WorkflowSettings = WorkflowSettings()
    analysis: ProductAnalysis


def sse_data(event: str, data: dict) -> str:
    return f"event: {event}\ndata: {json.dumps(data, ensure_ascii=False)}\n\n"


async def run_workflow(image_ids: list[str], settings: WorkflowSettings, analysis: ProductAnalysis):
    prompt, negative = await build_prompt_async(
        analysis=analysis,
        image_type=settings.image_type,
        platform=settings.platform,
        requirements=settings.requirements,
        language=settings.language,
        resolution=settings.resolution,
    )

    width, height = ASPECT_RATIOS.get(settings.aspect_ratio, (1024, 1024))
    scale = RESOLUTION_MAP.get(settings.resolution, 1.0)
    num_inference_steps = SDXL_DEFAULT_STEPS
    guidance_scale = SDXL_GUIDANCE_SCALE

    # Get the first product image for img2img
    init_image_path = None
    if image_ids:
        for fid in image_ids:
            p = get_upload_path(fid)
            if p and p.exists():
                init_image_path = p
                break

    results = []
    for i in range(settings.count):
        seed = random.randint(0, 2**32 - 1)

        import concurrent.futures
        loop = asyncio.get_event_loop()

        async def do_generate():
            with concurrent.futures.ThreadPoolExecutor() as pool:
                if init_image_path:
                    return await loop.run_in_executor(pool, lambda: sd_service.generate_img2img(
                        init_image_path=init_image_path,
                        prompt=prompt,
                        negative_prompt=negative,
                        strength=settings.strength,
                        num_inference_steps=num_inference_steps,
                        guidance_scale=guidance_scale,
                        seed=seed,
                    ))
                else:
                    return await loop.run_in_executor(pool, lambda: sd_service.generate(
                        prompt=prompt,
                        negative_prompt=negative,
                        width=width,
                        height=height,
                        num_inference_steps=num_inference_steps,
                        guidance_scale=guidance_scale,
                        seed=seed,
                    ))

        gen_task = asyncio.create_task(do_generate())

        while not gen_task.done():
            progress = sd_service.get_progress()
            step = min(progress["current_step"], progress["total_steps"])
            percent = min(progress["percent"], 100)
            overall = min(int(((i + percent / 100) / settings.count) * 100), 100)
            yield sse_data("progress", {
                "current": i + 1,
                "total": settings.count,
                "step": step,
                "total_steps": progress["total_steps"],
                "percent": overall
            })
            await asyncio.sleep(0.3)

        output_path = await gen_task

        if scale > 1.0:
            img = Image.open(output_path)
            img = upscale_image(img, scale)
            img.save(output_path)

        results.append({
            "image_id": output_path.stem,
            "path": f"/api/images/{output_path.name}",
            "seed": seed,
        })

    sd_service.unload()
    yield sse_data("complete", {"images": results, "prompt": prompt})


@router.post("/workflow/start")
async def start_workflow(req: WorkflowRequest):
    return StreamingResponse(
        run_workflow(req.image_ids, req.settings, req.analysis),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
