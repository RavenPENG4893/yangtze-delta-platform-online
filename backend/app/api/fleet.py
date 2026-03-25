"""
数字交通 API
/api/fleet/* - 车队结构与活动水平
/api/enterprise/* - 企业排名
"""
from fastapi import APIRouter, Query
from typing import Optional
from app.services.fleet_service import (
    get_fleet_structure,
    get_activity_data,
    get_enterprise_ranking,
)

router = APIRouter(prefix="/api", tags=["数字交通"])


# ============ 车队结构 ============

DIMENSION_MAP = {
    "排放标准": "emission_standard",
    "车辆业态": "business_type",
    "车龄分布": "age_group",
    "车辆吨位": "weight_class",
    "车辆品牌": "brand",
}

FUEL_MAP = {
    "all-fleet": "all",
    "diesel-fleet": "diesel",
    "gasoline-fleet": "gasoline",
    "ne-fleet": "new_energy",
    "other-fleet": "other",
    "all-activity": "all",
    "diesel-activity": "diesel",
    "gasoline-activity": "gasoline",
    "ne-activity": "new_energy",
    "other-activity": "other",
}


@router.get("/fleet/structure")
async def fleet_structure(
    dimension: str = Query("排放标准", description="统计维度"),
    fuel_category: str = Query("all-fleet", description="能源大类"),
    region: Optional[str] = Query(None, description="区域"),
    year_range: str = Query("近5年", description="年份范围"),
):
    """车队结构柱状图数据"""
    dim_key = DIMENSION_MAP.get(dimension, "emission_standard")
    fuel_key = FUEL_MAP.get(fuel_category, "all")
    return get_fleet_structure(
        dimension=dim_key,
        fuel_category=fuel_key,
        region=region,
        year_range=year_range,
    )


@router.get("/fleet/activity")
async def fleet_activity(
    dimension: str = Query("排放标准", description="统计维度"),
    fuel_category: str = Query("all-activity", description="能源大类"),
    granularity: str = Query("按年", description="时间粒度"),
    data_mode: str = Query("在线数", description="数据模式"),
    region: Optional[str] = Query(None, description="区域"),
):
    """活动水平折线图数据"""
    dim_key = DIMENSION_MAP.get(dimension, "emission_standard")
    fuel_key = FUEL_MAP.get(fuel_category, "all")
    return get_activity_data(
        dimension=dim_key,
        fuel_category=fuel_key,
        granularity=granularity,
        data_mode=data_mode,
        region=region,
    )


# ============ 企业排名 ============

@router.get("/enterprise/ranking")
async def enterprise_ranking(
    top: int = Query(20, description="TOP N", ge=5, le=50),
):
    """重点企业排名数据"""
    return {"data": get_enterprise_ranking(top)}


# ============ 区域级联 ============

@router.get("/regions/cascade")
async def region_cascade():
    """区域四级联动数据（暂用静态配置，后续从数据库读取）"""
    from app.services.fleet_service import REGION_VEHICLE_BASE
    return {
        "regions": ["全国", "长三角", "京津冀", "珠三角", "成渝地区"],
        "provinces": {
            "全国": ["上海", "江苏", "浙江", "安徽", "北京", "天津", "河北"],
            "长三角": ["上海", "江苏", "浙江", "安徽"],
            "京津冀": ["北京", "天津", "河北"],
            "珠三角": ["广东"],
            "成渝地区": ["四川", "重庆"],
        },
    }
