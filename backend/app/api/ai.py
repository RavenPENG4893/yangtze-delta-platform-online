"""AI问答API"""
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Optional
from app.services.ai_service import chat_stream, SCENE_PROMPTS

router = APIRouter(prefix="/api/ai", tags=["AI问答"])


class ChatRequest(BaseModel):
    message: str
    scene_id: str = ""  # 空字符串表示通用对话
    context_data: Optional[dict] = None  # 当前页面的数据上下文


@router.get("/scenes")
async def list_scenes():
    """列出所有可用的AI场景"""
    return {
        "scenes": [
            {"id": k, "name": v["name"]}
            for k, v in SCENE_PROMPTS.items()
        ]
    }


@router.post("/chat")
async def chat(req: ChatRequest):
    """流式AI对话"""
    async def generate():
        async for chunk in chat_stream(req.scene_id, req.message, req.context_data):
            yield f"data: {chunk}\n\n"
        yield "data: [DONE]\n\n"

    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )
