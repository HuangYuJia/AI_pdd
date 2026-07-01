from PIL import Image
from pathlib import Path
import base64
import io
import uuid


def save_upload(file_bytes: bytes, filename: str, upload_dir: Path) -> tuple[str, Path]:
    ext = Path(filename).suffix or ".jpg"
    file_id = f"{uuid.uuid4().hex[:12]}{ext}"
    file_path = upload_dir / file_id
    file_path.write_bytes(file_bytes)
    return file_id, file_path


def image_to_base64(image_path: Path) -> str:
    with open(image_path, "rb") as f:
        return base64.b64encode(f.read()).decode("utf-8")


def base64_to_image(b64_str: str) -> Image.Image:
    return Image.open(io.BytesIO(base64.b64decode(b64_str)))


def resize_for_sd(image: Image.Image, width: int, height: int) -> Image.Image:
    ratio = max(width / image.width, height / image.height)
    new_size = (int(image.width * ratio), int(image.height * ratio))
    image = image.resize(new_size, Image.LANCZOS)
    left = (new_size[0] - width) // 2
    top = (new_size[1] - height) // 2
    return image.crop((left, top, left + width, top + height))


def upscale_image(image: Image.Image, scale: float) -> Image.Image:
    new_w = int(image.width * scale)
    new_h = int(image.height * scale)
    return image.resize((new_w, new_h), Image.LANCZOS)
