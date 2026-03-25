"""
数据库表模型
对应平台的核心数据实体
"""
from sqlalchemy import Column, Integer, String, Float, Date, DateTime, ForeignKey, Index
from sqlalchemy.sql import func
from app.database import Base


class Region(Base):
    """区域层级表 - 区域/省/市/区四级"""
    __tablename__ = "regions"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(50), nullable=False, comment="区域名称")
    level = Column(String(20), nullable=False, comment="层级: region/province/city/district")
    parent_id = Column(Integer, ForeignKey("regions.id"), nullable=True, comment="父级区域ID")
    code = Column(String(20), nullable=True, comment="行政区划代码")

    __table_args__ = (
        Index("idx_region_level", "level"),
        Index("idx_region_parent", "parent_id"),
    )


class Enterprise(Base):
    """运输企业表"""
    __tablename__ = "enterprises"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(200), nullable=False, comment="企业名称")
    region_id = Column(Integer, ForeignKey("regions.id"), nullable=True, comment="所在区域")
    industry = Column(String(50), nullable=True, comment="行业类型: 货运/快递/渣土/危化等")
    scale = Column(String(20), nullable=True, comment="企业规模: 大型/中型/小型")
    created_at = Column(DateTime, server_default=func.now())


class Vehicle(Base):
    """车辆信息表 - 核心实体"""
    __tablename__ = "vehicles"

    id = Column(Integer, primary_key=True, autoincrement=True)
    plate_no = Column(String(20), nullable=False, comment="车牌号")
    vin = Column(String(30), nullable=True, comment="车辆识别码")

    # 能源与排放
    fuel_type = Column(String(20), nullable=False, comment="能源类型: 柴油/汽油/电动/混合动力/天然气")
    emission_standard = Column(String(10), nullable=False, comment="排放标准: 国三/国四/国五/国六a/国六b")

    # 车辆属性
    vehicle_type = Column(String(30), nullable=False, comment="车辆类型: 重型货车/中型货车/轻型货车/重型牵引车")
    business_type = Column(String(30), nullable=True, comment="业态: 重卡/渣土车/冷藏车/搅拌车/快递物流")
    brand = Column(String(30), nullable=True, comment="车辆品牌: 解放/东风/重汽等")
    engine_brand = Column(String(30), nullable=True, comment="发动机品牌: 潍柴/玉柴等")
    weight_class = Column(String(20), nullable=True, comment="吨位: 微型/轻型/中型/重型")
    tonnage = Column(Float, nullable=True, comment="额定吨位(吨)")

    # 时间
    register_date = Column(Date, nullable=True, comment="注册日期")
    certification_year = Column(Integer, nullable=True, comment="型式认证年份")

    # 归属
    region_id = Column(Integer, ForeignKey("regions.id"), nullable=True, comment="登记区域")
    enterprise_id = Column(Integer, ForeignKey("enterprises.id"), nullable=True, comment="所属企业")

    created_at = Column(DateTime, server_default=func.now())

    __table_args__ = (
        Index("idx_vehicle_fuel", "fuel_type"),
        Index("idx_vehicle_emission", "emission_standard"),
        Index("idx_vehicle_region", "region_id"),
        Index("idx_vehicle_enterprise", "enterprise_id"),
        Index("idx_vehicle_brand", "brand"),
        Index("idx_vehicle_type", "vehicle_type"),
    )


class VehicleActivity(Base):
    """车辆活动水平表 - 行驶里程、在线状态的时序数据"""
    __tablename__ = "vehicle_activity"

    id = Column(Integer, primary_key=True, autoincrement=True)
    vehicle_id = Column(Integer, ForeignKey("vehicles.id"), nullable=False)
    date = Column(Date, nullable=False, comment="日期")
    hour = Column(Integer, nullable=True, comment="小时(0-23)，按小时粒度时使用")
    mileage = Column(Float, default=0, comment="行驶里程(公里)")
    online_minutes = Column(Integer, default=0, comment="在线时长(分钟)")
    is_online = Column(Integer, default=0, comment="当前是否在线: 0/1")

    __table_args__ = (
        Index("idx_activity_vehicle_date", "vehicle_id", "date"),
        Index("idx_activity_date", "date"),
    )


class EmissionRecord(Base):
    """排放检测数据表 - SCR/DPF/NOx 相关"""
    __tablename__ = "emission_records"

    id = Column(Integer, primary_key=True, autoincrement=True)
    vehicle_id = Column(Integer, ForeignKey("vehicles.id"), nullable=False)
    record_date = Column(Date, nullable=False)

    # NOx 相关
    nox_emission_factor = Column(Float, nullable=True, comment="NOx排放因子 g/kWh")
    nox_conversion_rate = Column(Float, nullable=True, comment="NOx转化率 %")
    nox_concentration = Column(Float, nullable=True, comment="NOx浓度 ppm")

    # SCR 相关
    scr_inlet_temp = Column(Float, nullable=True, comment="SCR入口温度 ℃")
    scr_status = Column(String(20), nullable=True, comment="SCR状态: 正常/异常/故障")
    urea_consumption = Column(Float, nullable=True, comment="尿素消耗量 L/100km")

    # DPF 相关
    dpf_pressure_diff = Column(Float, nullable=True, comment="DPF压差 kPa")
    dpf_regen_count = Column(Integer, nullable=True, comment="DPF再生次数")
    dpf_status = Column(String(20), nullable=True, comment="DPF状态: 正常/异常/缺失")

    # 故障码
    dtc_code = Column(String(50), nullable=True, comment="故障码")
    dtc_description = Column(String(200), nullable=True, comment="故障描述")

    # 工况
    engine_speed = Column(Float, nullable=True, comment="发动机转速 rpm")
    engine_torque = Column(Float, nullable=True, comment="发动机扭矩 N·m")

    __table_args__ = (
        Index("idx_emission_vehicle", "vehicle_id"),
        Index("idx_emission_date", "record_date"),
        Index("idx_emission_scr", "scr_status"),
        Index("idx_emission_dpf", "dpf_status"),
    )


class FleetSnapshot(Base):
    """
    车队快照表 - 预聚合的统计数据，用于仪表盘快速查询
    相当于数据仓库里的"宽表"，避免每次查询都做大表关联
    """
    __tablename__ = "fleet_snapshots"

    id = Column(Integer, primary_key=True, autoincrement=True)
    year = Column(Integer, nullable=False, comment="年份")
    month = Column(Integer, nullable=True, comment="月份(1-12)，年度快照为NULL")

    region_id = Column(Integer, ForeignKey("regions.id"), nullable=True)
    region_name = Column(String(50), nullable=True)

    # 维度
    dimension = Column(String(30), nullable=False, comment="统计维度: emission_standard/business_type/age_group/weight_class/brand")
    dimension_value = Column(String(50), nullable=False, comment="维度值: 国三/重卡/0-3年...")
    fuel_category = Column(String(20), default="all", comment="能源大类: all/diesel/gasoline/new_energy/other")

    # 指标
    vehicle_count = Column(Integer, default=0, comment="车辆保有量")
    total_mileage = Column(Float, default=0, comment="累计行驶里程(万公里)")
    avg_daily_mileage = Column(Float, default=0, comment="日均行驶里程(公里)")
    online_count = Column(Integer, default=0, comment="在线车辆数")

    __table_args__ = (
        Index("idx_snapshot_year_region", "year", "region_id"),
        Index("idx_snapshot_dimension", "dimension", "fuel_category"),
    )
