from fastapi import APIRouter
from pydantic import BaseModel
from services.ollama_service import analyze_product, unload_model, check_ollama, get_default_analysis
from routers.upload import get_upload_path

router = APIRouter(prefix="/api", tags=["analyze"])


class AnalyzeRequest(BaseModel):
    image_ids: list[str]
    requirements: str = ""


@router.post("/analyze")
async def analyze(req: AnalyzeRequest):
    paths = []
    for fid in req.image_ids:
        p = get_upload_path(fid)
        if p and p.exists():
            paths.append(p)

    if not paths:
        return {"error": "No valid images found"}

    # Check if Ollama is available
    ollama_ok = await check_ollama()
    if not ollama_ok:
        # Return default analysis when Ollama is unavailable
        analysis = get_default_analysis(req.requirements)
        return {
            "analysis": analysis.model_dump(),
            "warning": "Ollama 服务不可用，使用默认分析结果。请检查 Ollama 是否正在运行。"
        }

    try:
        analysis = await analyze_product(paths, req.requirements)
        await unload_model()
        return {"analysis": analysis.model_dump()}
    except Exception as e:
        # Fallback to default analysis on error
        analysis = get_default_analysis(req.requirements)
        return {
            "analysis": analysis.model_dump(),
            "warning": f"Ollama 分析失败：{str(e)}，使用默认分析结果。"
        }


@router.get("/ollama/status")
async def ollama_status():
    ok = await check_ollama()
    return {"available": ok}
