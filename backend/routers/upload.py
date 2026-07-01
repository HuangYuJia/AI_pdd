from fastapi import APIRouter, UploadFile, File
from pathlib import Path
from config import UPLOAD_DIR, MAX_UPLOAD_IMAGES, MAX_FILE_SIZE_MB
from services.image_service import save_upload

router = APIRouter(prefix="/api", tags=["upload"])

# In-memory store of uploaded files
_uploads: dict[str, Path] = {}


@router.post("/upload")
async def upload_images(files: list[UploadFile] = File(...)):
    if len(files) > MAX_UPLOAD_IMAGES:
        return {"error": f"Maximum {MAX_UPLOAD_IMAGES} images allowed"}

    results = []
    for f in files:
        content = await f.read()
        if len(content) > MAX_FILE_SIZE_MB * 1024 * 1024:
            results.append({"filename": f.filename, "error": "File too large"})
            continue
        file_id, path = save_upload(content, f.filename or "image.jpg", UPLOAD_DIR)
        _uploads[file_id] = path
        results.append({"file_id": file_id, "filename": f.filename, "path": str(path)})

    return {"files": results, "total": len(_uploads)}


@router.delete("/upload/{file_id}")
async def delete_upload(file_id: str):
    path = _uploads.pop(file_id, None)
    if path and path.exists():
        path.unlink()
    return {"ok": True}


@router.get("/uploads")
async def list_uploads():
    return {"files": [{"file_id": k, "path": str(v)} for k, v in _uploads.items()]}


def get_upload_path(file_id: str) -> Path | None:
    return _uploads.get(file_id)
