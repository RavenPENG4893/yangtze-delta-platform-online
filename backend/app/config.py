"""
应用配置
开发环境使用 SQLite，生产环境切换 PostgreSQL 只需改 DATABASE_URL
"""
import os
from dotenv import load_dotenv

load_dotenv()

# 开发: sqlite  |  生产: postgresql+asyncpg://user:pass@host/dbname
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite+aiosqlite:///./dev.db")

# 是否为开发模式
DEBUG = os.getenv("DEBUG", "true").lower() == "true"

# API 前缀
API_PREFIX = "/api"

# CORS 允许的前端地址
CORS_ORIGINS = [
    "http://localhost:5173",   # Vite dev server
    "http://localhost:3000",
    "http://127.0.0.1:5173",
]

# 硅基流动 API 配置
SILICONFLOW_API_KEY = os.environ.get("SILICONFLOW_API_KEY", "")
SILICONFLOW_BASE_URL = os.getenv("SILICONFLOW_BASE_URL", "https://api.siliconflow.cn/v1")
SILICONFLOW_MODEL = os.getenv("SILICONFLOW_MODEL", "deepseek-ai/DeepSeek-V3")
