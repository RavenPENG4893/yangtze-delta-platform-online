"""
线索推送 API
/api/clue/* - 线索管理、预警规则、执法统计
"""
from fastapi import APIRouter, Query
from typing import Optional
from app.services.clue_service import (
    get_clue_overview,
    get_clue_list,
    get_clue_detail,
    get_clue_rules,
    get_enforcement_stats,
)

router = APIRouter(prefix="/api/clue", tags=["线索推送"])


# ============ 线索总览 ============

@router.get("/overview")
async def clue_overview():
    """线索总览：KPI + 趋势 + 类型分布 + 区域热力"""
    return get_clue_overview()


# ============ 线索列表 ============

@router.get("/list")
async def clue_list(
    clue_type: Optional[str] = Query(None, description="线索类型ID"),
    severity: Optional[str] = Query(None, description="严重等级: high/medium/low"),
    status: Optional[str] = Query(None, description="状态ID"),
    region: Optional[str] = Query(None, description="区域"),
    page: int = Query(1, ge=1, description="页码"),
    page_size: int = Query(20, ge=5, le=50, description="每页条数"),
):
    """线索列表（分页 + 筛选）"""
    return get_clue_list(
        clue_type=clue_type,
        severity=severity,
        status=status,
        region=region,
        page=page,
        page_size=page_size,
    )


# ============ 线索详情 ============

@router.get("/detail/{clue_id}")
async def clue_detail(clue_id: str):
    """单条线索完整详情（车辆信息 + 异常证据 + 处置时间轴）"""
    return get_clue_detail(clue_id)


# ============ 预警规则 ============

@router.get("/rules")
async def clue_rules():
    """预警规则列表"""
    return get_clue_rules()


# ============ 执法效果统计 ============

@router.get("/enforcement")
async def enforcement_stats():
    """执法效果统计：KPI + 月度趋势 + 人员绩效 + 类型查实率"""
    return get_enforcement_stats()
