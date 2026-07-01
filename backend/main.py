import os
os.environ["HF_ENDPOINT"] = "https://hf-api.gitee.com"

# Force huggingface_hub to use mirror before any other imports
from huggingface_hub import constants as hf_constants
hf_constants.ENDPOINT = "https://hf-api.gitee.com"

import logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(name)s] %(message)s")

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path
from config import UPLOAD_DIR, OUTPUT_DIR

app = FastAPI(title="E-commerce Image AI Generator")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve generated images
OUTPUT_DIR.mkdir(exist_ok=True)
app.mount("/api/images", StaticFiles(directory=str(OUTPUT_DIR)), name="images")

# Import routers
from routers import upload, analyze, generate, workflow

app.include_router(upload.router)
app.include_router(analyze.router)
app.include_router(generate.router)
app.include_router(workflow.router)


@app.get("/")
async def root():
    return {"status": "ok", "message": "E-commerce Image AI Generator API"}
