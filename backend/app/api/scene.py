"""
智慧场景 API
/api/scene/* - SCR/DPF/NOx 分析
"""
from fastapi import APIRouter, Query
from app.services.scene_service import (
    get_nox_boxplot,
    get_nox_trend,
    get_nox_heatmap,
    get_dpf_density,
    get_nox_distribution_table,
    get_urea_consumption,
    get_dpf_problem_table,
)

router = APIRouter(prefix="/api/scene", tags=["智慧场景"])


# ============ SCR 异常分析 ============

@router.get("/scr/nox-factor/boxplot")
async def nox_factor_boxplot(
    axis_type: str = Query("vehicle", description="X轴: vehicle/engine"),
):
    """NOx排放因子箱线图"""
    return get_nox_boxplot(axis_type=axis_type, metric="emission_factor")


@router.get("/scr/nox-factor/trend")
async def nox_factor_trend(
    axis_type: str = Query("vehicle", description="品牌类型: vehicle/engine"),
):
    """NOx排放因子 - 型式认证年份趋势"""
    return get_nox_trend(axis_type=axis_type, metric="emission_factor")


@router.get("/scr/nox-conversion/boxplot")
async def nox_conversion_boxplot(
    axis_type: str = Query("vehicle"),
):
    """NOx转化率箱线图"""
    return get_nox_boxplot(axis_type=axis_type, metric="conversion_rate")


@router.get("/scr/nox-conversion/trend")
async def nox_conversion_trend(
    axis_type: str = Query("vehicle"),
):
    """NOx转化率趋势"""
    return get_nox_trend(axis_type=axis_type, metric="conversion_rate")


@router.get("/scr/nox-map")
async def nox_map(
    sub_tab: str = Query("车辆品牌", description="子页签"),
):
    """NOx MAP热力图"""
    return get_nox_heatmap(sub_tab=sub_tab)


@router.get("/scr/nox-distribution")
async def nox_distribution(
    sub_tab: str = Query("车辆品牌"),
    mode: str = Query("feature", description="feature/problem"),
):
    """NOx分布 - 特征(箱线图) / 问题(表格)"""
    if mode == "problem":
        return get_nox_distribution_table(sub_tab=sub_tab)
    return get_nox_boxplot(axis_type="vehicle" if sub_tab == "车辆品牌" else "engine", metric="emission_factor")


@router.get("/scr/urea-consumption")
async def urea_consumption(
    sub_tab: str = Query("车辆品牌"),
    mode: str = Query("feature"),
):
    """尿素消耗特征"""
    return get_urea_consumption(sub_tab=sub_tab)


# ============ DPF 异常分析 ============

@router.get("/dpf/feature")
async def dpf_feature(
    sub_tab: str = Query("车辆品牌"),
):
    """DPF特征 - 核密度分布图"""
    return get_dpf_density(sub_tab=sub_tab)


@router.get("/dpf/problem")
async def dpf_problem():
    """DPF问题 - 企业统计表"""
    return get_dpf_problem_table()
