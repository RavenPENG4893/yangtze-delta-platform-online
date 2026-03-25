"""
环境评估数据服务
空气质量、源贡献、情景评估、达标分析、报告生成
"""
import random
from typing import Optional

def _noise(base, pct=0.08):
    return base * (1 + random.uniform(-pct, pct))

CITIES = ["上海", "南京", "苏州", "杭州", "宁波", "合肥", "无锡", "常州", "温州", "嘉兴"]
YEARS = [str(y) for y in range(2018, 2026)]
SOURCES = ["移动源", "工业源", "扬尘源", "生活源", "其他"]
SUB_SOURCES = ["重型柴油车", "轻型汽油车", "非道路机械", "船舶", "其他移动源"]

def get_env_overview(region="长三角"):
    pm25_trend = [round(_noise(38 - i * 1.8), 1) for i in range(8)]
    o3_trend = [round(_noise(145 + i * 2.5), 1) for i in range(8)]
    mobile_emission = [round(_noise(12000 - i * 450), 0) for i in range(8)]
    source_pie = [{"name": s, "value": round(_noise(v))} for s, v in
                  zip(SOURCES, [28, 32, 18, 12, 10])]
    city_ranking = []
    for c in CITIES:
        pm = round(_noise(28 + random.random() * 15), 1)
        good_days = round(_noise(82 - random.random() * 15), 1)
        mobile_ratio = round(_noise(25 + random.random() * 10), 1)
        city_ranking.append({"city": c, "pm25": pm, "good_day_pct": good_days, "mobile_ratio": mobile_ratio})
    city_ranking.sort(key=lambda x: x["pm25"])
    return {
        "kpi": {"pm25": pm25_trend[-1], "o3": o3_trend[-1],
                "mobile_pm25_ratio": round(_noise(27), 1), "mobile_nox_ratio": round(_noise(58), 1)},
        "trend": {"years": YEARS, "pm25": pm25_trend, "o3": o3_trend, "mobile_emission": mobile_emission},
        "source_pie": source_pie,
        "city_ranking": city_ranking,
    }

def get_source_contribution(region="长三角"):
    sub_source_data = []
    for src in SUB_SOURCES:
        sub_source_data.append({"name": src, "data": [round(_noise(v * (1 - i * 0.02))) for i, v in
            enumerate([60, 58, 55, 52, 48, 45, 42, 38] if src == "重型柴油车" else
                      [25, 24, 23, 22, 21, 20, 19, 18] if src == "轻型汽油车" else
                      [random.randint(8, 15) for _ in range(8)])]})
    waterfall = [
        {"name": "总排放", "value": round(_noise(12800))},
        {"name": "淘汰国三", "value": -round(_noise(3200))},
        {"name": "淘汰国四", "value": -round(_noise(1800))},
        {"name": "新能源替代", "value": -round(_noise(1500))},
        {"name": "油品升级", "value": -round(_noise(800))},
        {"name": "理想状态", "value": round(_noise(5500))},
    ]
    hours = list(range(24))
    months = list(range(1, 13))
    time_space = []
    for m in months:
        for h in hours:
            peak = 1.0
            if 7 <= h <= 9 or 17 <= h <= 19: peak = 1.8
            if 6 <= m <= 9: peak *= 1.3
            time_space.append([h, m - 1, round(_noise(peak * 50, 0.15))])
    return {
        "sub_source": {"years": YEARS, "series": sub_source_data, "yAxisLabel": "NOx排放量(吨)"},
        "waterfall": waterfall,
        "time_space": {"xData": [str(h) for h in hours], "yData": [f"{m}月" for m in months], "data": time_space},
    }

def get_scenario_assessment(retire_guosan=0, retire_guosi=0, ne_rate=0, oil_upgrade=False):
    base = {"pm25": 30.2, "o3": 152, "nox": 12800, "pm": 680}
    nox_cut = retire_guosan * 0.25 + retire_guosi * 0.15 + ne_rate * 0.10 + (8 if oil_upgrade else 0)
    pm_cut = retire_guosan * 0.30 + retire_guosi * 0.12 + ne_rate * 0.08 + (12 if oil_upgrade else 0)
    nox_cut = min(nox_cut, 95)
    pm_cut = min(pm_cut, 95)
    pm25_improve = pm_cut * 0.27 * 0.01 * base["pm25"]
    o3_improve = nox_cut * 0.15 * 0.01 * base["o3"]
    return {
        "base": base,
        "scenario": {
            "nox": round(base["nox"] * (1 - nox_cut / 100)), "pm": round(base["pm"] * (1 - pm_cut / 100)),
            "pm25_improve": round(pm25_improve, 1), "o3_improve": round(o3_improve, 1),
            "nox_cut_pct": round(nox_cut, 1), "pm_cut_pct": round(pm_cut, 1),
        },
        "cost_benefit": [
            {"measure": "淘汰国三", "cost_per_ton_nox": round(_noise(2.5, 0.1), 1)},
            {"measure": "淘汰国四", "cost_per_ton_nox": round(_noise(4.2, 0.1), 1)},
            {"measure": "新能源替代", "cost_per_ton_nox": round(_noise(6.8, 0.1), 1)},
            {"measure": "油品升级", "cost_per_ton_nox": round(_noise(3.5, 0.1), 1)},
        ],
    }

def get_compliance_analysis(region="长三角"):
    months_12 = [f"{m}月" for m in range(1, 13)]
    good_rate = [round(_noise(75 + m * 1.5 + (5 if m > 6 else 0), 0.05), 1) for m in range(12)]
    calendar = []
    aqi_levels = ["优", "良", "轻度", "中度", "重度"]
    aqi_colors = ["#10B981", "#84CC16", "#FBBF24", "#F97316", "#DC2626"]
    for m in range(1, 13):
        for d in range(1, 29):
            level_idx = random.choices([0, 1, 2, 3, 4], weights=[25, 40, 20, 10, 5])[0]
            aqi = [random.randint(20, 50), random.randint(51, 100), random.randint(101, 150),
                   random.randint(151, 200), random.randint(201, 300)][level_idx]
            calendar.append({"month": m, "day": d, "aqi": aqi, "level": aqi_levels[level_idx], "color": aqi_colors[level_idx]})
    gap_table = []
    for c in CITIES[:6]:
        current = round(_noise(30 + random.random() * 8), 1)
        target = 25 if c in ["上海", "杭州"] else 30
        gap = round(current - target, 1)
        gap_table.append({"city": c, "current_pm25": current, "target": target, "gap": max(gap, 0),
                          "if_managed": round(max(gap - _noise(3), 0), 1)})
    return {
        "good_rate": {"months": months_12, "data": good_rate},
        "calendar": calendar,
        "gap_table": {"columns": ["城市", "当前PM2.5", "目标值", "差距", "管控后差距"], "data": gap_table},
    }
