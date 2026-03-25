"""
碳污表征 API
/api/carbon/* - CO2/NOx/PM 排放分析与协同评估
"""
from fastapi import APIRouter, Query
from app.services.carbon_service import (
    get_carbon_overview,
    get_carbon_analysis,
    get_pollution_analysis,
    get_synergy_analysis,
)

router = APIRouter(prefix="/api/carbon", tags=["碳污表征"])


# ============ 碳污总览 ============

@router.get("/overview")
async def carbon_overview(
    region: str = Query("长三角", description="区域"),
):
    """碳污总览：KPI + 趋势 + 区域协同矩阵 + 贡献分解"""
    return get_carbon_overview(region=region)


# ============ 碳排放分析 ============

@router.get("/analysis")
async def carbon_analysis(
    dimension: str = Query("emission_standard", description="维度: emission_standard/fuel_type/business_type"),
    region: str = Query("长三角", description="区域"),
):
    """碳排放趋势 + 排放强度热力图 + 因子对比"""
    return get_carbon_analysis(dimension=dimension, region=region)


# ============ 污染物排放分析 ============

@router.get("/pollution")
async def pollution_analysis(
    dimension: str = Query("emission_standard", description="维度"),
    region: str = Query("长三角", description="区域"),
):
    """NOx + PM 趋势 + 结构环形图 + 超标企业表"""
    return get_pollution_analysis(dimension=dimension, region=region)


# ============ 协同分析 ============

@router.get("/synergy")
async def synergy_analysis(
    region: str = Query("长三角", description="区域"),
):
    """碳污关联散点 + 减排情景模拟配置 + 协同路径桑基图"""
    return get_synergy_analysis(region=region)
