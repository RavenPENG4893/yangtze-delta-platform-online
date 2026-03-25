"""
碳污表征数据服务
基于移动源排放年报的真实趋势生成仿真数据
CO2、NOx、PM 排放因子及关联分析
"""
import math
import random
from typing import Optional

# ============ 基准排放因子（g/km）参考值 ============
# 来源：中国移动源排放年报、COPERT 模型、HBEFA

CO2_FACTOR = {
    # (排放标准, 燃料类型) -> 基准 CO2 排放因子 g/km
    ("国三", "柴油"): 890, ("国三", "汽油"): 215,
    ("国四", "柴油"): 850, ("国四", "汽油"): 195,
    ("国五", "柴油"): 810, ("国五", "汽油"): 175,
    ("国六", "柴油"): 760, ("国六", "汽油"): 155,
    ("新能源", "电动"): 0,  ("新能源", "混动"): 95,
}

NOX_FACTOR = {
    ("国三", "柴油"): 7.2, ("国三", "汽油"): 0.25,
    ("国四", "柴油"): 4.8, ("国四", "汽油"): 0.12,
    ("国五", "柴油"): 3.2, ("国五", "汽油"): 0.06,
    ("国六", "柴油"): 1.5, ("国六", "汽油"): 0.03,
    ("新能源", "电动"): 0,  ("新能源", "混动"): 0.02,
}

PM_FACTOR = {
    ("国三", "柴油"): 0.35, ("国三", "汽油"): 0.008,
    ("国四", "柴油"): 0.12, ("国四", "汽油"): 0.005,
    ("国五", "柴油"): 0.05, ("国五", "汽油"): 0.003,
    ("国六", "柴油"): 0.02, ("国六", "汽油"): 0.001,
    ("新能源", "电动"): 0,  ("新能源", "混动"): 0.001,
}

# 排放标准占保有量比例（逐年变化）
STANDARD_SHARE_BY_YEAR = {
    2018: {"国三": 0.35, "国四": 0.30, "国五": 0.20, "国六": 0.01, "新能源": 0.005},
    2019: {"国三": 0.30, "国四": 0.29, "国五": 0.24, "国六": 0.04, "新能源": 0.01},
    2020: {"国三": 0.26, "国四": 0.27, "国五": 0.26, "国六": 0.10, "新能源": 0.02},
    2021: {"国三": 0.21, "国四": 0.25, "国五": 0.25, "国六": 0.16, "新能源": 0.04},
    2022: {"国三": 0.16, "国四": 0.22, "国五": 0.24, "国六": 0.22, "新能源": 0.07},
    2023: {"国三": 0.12, "国四": 0.20, "国五": 0.22, "国六": 0.27, "新能源": 0.10},
    2024: {"国三": 0.08, "国四": 0.17, "国五": 0.20, "国六": 0.32, "新能源": 0.14},
    2025: {"国三": 0.05, "国四": 0.14, "国五": 0.18, "国六": 0.35, "新能源": 0.19},
}

# 区域车辆保有量（万辆）
REGION_BASE = {
    "全国": 85.0, "长三角": 28.0, "京津冀": 18.0, "珠三角": 12.0, "成渝地区": 8.0,
    "上海": 8.5, "江苏": 9.2, "浙江": 6.8, "安徽": 3.5,
}

# 业态占比
BUSINESS_SHARE = {
    "重卡": 0.28, "渣土车": 0.15, "冷藏车": 0.10,
    "搅拌车": 0.08, "快递物流": 0.22, "危化运输": 0.07, "其他": 0.10,
}

# 车型里程修正系数（相对于基准 g/km 值）
VEHICLE_TYPE_MILEAGE = {
    "重型货车": {"annual_km": 65000, "factor_mult": 1.3},
    "中型货车": {"annual_km": 45000, "factor_mult": 1.0},
    "轻型货车": {"annual_km": 30000, "factor_mult": 0.7},
    "重型牵引车": {"annual_km": 80000, "factor_mult": 1.5},
}

# 空气质量参考（PM2.5 μg/m³）
AQ_DATA = {
    "上海": [36, 35, 33, 32, 30, 28, 27, 25],
    "南京": [42, 40, 38, 36, 34, 32, 30, 28],
    "杭州": [38, 36, 34, 32, 30, 29, 27, 26],
    "合肥": [48, 45, 42, 40, 38, 35, 33, 31],
}

# 移动源对 PM2.5 贡献率
MOBILE_SOURCE_PM25_RATIO = {
    "上海": 0.30, "南京": 0.25, "杭州": 0.22, "合肥": 0.18,
    "全国": 0.24, "长三角": 0.27,
}


def _noise(base, pct=0.08):
    return base * (1 + random.uniform(-pct, pct))


def _years_list():
    return [str(y) for y in range(2018, 2026)]


# ============ 1. 碳污总览 ============

def get_carbon_overview(region: str = "长三角"):
    """总览 KPI + 趋势 + 协同矩阵"""
    base_vehicles = REGION_BASE.get(region, 28.0) * 10000
    years = _years_list()

    # 逐年计算各排放标准的 CO2/NOx/PM 排放总量
    co2_trend, nox_trend, pm_trend = [], [], []
    for y in years:
        yr = int(y)
        shares = STANDARD_SHARE_BY_YEAR.get(yr, STANDARD_SHARE_BY_YEAR[2025])
        # 保有量逐年增长 2%
        total_v = base_vehicles * (1 + 0.02 * (yr - 2018))
        co2_y, nox_y, pm_y = 0, 0, 0
        for std, share in shares.items():
            # 混合燃料（假设柴油占 45%，汽油 35%，电动/混动按新能源处理）
            if std == "新能源":
                fuels = [("电动", 0.7), ("混动", 0.3)]
            else:
                fuels = [("柴油", 0.55), ("汽油", 0.45)]
            for fuel, fuel_ratio in fuels:
                count = total_v * share * fuel_ratio
                avg_km = 45000  # 年均行驶里程
                co2_f = CO2_FACTOR.get((std, fuel), 200)
                nox_f = NOX_FACTOR.get((std, fuel), 0.5)
                pm_f = PM_FACTOR.get((std, fuel), 0.01)
                co2_y += count * avg_km * co2_f / 1e9  # 转为万吨
                nox_y += count * avg_km * nox_f / 1e6   # 转为吨
                pm_y += count * avg_km * pm_f / 1e6
        co2_trend.append(round(_noise(co2_y), 2))
        nox_trend.append(round(_noise(nox_y), 1))
        pm_trend.append(round(_noise(pm_y), 1))

    latest_co2 = co2_trend[-1]
    prev_co2 = co2_trend[-2]
    latest_nox = nox_trend[-1]
    prev_nox = nox_trend[-2]
    latest_pm = pm_trend[-1]
    prev_pm = pm_trend[-2]

    # 协同指数 = (碳减排幅度 + 污减排幅度) / 2
    co2_reduction = (co2_trend[0] - latest_co2) / co2_trend[0] * 100
    nox_reduction = (nox_trend[0] - latest_nox) / nox_trend[0] * 100
    synergy_index = round((co2_reduction + nox_reduction) / 2, 1)

    # 区域协同矩阵（气泡散点）
    region_matrix = []
    for rname, base in [("上海", 8.5), ("江苏", 9.2), ("浙江", 6.8), ("安徽", 3.5), ("北京", 6.0), ("天津", 3.5)]:
        co2_r = _noise(co2_reduction * (0.6 + random.random() * 0.8), 0.1)
        nox_r = _noise(nox_reduction * (0.5 + random.random() * 1.0), 0.1)
        region_matrix.append({
            "name": rname,
            "co2_reduction": round(co2_r, 1),
            "nox_reduction": round(nox_r, 1),
            "vehicle_count": round(base, 1),
        })

    # 排放标准贡献分解
    contribution = []
    yr_shares = STANDARD_SHARE_BY_YEAR[2025]
    for std in ["国三", "国四", "国五", "国六", "新能源"]:
        share = yr_shares.get(std, 0)
        fuel = "柴油" if std != "新能源" else "电动"
        co2_contrib = share * CO2_FACTOR.get((std, fuel), 200) / sum(
            yr_shares[s] * CO2_FACTOR.get((s, "柴油" if s != "新能源" else "电动"), 200)
            for s in yr_shares
        ) * 100
        nox_contrib = share * NOX_FACTOR.get((std, fuel), 0.5) / max(sum(
            yr_shares[s] * NOX_FACTOR.get((s, "柴油" if s != "新能源" else "电动"), 0.5)
            for s in yr_shares
        ), 0.001) * 100
        contribution.append({
            "standard": std,
            "co2_pct": round(_noise(co2_contrib, 0.05), 1),
            "nox_pct": round(_noise(nox_contrib, 0.05), 1),
        })

    return {
        "kpi": {
            "co2_total": round(latest_co2, 2),
            "co2_yoy": round((latest_co2 - prev_co2) / prev_co2 * 100, 1),
            "nox_total": round(latest_nox, 1),
            "nox_yoy": round((latest_nox - prev_nox) / prev_nox * 100, 1),
            "pm_total": round(latest_pm, 1),
            "pm_yoy": round((latest_pm - prev_pm) / prev_pm * 100, 1),
            "synergy_index": synergy_index,
        },
        "trend": {
            "years": years,
            "co2": co2_trend,
            "nox": nox_trend,
            "pm": pm_trend,
        },
        "region_matrix": region_matrix,
        "contribution": contribution,
    }


# ============ 2. 碳排放分析 ============

def get_carbon_analysis(dimension: str = "emission_standard", region: str = "长三角"):
    """碳排放趋势 + 强度热力图 + 因子对比"""
    years = _years_list()

    # 按维度的趋势数据
    if dimension == "emission_standard":
        categories = ["国三", "国四", "国五", "国六", "新能源"]
        series_data = []
        for std in categories:
            data = []
            for y in years:
                yr = int(y)
                shares = STANDARD_SHARE_BY_YEAR.get(yr, STANDARD_SHARE_BY_YEAR[2025])
                share = shares.get(std, 0.05)
                fuel = "柴油" if std != "新能源" else "电动"
                co2_f = CO2_FACTOR.get((std, fuel), 200)
                val = _noise(share * co2_f * 0.1, 0.06)  # 缩放到合理的万吨级
                data.append(round(val, 2))
            series_data.append({"name": std, "data": data})
    elif dimension == "fuel_type":
        categories = ["柴油", "汽油", "天然气", "电动", "混合动力"]
        fuel_shares = [0.45, 0.30, 0.08, 0.12, 0.05]
        co2_bases = [850, 185, 620, 0, 95]
        series_data = []
        for i, cat in enumerate(categories):
            data = []
            for y in years:
                yr = int(y)
                trend = 1 - (yr - 2018) * 0.02 if i < 3 else 1 + (yr - 2018) * 0.15
                val = _noise(fuel_shares[i] * co2_bases[i] * 0.1 * trend, 0.06)
                data.append(round(max(val, 0), 2))
            series_data.append({"name": cat, "data": data})
    else:  # business_type
        categories = list(BUSINESS_SHARE.keys())
        series_data = []
        for biz in categories:
            share = BUSINESS_SHARE[biz]
            data = [round(_noise(share * 850 * 0.1 * (1 - (int(y) - 2018) * 0.015)), 2) for y in years]
            series_data.append({"name": biz, "data": data})

    # 碳排放强度热力图 (车型 × 排放标准)
    vtypes = ["重型货车", "中型货车", "轻型货车", "重型牵引车"]
    standards = ["国三", "国四", "国五", "国六"]
    intensity_data = []
    for i, vt in enumerate(vtypes):
        mult = VEHICLE_TYPE_MILEAGE[vt]["factor_mult"]
        for j, std in enumerate(standards):
            co2 = CO2_FACTOR.get((std, "柴油"), 800) * mult
            annual_km = VEHICLE_TYPE_MILEAGE[vt]["annual_km"]
            annual_co2 = co2 * annual_km / 1e6  # 吨/车·年
            intensity_data.append([i, j, round(_noise(annual_co2, 0.05), 2)])

    # 碳排放因子对比（按品牌）
    brands = ["解放", "东风", "重汽", "陕汽", "福田", "江淮", "红岩", "华菱", "大运"]
    factor_comparison = []
    for std in ["国三", "国四", "国五", "国六"]:
        vals = [round(_noise(CO2_FACTOR.get((std, "柴油"), 800), 0.05)) for _ in brands]
        factor_comparison.append({"standard": std, "values": vals})

    return {
        "trend": {"years": years, "series": series_data, "yAxisLabel": "CO₂排放量 (万吨)"},
        "intensity": {
            "xData": vtypes,
            "yData": standards,
            "heatData": intensity_data,
        },
        "factor_comparison": {
            "brands": brands,
            "standards": factor_comparison,
        },
    }


# ============ 3. 污染物排放分析 ============

def get_pollution_analysis(dimension: str = "emission_standard", region: str = "长三角"):
    """NOx + PM 趋势 + 结构 + 超标分析"""
    years = _years_list()

    # NOx 和 PM 趋势
    if dimension == "emission_standard":
        categories = ["国三", "国四", "国五", "国六", "新能源"]
    elif dimension == "fuel_type":
        categories = ["柴油", "汽油", "天然气", "电动", "混合动力"]
    else:
        categories = list(BUSINESS_SHARE.keys())

    nox_series, pm_series = [], []
    for cat in categories:
        nox_data, pm_data = [], []
        for y in years:
            yr = int(y)
            if dimension == "emission_standard":
                shares = STANDARD_SHARE_BY_YEAR.get(yr, STANDARD_SHARE_BY_YEAR[2025])
                share = shares.get(cat, 0.05)
                nox_f = NOX_FACTOR.get((cat, "柴油" if cat != "新能源" else "电动"), 0.5)
                pm_f = PM_FACTOR.get((cat, "柴油" if cat != "新能源" else "电动"), 0.01)
            elif dimension == "fuel_type":
                fuel_idx = categories.index(cat)
                fuel_shares = [0.45, 0.30, 0.08, 0.12, 0.05]
                share = fuel_shares[fuel_idx]
                nox_bases = [4.8, 0.12, 6.5, 0, 0.02]
                pm_bases = [0.12, 0.005, 0.03, 0, 0.001]
                nox_f = nox_bases[fuel_idx]
                pm_f = pm_bases[fuel_idx]
            else:
                share = BUSINESS_SHARE.get(cat, 0.1)
                nox_f = 4.0
                pm_f = 0.1
            trend_decline = 1 - (yr - 2018) * 0.03
            nox_data.append(round(_noise(share * nox_f * 100 * trend_decline), 1))
            pm_data.append(round(_noise(share * pm_f * 100 * trend_decline), 2))
        nox_series.append({"name": cat, "data": nox_data})
        pm_series.append({"name": cat, "data": pm_data})

    # 当年 NOx 贡献占比（环形图）
    yr_shares = STANDARD_SHARE_BY_YEAR[2025]
    nox_pie = []
    for std in ["国三", "国四", "国五", "国六", "新能源"]:
        share = yr_shares.get(std, 0.05)
        nox_f = NOX_FACTOR.get((std, "柴油" if std != "新能源" else "电动"), 0.5)
        val = round(_noise(share * nox_f * 100), 1)
        nox_pie.append({"name": std, "value": max(val, 0.1)})

    pm_pie = []
    for std in ["国三", "国四", "国五", "国六", "新能源"]:
        share = yr_shares.get(std, 0.05)
        pm_f = PM_FACTOR.get((std, "柴油" if std != "新能源" else "电动"), 0.01)
        val = round(_noise(share * pm_f * 1000), 1)
        pm_pie.append({"name": std, "value": max(val, 0.1)})

    # 超标排放分析表
    enterprises = ["顺丰物流", "德邦快递", "京东物流", "中通快运", "圆通速递",
                    "韵达快运", "申通快递", "百世快递", "安能物流", "壹米滴答"]
    exceed_table = {
        "columns": ["企业名称", "总车辆数", "NOx超标数", "超标率(%)", "主要超标标准", "严重程度"],
        "data": [],
    }
    for ent in enterprises:
        total = random.randint(200, 1500)
        exceed = random.randint(int(total * 0.03), int(total * 0.18))
        rate = round(exceed / total * 100, 1)
        main_std = random.choice(["国三", "国四", "国三+国四"])
        severity = "严重" if rate > 12 else ("中等" if rate > 6 else "轻微")
        exceed_table["data"].append([ent, total, exceed, rate, main_std, severity])
    exceed_table["data"].sort(key=lambda x: x[3], reverse=True)

    return {
        "nox_trend": {"years": years, "series": nox_series, "yAxisLabel": "NOx排放量 (吨)"},
        "pm_trend": {"years": years, "series": pm_series, "yAxisLabel": "PM排放量 (吨)"},
        "nox_pie": nox_pie,
        "pm_pie": pm_pie,
        "exceed_table": exceed_table,
    }


# ============ 4. 协同分析 ============

def get_synergy_analysis(region: str = "长三角"):
    """碳污关联散点 + 减排情景模拟 + 协同路径"""

    # 碳污关联散点图（每个点 = 一类车的聚合）
    scatter_data = []
    for std in ["国三", "国四", "国五", "国六", "新能源"]:
        for vt in ["重型货车", "中型货车", "轻型货车", "重型牵引车"]:
            fuel = "柴油" if std != "新能源" else "电动"
            co2 = _noise(CO2_FACTOR.get((std, fuel), 200), 0.1)
            nox = _noise(NOX_FACTOR.get((std, fuel), 0.5), 0.1)
            mult = VEHICLE_TYPE_MILEAGE.get(vt, {}).get("factor_mult", 1.0)
            scatter_data.append({
                "standard": std,
                "vehicle_type": vt,
                "co2_factor": round(co2 * mult, 1),
                "nox_factor": round(nox * mult, 2),
                "sample_size": random.randint(500, 8000),
            })

    # 减排情景基准数据
    base_co2 = 320.5  # 万吨（长三角基准）
    base_nox = 12800   # 吨
    base_pm = 680      # 吨
    scenario_base = {
        "base_co2": base_co2,
        "base_nox": base_nox,
        "base_pm": base_pm,
        "measures": [
            {
                "id": "retire_guosan",
                "name": "淘汰国三车",
                "unit": "%",
                "min": 0, "max": 100, "step": 5, "default": 0,
                "co2_factor": 0.08,   # 每 1% 淘汰量对应的减排比例
                "nox_factor": 0.25,
                "pm_factor": 0.30,
            },
            {
                "id": "retire_guosi",
                "name": "淘汰国四车",
                "unit": "%",
                "min": 0, "max": 100, "step": 5, "default": 0,
                "co2_factor": 0.05,
                "nox_factor": 0.15,
                "pm_factor": 0.12,
            },
            {
                "id": "new_energy_rate",
                "name": "新能源渗透率提升",
                "unit": "%",
                "min": 0, "max": 50, "step": 5, "default": 0,
                "co2_factor": 0.12,
                "nox_factor": 0.10,
                "pm_factor": 0.08,
            },
            {
                "id": "oil_upgrade",
                "name": "油品全面升级国六b",
                "unit": "bool",
                "co2_reduction_pct": 3.5,
                "nox_reduction_pct": 8.0,
                "pm_reduction_pct": 12.0,
            },
        ],
    }

    # 协同路径桑基图数据
    sankey_data = {
        "nodes": [
            {"name": "淘汰高排放车"},
            {"name": "油品升级"},
            {"name": "新能源替代"},
            {"name": "用车管理优化"},
            {"name": "CO₂减排"},
            {"name": "NOx减排"},
            {"name": "PM减排"},
        ],
        "links": [
            {"source": "淘汰高排放车", "target": "CO₂减排", "value": round(_noise(42), 1)},
            {"source": "淘汰高排放车", "target": "NOx减排", "value": round(_noise(68), 1)},
            {"source": "淘汰高排放车", "target": "PM减排", "value": round(_noise(72), 1)},
            {"source": "油品升级", "target": "CO₂减排", "value": round(_noise(8), 1)},
            {"source": "油品升级", "target": "NOx减排", "value": round(_noise(12), 1)},
            {"source": "油品升级", "target": "PM减排", "value": round(_noise(15), 1)},
            {"source": "新能源替代", "target": "CO₂减排", "value": round(_noise(38), 1)},
            {"source": "新能源替代", "target": "NOx减排", "value": round(_noise(15), 1)},
            {"source": "新能源替代", "target": "PM减排", "value": round(_noise(10), 1)},
            {"source": "用车管理优化", "target": "CO₂减排", "value": round(_noise(12), 1)},
            {"source": "用车管理优化", "target": "NOx减排", "value": round(_noise(5), 1)},
            {"source": "用车管理优化", "target": "PM减排", "value": round(_noise(3), 1)},
        ],
    }

    return {
        "scatter": scatter_data,
        "scenario_base": scenario_base,
        "sankey": sankey_data,
    }
