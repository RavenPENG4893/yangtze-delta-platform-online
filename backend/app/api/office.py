"""智能办公 API"""
from fastapi import APIRouter, Query
from typing import Optional
from app.services.office_service import (
    get_workbench, get_task_list, get_data_management, get_notifications, get_system_logs,
)
router = APIRouter(prefix="/api/office", tags=["智能办公"])

@router.get("/workbench")
async def workbench(user: str = Query("张伟")):
    return get_workbench(user)

@router.get("/tasks")
async def tasks(status: Optional[str] = None):
    return get_task_list(status)

@router.get("/data")
async def data_management():
    return get_data_management()

@router.get("/notifications")
async def notifications():
    return get_notifications()

@router.get("/logs")
async def system_logs(page: int = Query(1, ge=1), page_size: int = Query(20)):
    return get_system_logs(page, page_size)
