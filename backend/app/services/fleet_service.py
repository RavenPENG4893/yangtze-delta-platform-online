"""
车队结构数据服务
基于中国移动源排放年报、统计年鉴的真实趋势生成仿真数据
后续对接真实数据库时，只需替换此文件中的函数实现
"""
import math
import random
from typing import Optional

# ============ 真实趋势基准参数 ============

# 各排放标准逐年占比趋势（参考移动源排放年报）
EMISSION_STANDARD_TREND = {
    "国三": {"base_ratio": 0.32, "annual_decline": 0.045, "floor": 0.02},  # 逐年淘汰
    "国四": {"base_ratio": 0.28, "annual_decline": 0.015, "floor": 0.10},
    "国五": {"base_ratio": 0.22, "peak_year": 2020, "decline_after_peak": 0.01},
    "国六": {"base_ratio": 0.01, "start_year": 2019, "annual_growth": 0.06, "cap": 0.35},
    "新能源": {"base_ratio": 0.005, "annual_growth": 0.04, "acceleration": 1.15, "cap": 0.25},
}

# 区域车辆保有量基数（万辆）
REGION_VEHICLE_BASE = {
    "全国": 85.0, "长三角": 28.0, "京津冀": 18.0, "珠三角": 12.0, "成渝地区": 8.0,
    "上海": 8.5, "江苏": 9.2, "浙江": 6.8, "安徽": 3.5,
    "北京": 6.0, "天津": 3.5, "河北": 8.5,
}

# 车辆业态占比
BUSINESS_TYPE_RATIO = {
    "重卡": 0.28, "渣土车": 0.15, "冷藏车": 0.10,
    "搅拌车": 0.08, "快递物流": 0.22, "危化运输": 0.07, "其他": 0.10,
}

# 车龄分布
AGE_GROUP_RATIO = {
    "0-3年": 0.30, "3-6年": 0.28, "6-10年": 0.25, "10年以上": 0.17,
}

# 吨位分布
WEIGHT_CLASS_RATIO = {
    "微型(<1.8t)": 0.12, "轻型(1.8-6t)": 0.25, "中型(6-14t)": 0.28, "重型(>14t)": 0.35,
}

# 品牌市场份额
BRAND_MARKET_SHARE = {
    "解放": 0.22, "东风": 0.18, "重汽": 0.16, "陕汽": 0.12, "福田": 0.10,
    "江淮": 0.07, "红岩": 0.05, "华菱": 0.05, "大运": 0.05,
}

# 能源大类乘数
FUEL_MULTIPLIER = {"all": 1.0, "diesel": 0.45, "gasoline": 0.35, "new_energy": 0.15, "other": 0.05}


def _seeded_noise(base: float, noise_pct: float = 0.08) -> float:
    """带控制的噪声，比纯 random 更稳定"""
    return base * (1 + random.uniform(-noise_pct, noise_pct))


def _get_year_range(year_range: str) -> list[str]:
    if year_range == "近3年":
        return [str(y) for y in range(2023, 2026)]
    elif year_range == "近5年":
        return [str(y) for y in range(2021, 2026)]
    return [str(y) for y in range(2016, 2026)]


def get_fleet_structure(
    dimension: str = "emission_standard",
    fuel_category: str = "all",
    region: Optional[str] = None,
    year_range: str = "近5年",
) -> dict:
    """
    车队结构柱状图数据
    dimension: emission_standard / business_type / age_group / weight_class / brand
    """
    years = _get_year_range(year_range)
    base_count = REGION_VEHICLE_BASE.get(region, REGION_VEHICLE_BASE["全国"])
    fuel_mult = FUEL_MULTIPLIER.get(fuel_category, 1.0)

    if dimension == "emission_standard":
        datasets = []
        colors = {"国三": "#94a3b8", "国四": "#475569", "国五": "#1e3a5f", "国六": "#3b82f6", "新能源": "#10b981"}
        for std, params in EMISSION_STANDARD_TREND.items():
            data = []
            for year_str in years:
                year = int(year_str)
                years_offset = year - 2016
                if "annual_decline" in params:
                    ratio = max(params["floor"], params["base_ratio"] - years_offset * params["annual_decline"])
                elif "peak_year" in params:
                    if year <= params["peak_year"]:
                        ratio = params["base_ratio"] + (year - 2016) * 0.03
                    else:
                        ratio = params["base_ratio"] + (params["peak_year"] - 2016) * 0.03 - (year - params["peak_year"]) * params["decline_after_peak"]
                    ratio = max(0.10, ratio)
                elif "start_year" in params:
                    if year < params["start_year"]:
                        ratio = 0
                    else:
                        ratio = min(params["cap"], params["base_ratio"] + (year - params["start_year"]) * params["annual_growth"])
                elif "acceleration" in params:
                    ratio = min(params["cap"], params["base_ratio"] * (params["acceleration"] ** years_offset))
                else:
                    ratio = params["base_ratio"]
                val = _seeded_noise(base_count * ratio * fuel_mult)
                data.append(round(val, 2))
            datasets.append({"label": std, "data": data, "backgroundColor": colors.get(std, "#6b7280"), "stack": "stack1"})
        return {"labels": years, "datasets": datasets, "yAxisLabel": "车辆保有量(万辆)"}

    elif dimension == "business_type":
        colors = ["#3b82f6", "#ef4444", "#10b981", "#f59e0b", "#06b6d4", "#8b5cf6", "#ec4899"]
        datasets = []
        for i, (btype, ratio) in enumerate(BUSINESS_TYPE_RATIO.items()):
            growth = 1.0 + random.uniform(0.01, 0.04)  # 年增长率
            data = []
            for j, _ in enumerate(years):
                val = _seeded_noise(base_count * ratio * fuel_mult * (growth ** j))
                data.append(round(val, 2))
            datasets.append({"label": btype, "data": data, "backgroundColor": colors[i % len(colors)], "stack": "stack1"})
        return {"labels": years, "datasets": datasets, "yAxisLabel": "车辆保有量(万辆)"}

    elif dimension == "age_group":
        colors = {"0-3年": "#10b981", "3-6年": "#3b82f6", "6-10年": "#f59e0b", "10年以上": "#ef4444"}
        datasets = []
        for age, ratio in AGE_GROUP_RATIO.items():
            data = [round(_seeded_noise(base_count * ratio * fuel_mult), 2) for _ in years]
            datasets.append({"label": age, "data": data, "backgroundColor": colors[age], "stack": "stack1"})
        return {"labels": years, "datasets": datasets, "yAxisLabel": "车辆保有量(万辆)"}

    elif dimension == "weight_class":
        colors = {"微型(<1.8t)": "#84cc16", "轻型(1.8-6t)": "#3b82f6", "中型(6-14t)": "#f59e0b", "重型(>14t)": "#ef4444"}
        datasets = []
        for wclass, ratio in WEIGHT_CLASS_RATIO.items():
            data = [round(_seeded_noise(base_count * ratio * fuel_mult), 2) for _ in years]
            datasets.append({"label": wclass, "data": data, "backgroundColor": colors[wclass], "stack": "stack1"})
        return {"labels": years, "datasets": datasets, "yAxisLabel": "车辆保有量(万辆)"}

    elif dimension == "brand":
        colors = ["#3b82f6", "#ef4444", "#10b981", "#f59e0b", "#8b5cf6", "#06b6d4", "#ec4899", "#84cc16", "#f97316"]
        datasets = []
        for i, (brand, share) in enumerate(BRAND_MARKET_SHARE.items()):
            data = [round(_seeded_noise(base_count * share * fuel_mult), 2) for _ in years]
            datasets.append({"label": brand, "data": data, "backgroundColor": colors[i % len(colors)], "stack": "stack1"})
        return {"labels": years, "datasets": datasets, "yAxisLabel": "车辆保有量(万辆)"}

    return {"labels": years, "datasets": [], "yAxisLabel": "车辆保有量(万辆)"}


def get_activity_data(
    dimension: str = "emission_standard",
    fuel_category: str = "all",
    granularity: str = "按年",
    data_mode: str = "在线数",
    region: Optional[str] = None,
) -> dict:
    """活动水平折线图数据"""
    # 生成时间标签
    if granularity == "按小时":
        labels = [str(h) for h in range(24)]
    elif granularity == "按日":
        labels = [f"12-{d:02d}" for d in range(1, 25)]
    elif granularity == "按月":
        labels = [f"{m}月" for m in range(1, 13)]
    else:
        labels = [str(y) for y in range(2016, 2026)]

    # 维度类目
    categories_map = {
        "emission_standard": (["国四", "国五", "国六", "新能源"],
                              ["#3b82f6", "#ef4444", "#10b981", "#f59e0b"]),
        "business_type": (["重卡", "渣土车", "冷藏车", "搅拌车", "快递物流"],
                          ["#3b82f6", "#ef4444", "#10b981", "#f59e0b", "#06b6d4"]),
        "brand": (["解放", "东风", "重汽", "陕汽", "福田"],
                  ["#3b82f6", "#ef4444", "#10b981", "#f59e0b", "#8b5cf6"]),
    }
    cats, colors = categories_map.get(dimension, categories_map["emission_standard"])

    datasets = []
    for idx, cat in enumerate(cats):
        base_val = (100000 + idx * 50000) if data_mode == "行驶里程" else (10 + idx * 20)
        multiplier = 1.0 if data_mode == "行驶里程" else 0.1
        data = []
        for i, _ in enumerate(labels):
            if granularity == "按小时":
                hour = i
                # 真实的日内交通流量曲线：早高峰6-9点、午间平稳、晚高峰17-19点、夜间低谷
                if 0 <= hour <= 5:
                    factor = 0.08 + hour * 0.02
                elif 6 <= hour <= 9:
                    factor = 0.2 + (hour - 6) * 0.2
                elif 10 <= hour <= 16:
                    factor = 0.85 + math.sin((hour - 10) / 6 * math.pi) * 0.15
                elif 17 <= hour <= 19:
                    factor = 1.0 - (hour - 17) * 0.15
                else:
                    factor = 0.55 - (hour - 20) * 0.12
            elif granularity == "按月":
                # 季节性：春秋高、冬夏相对低（物流旺季规律）
                month = i + 1
                factor = 0.8 + 0.2 * math.sin((month - 3) / 12 * 2 * math.pi)
            else:
                # 年际 / 日际：平滑波动
                factor = 0.8 + 0.4 * math.sin(i / max(len(labels) - 1, 1) * math.pi)

            factor = max(0.05, factor + random.uniform(-0.05, 0.05))
            val = round(base_val * factor * multiplier)
            data.append(val)

        color = colors[idx % len(colors)]
        datasets.append({
            "label": cat, "data": data,
            "borderColor": color,
            "backgroundColor": color + "20",
            "tension": 0.4, "fill": False, "pointRadius": 2, "pointHoverRadius": 5,
        })

    y_label = "行驶里程(公里)" if data_mode == "行驶里程" else "在线数(辆)"
    return {"labels": labels, "datasets": datasets, "yAxisLabel": y_label}


def get_enterprise_ranking(top: int = 20) -> list[dict]:
    """重点企业排名数据"""
    base_names = [
        "上海华宇货运有限公司", "上海韵达货运有限公司", "上海中通物流有限公司",
        "上海顺丰速运有限公司", "上海圆通货运有限公司", "上海德邦物流有限公司",
        "上海申通货运有限公司", "上海天地华宇物流有限公司", "上海佳吉快运有限公司",
        "上海安能物流有限公司", "上海日日顺物流有限公司", "上海百世物流有限公司",
        "上海全峰快递有限公司", "上海优速物流有限公司", "上海国通快递有限公司",
        "上海宅急送物流有限公司", "上海快捷快递有限公司", "上海国烨物流有限公司",
        "上海远成物流有限公司", "上海锦海捷亚物流有限公司", "上海环世物流有限公司",
        "上海速尔物流有限公司", "上海天天快递有限公司", "上海如风达物流有限公司",
        "上海跨越物流有限公司", "上海壹米滴答物流有限公司", "上海德坤物流有限公司",
        "上海安吉物流有限公司", "上海长久物流有限公司", "上海华贸物流有限公司",
    ]

    # 用幂律分布：大企业车多，小企业车少
    result = []
    for i, name in enumerate(base_names[:top]):
        scale_factor = max(0.3, 1.0 - i * 0.025)  # 排名越后的企业规模越小
        guosan = int(_seeded_noise(12 * scale_factor, 0.3))
        guosi = int(_seeded_noise(85 * scale_factor, 0.2))
        guowu = int(_seeded_noise(180 * scale_factor, 0.15))
        guoliu = int(_seeded_noise(320 * scale_factor, 0.15))
        new_energy = int(_seeded_noise(75 * scale_factor, 0.25))
        total = guosan + guosi + guowu + guoliu + new_energy
        result.append({
            "name": name,
            "guosan": guosan, "guosi": guosi, "guowu": guowu,
            "guoliu": guoliu, "newEnergy": new_energy,
            "total": total,
            "cleanRatio": f"{(guoliu + new_energy) / total * 100:.1f}",
            "dirtyRatio": f"{(guosan + guosi) / total * 100:.1f}",
        })

    return sorted(result, key=lambda x: x["total"], reverse=True)
