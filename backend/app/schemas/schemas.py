"""
API 请求参数和响应格式定义
"""
from pydantic import BaseModel
from typing import Optional


# ============ 通用 ============

class FilterParams(BaseModel):
    """通用筛选参数"""
    region: Optional[str] = None
    province: Optional[str] = None
    city: Optional[str] = None
    district: Optional[str] = None
    fuel_type: Optional[str] = None       # 能源类型
    vehicle_type: Optional[str] = None    # 车辆分类
    enterprise: Optional[str] = None      # 企业名称
    year_range: str = "近5年"              # 近3年/近5年/近10年
    start_date: Optional[str] = None
    end_date: Optional[str] = None


# ============ 数字交通 - 车队结构 ============

class FleetStructureRequest(BaseModel):
    """车队结构请求参数"""
    filters: FilterParams = FilterParams()
    dimension: str = "emission_standard"   # 统计维度
    fuel_category: str = "all"             # all/diesel/gasoline/new_energy/other


class DatasetItem(BaseModel):
    label: str
    data: list[float]
    backgroundColor: str
    stack: str = "stack1"


class FleetStructureResponse(BaseModel):
    labels: list[str]           # X轴年份
    datasets: list[DatasetItem]
    yAxisLabel: str = "车辆保有量(万辆)"


# ============ 数字交通 - 活动水平 ============

class ActivityRequest(BaseModel):
    filters: FilterParams = FilterParams()
    dimension: str = "emission_standard"
    fuel_category: str = "all"
    granularity: str = "按年"       # 按年/按月/按日/按小时
    data_mode: str = "在线数"       # 在线数/行驶里程


class LineDatasetItem(BaseModel):
    label: str
    data: list[float]
    borderColor: str
    backgroundColor: str
    tension: float = 0.4
    fill: bool = False
    pointRadius: int = 2
    pointHoverRadius: int = 5


class ActivityResponse(BaseModel):
    labels: list[str]
    datasets: list[LineDatasetItem]
    yAxisLabel: str


# ============ 数字交通 - 企业排名 ============

class EnterpriseItem(BaseModel):
    name: str
    guosan: int
    guosi: int
    guowu: int
    guoliu: int
    newEnergy: int
    total: int
    cleanRatio: str
    dirtyRatio: str


class EnterpriseRankingResponse(BaseModel):
    data: list[EnterpriseItem]


# ============ 智慧场景 - 箱线图 ============

class BoxPlotResponse(BaseModel):
    categories: list[str]
    boxData: list[list]
    yAxisLabel: str


# ============ 智慧场景 - 折线趋势 ============

class SeriesItem(BaseModel):
    name: str
    data: list[str]


class TrendLineResponse(BaseModel):
    xData: list[str]
    series: list[SeriesItem]
    yAxisLabel: str


# ============ 智慧场景 - 热力图 ============

class HeatmapResponse(BaseModel):
    xData: list[str]
    yData: list[str]
    heatData: list[list]
