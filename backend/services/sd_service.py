import os
os.environ["HF_ENDPOINT"] = "https://hf-api.gitee.com"

import torch
from diffusers import StableDiffusionXLImg2ImgPipeline, StableDiffusionXLPipeline
from PIL import Image
from pathlib import Path
import uuid
import gc
from config import SD_MODEL_ID, DEVICE, OUTPUT_DIR


class SDService:
    def __init__(self):
        self.pipe = None
        self.img2img_pipe = None
        self.loaded = False
        self.img2img_loaded = False
        self.current_step = 0
        self.total_steps = 0
        self.is_generating = False

    def load(self):
        if self.loaded:
            return
        self.pipe = StableDiffusionXLPipeline.from_pretrained(
            SD_MODEL_ID,
            torch_dtype=torch.float16,
            variant="fp16",
            safety_checker=None,
        )
        self.pipe.enable_model_cpu_offload()
        self.pipe.enable_attention_slicing()
        self.loaded = True

    def load_img2img(self):
        if self.img2img_loaded:
            return
        self.img2img_pipe = StableDiffusionXLImg2ImgPipeline.from_pretrained(
            SD_MODEL_ID,
            torch_dtype=torch.float16,
            variant="fp16",
            safety_checker=None,
        )
        self.img2img_pipe.enable_model_cpu_offload()
        self.img2img_pipe.enable_attention_slicing()
        self.img2img_loaded = True

    def unload(self):
        if self.pipe is not None:
            del self.pipe
            self.pipe = None
        self.loaded = False
        if self.img2img_pipe is not None:
            del self.img2img_pipe
            self.img2img_pipe = None
        self.img2img_loaded = False
        gc.collect()
        if torch.cuda.is_available():
            torch.cuda.empty_cache()

    def get_progress(self):
        return {
            "current_step": self.current_step,
            "total_steps": self.total_steps,
            "percent": int((self.current_step / self.total_steps * 100)) if self.total_steps > 0 else 0,
            "is_generating": self.is_generating
        }

    def generate(
        self,
        prompt: str,
        negative_prompt: str = "",
        width: int = 1024,
        height: int = 1024,
        num_inference_steps: int = 40,
        guidance_scale: float = 7.5,
        seed: int | None = None,
    ) -> Path:
        self.load()
        self.total_steps = num_inference_steps
        self.current_step = 0
        self.is_generating = True

        generator = None
        if seed is not None:
            generator = torch.Generator(device=DEVICE).manual_seed(seed)
        else:
            generator = torch.Generator(device=DEVICE).manual_seed(torch.randint(0, 2**32, (1,)).item())

        def step_callback(pipe, step, timestep, callback_kwargs):
            self.current_step = step + 1
            return callback_kwargs

        result = self.pipe(
            prompt=prompt,
            negative_prompt=negative_prompt,
            width=width,
            height=height,
            num_inference_steps=num_inference_steps,
            guidance_scale=guidance_scale,
            generator=generator,
            callback_on_step_end=step_callback,
        )

        image = result.images[0]
        filename = f"{uuid.uuid4().hex[:12]}.png"
        output_path = OUTPUT_DIR / filename
        image.save(output_path)

        self.is_generating = False
        self.current_step = 0
        self.total_steps = 0
        return output_path

    def generate_img2img(
        self,
        init_image_path: Path,
        prompt: str,
        negative_prompt: str = "",
        strength: float = 0.65,
        num_inference_steps: int = 40,
        guidance_scale: float = 7.5,
        seed: int | None = None,
    ) -> Path:
        self.load_img2img()
        self.total_steps = num_inference_steps
        self.current_step = 0
        self.is_generating = True

        generator = None
        if seed is not None:
            generator = torch.Generator(device=DEVICE).manual_seed(seed)
        else:
            generator = torch.Generator(device=DEVICE).manual_seed(torch.randint(0, 2**32, (1,)).item())

        def step_callback(pipe, step, timestep, callback_kwargs):
            self.current_step = step + 1
            return callback_kwargs

        # Load and resize init image for SDXL
        init_image = Image.open(init_image_path).convert("RGB")
        max_size = 1024
        ratio = min(max_size / init_image.width, max_size / init_image.height)
        if ratio < 1:
            new_w = int(init_image.width * ratio)
            new_h = int(init_image.height * ratio)
            init_image = init_image.resize((new_w, new_h), Image.LANCZOS)

        result = self.img2img_pipe(
            prompt=prompt,
            negative_prompt=negative_prompt,
            image=init_image,
            strength=strength,
            num_inference_steps=num_inference_steps,
            guidance_scale=guidance_scale,
            generator=generator,
            callback_on_step_end=step_callback,
        )

        image = result.images[0]
        filename = f"{uuid.uuid4().hex[:12]}.png"
        output_path = OUTPUT_DIR / filename
        image.save(output_path)

        self.is_generating = False
        self.current_step = 0
        self.total_steps = 0
        return output_path


sd_service = SDService()
