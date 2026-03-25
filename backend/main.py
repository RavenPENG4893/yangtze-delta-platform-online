"""
长三角重型柴油车智慧监管与绿色转型决策平台 - 后端API服务
启动: uvicorn main:app --reload --port 8000
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import CORS_ORIGINS, DEBUG
from app.api.fleet import router as fleet_router
from app.api.scene import router as scene_router
from app.api.carbon import router as carbon_router
from app.api.clue import router as clue_router
from app.api.environment import router as env_router
from app.api.office import router as office_router
from app.api.ai import router as ai_router

app = FastAPI(
    title="长三角重型柴油车智慧监管平台 API",
    description="数字交通、智慧场景、碳污表征等模块的数据接口",
    version="1.0.0",
    docs_url="/docs" if DEBUG else None,
    redoc_url="/redoc" if DEBUG else None,
)

# CORS 配置 - 允许前端跨域访问
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 注册路由
app.include_router(fleet_router)
app.include_router(scene_router)
app.include_router(carbon_router)
app.include_router(clue_router)
app.include_router(env_router)
app.include_router(office_router)
app.include_router(ai_router)


@app.get("/")
async def root():
    return {
        "name": "长三角重型柴油车智慧监管与绿色转型决策平台",
        "version": "1.0.0",
        "docs": "/docs",
    }


@app.get("/api/health")
async def health():
    return {"status": "ok"}
