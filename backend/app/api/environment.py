"""环境评估 API"""
from fastapi import APIRouter, Query
from app.services.environment_service import (
    get_env_overview, get_source_contribution, get_scenario_assessment, get_compliance_analysis,
)
router = APIRouter(prefix="/api/environment", tags=["环境评估"])

@router.get("/overview")
async def env_overview(region: str = Query("长三角")):
    return get_env_overview(region)

@router.get("/source-contribution")
async def source_contribution(region: str = Query("长三角")):
    return get_source_contribution(region)

@router.get("/scenario")
async def scenario(retire_guosan: float = 0, retire_guosi: float = 0, ne_rate: float = 0, oil_upgrade: bool = False):
    return get_scenario_assessment(retire_guosan, retire_guosi, ne_rate, oil_upgrade)

@router.get("/compliance")
async def compliance(region: str = Query("长三角")):
    return get_compliance_analysis(region)
