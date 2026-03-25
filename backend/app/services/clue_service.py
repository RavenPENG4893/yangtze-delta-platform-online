"""
线索推送数据服务
异常检测线索生成、线索管理、预警规则、执法统计
"""
import random
import hashlib
from datetime import datetime, timedelta
from typing import Optional

# ============ 基础配置 ============

CLUE_TYPES = [
    {"id": "scr_removal", "name": "疑似SCR拆除", "severity_weight": 0.9, "color": "#D62828",
     "desc": "NOx排放因子持续异常高且尿素消耗接近零"},
    {"id": "urea_abnormal", "name": "尿素掺水/替代", "severity_weight": 0.7, "color": "#F77F00",
     "desc": "尿素消耗量存在但NOx转化率异常低"},
    {"id": "dpf_removal", "name": "DPF拆除/失效", "severity_weight": 0.85, "color": "#E63946",
     "desc": "DPF压差持续为零或极低且PM排放偏高"},
    {"id": "obd_tamper", "name": "OBD篡改/屏蔽", "severity_weight": 0.8, "color": "#6A0572",
     "desc": "关键数据流长期缺失或数值不变"},
    {"id": "high_emission", "name": "综合高排放", "severity_weight": 0.6, "color": "#118AB2",
     "desc": "多项排放指标加权评分超过阈值"},
]

SEVERITY_LEVELS = [
    {"id": "high", "name": "高", "color": "#D62828"},
    {"id": "medium", "name": "中", "color": "#F77F00"},
    {"id": "low", "name": "低", "color": "#FCBF49"},
]

CLUE_STATUSES = [
    {"id": "pending", "name": "待分配", "color": "#6B7280"},
    {"id": "assigned", "name": "待处理", "color": "#3B82F6"},
    {"id": "processing", "name": "处理中", "color": "#F59E0B"},
    {"id": "confirmed", "name": "已确认违规", "color": "#D62828"},
    {"id": "cleared", "name": "已排除嫌疑", "color": "#10B981"},
    {"id": "closed", "name": "已关闭", "color": "#9CA3AF"},
]

ENTERPRISES = [
    "顺丰物流", "德邦快递", "京东物流", "中通快运", "圆通速递",
    "韵达快运", "申通快递", "百世快递", "安能物流", "壹米滴答",
    "跨越速运", "天地华宇", "佳吉快运", "远成物流", "中铁物流",
]

REGIONS = ["上海", "南京", "苏州", "杭州", "宁波", "合肥", "无锡", "常州", "温州", "嘉兴"]

BRANDS = ["解放", "东风", "重汽", "陕汽", "福田", "江淮", "红岩", "华菱", "大运"]

ENFORCERS = ["张伟", "李明", "王芳", "赵刚", "刘洋", "陈静", "杨磊", "周华"]

def _noise(base, pct=0.08):
    return base * (1 + random.uniform(-pct, pct))

def _gen_plate():
    province = random.choice(["沪", "苏", "浙", "皖", "京", "津"])
    letter = random.choice("ABCDEFGHJKLMNPQRSTUVWXYZ")
    nums = ''.join([str(random.randint(0, 9)) for _ in range(5)])
    return f"{province}{letter}{nums}"

def _gen_vin():
    chars = "ABCDEFGHJKLMNPRSTUVWXYZ0123456789"
    return ''.join(random.choices(chars, k=17))

def _gen_clue_id(index):
    date_str = datetime.now().strftime("%Y%m%d")
    return f"CLU-{date_str}-{index:04d}"

def _gen_time_series(days=30, base=5.0, trend=0.0, noise=0.3):
    """生成时序数据"""
    result = []
    for i in range(days):
        val = base + trend * i + random.uniform(-noise, noise) * base
        result.append(round(max(val, 0), 2))
    return result


# ============ 1. 线索总览 ============

def get_clue_overview():
    """线索总览KPI + 趋势 + 类型分布 + 区域热力"""
    today_new = random.randint(8, 25)
    pending = random.randint(45, 120)
    week_done = random.randint(30, 80)
    month_hit_rate = round(random.uniform(0.62, 0.78), 2)
    total_nox_saved = round(_noise(285, 0.1), 1)

    # 趋势（近30天）
    dates = [(datetime.now() - timedelta(days=29-i)).strftime("%m-%d") for i in range(30)]
    new_trend = [random.randint(5, 28) for _ in range(30)]
    done_trend = [random.randint(3, 22) for _ in range(30)]

    # 类型分布
    type_dist = []
    remaining = 100
    for i, ct in enumerate(CLUE_TYPES):
        if i == len(CLUE_TYPES) - 1:
            pct = remaining
        else:
            pct = random.randint(10, 35)
            remaining -= pct
        type_dist.append({"name": ct["name"], "value": max(pct, 5), "color": ct["color"]})

    # 区域热力
    region_heat = []
    for r in REGIONS:
        region_heat.append({
            "name": r,
            "count": random.randint(5, 60),
            "high_count": random.randint(1, 15),
        })

    return {
        "kpi": {
            "today_new": today_new,
            "pending": pending,
            "week_done": week_done,
            "hit_rate": month_hit_rate,
            "nox_saved": total_nox_saved,
        },
        "trend": {"dates": dates, "new": new_trend, "done": done_trend},
        "type_distribution": type_dist,
        "region_heat": sorted(region_heat, key=lambda x: x["count"], reverse=True),
    }


# ============ 2. 线索列表 ============

def get_clue_list(
    clue_type: Optional[str] = None,
    severity: Optional[str] = None,
    status: Optional[str] = None,
    region: Optional[str] = None,
    page: int = 1,
    page_size: int = 20,
):
    """线索列表（分页）"""
    # 生成一批线索
    all_clues = []
    total = random.randint(180, 350)
    for i in range(total):
        ct = random.choice(CLUE_TYPES)
        sev = random.choices(SEVERITY_LEVELS, weights=[0.25, 0.45, 0.30])[0]
        stat_weights = [0.15, 0.20, 0.15, 0.20, 0.15, 0.15]
        stat = random.choices(CLUE_STATUSES, weights=stat_weights)[0]
        days_ago = random.randint(0, 60)
        created = datetime.now() - timedelta(days=days_ago, hours=random.randint(0, 23))

        clue = {
            "id": _gen_clue_id(i + 1),
            "plate_no": _gen_plate(),
            "clue_type": ct["name"],
            "clue_type_id": ct["id"],
            "clue_type_color": ct["color"],
            "severity": sev["name"],
            "severity_id": sev["id"],
            "severity_color": sev["color"],
            "enterprise": random.choice(ENTERPRISES),
            "region": random.choice(REGIONS),
            "created_at": created.strftime("%Y-%m-%d %H:%M"),
            "status": stat["name"],
            "status_id": stat["id"],
            "status_color": stat["color"],
            "assignee": random.choice(ENFORCERS) if stat["id"] not in ["pending"] else None,
        }
        all_clues.append(clue)

    # 筛选
    filtered = all_clues
    if clue_type:
        filtered = [c for c in filtered if c["clue_type_id"] == clue_type]
    if severity:
        filtered = [c for c in filtered if c["severity_id"] == severity]
    if status:
        filtered = [c for c in filtered if c["status_id"] == status]
    if region:
        filtered = [c for c in filtered if c["region"] == region]

    # 排序（高严重等级优先，时间倒序）
    sev_order = {"高": 0, "中": 1, "低": 2}
    filtered.sort(key=lambda c: (sev_order.get(c["severity"], 9), c["created_at"]), reverse=False)
    filtered.sort(key=lambda c: c["created_at"], reverse=True)

    # 分页
    start = (page - 1) * page_size
    end = start + page_size
    page_data = filtered[start:end]

    return {
        "total": len(filtered),
        "page": page,
        "page_size": page_size,
        "data": page_data,
        "filters": {
            "types": [{"id": ct["id"], "name": ct["name"]} for ct in CLUE_TYPES],
            "severities": SEVERITY_LEVELS,
            "statuses": CLUE_STATUSES,
            "regions": REGIONS,
        },
    }


# ============ 3. 线索详情 ============

def get_clue_detail(clue_id: str):
    """单条线索完整详情"""
    ct = random.choice(CLUE_TYPES)
    sev = random.choice(SEVERITY_LEVELS)
    stat = random.choice(CLUE_STATUSES)
    brand = random.choice(BRANDS)
    ent = random.choice(ENTERPRISES)
    reg = random.choice(REGIONS)
    plate = _gen_plate()

    # 车辆信息
    vehicle_info = {
        "plate_no": plate,
        "vin": _gen_vin(),
        "brand": brand,
        "emission_standard": random.choice(["国三", "国四", "国五"]),
        "fuel_type": "柴油",
        "vehicle_type": random.choice(["重型货车", "中型货车", "重型牵引车"]),
        "enterprise": ent,
        "region": reg,
        "register_date": f"{random.randint(2012, 2020)}-{random.randint(1,12):02d}-{random.randint(1,28):02d}",
        "engine_brand": random.choice(["潍柴", "玉柴", "锡柴", "康明斯"]),
    }

    # 异常证据（根据线索类型生成不同数据）
    days_30 = [(datetime.now() - timedelta(days=29-i)).strftime("%m-%d") for i in range(30)]

    if ct["id"] == "scr_removal":
        evidence = {
            "type": "scr",
            "nox_factor_series": {"dates": days_30, "values": _gen_time_series(30, 8.5, 0.05, 0.15), "threshold": 7.0, "label": "NOx排放因子 (g/kWh)"},
            "urea_series": {"dates": days_30, "values": _gen_time_series(30, 0.1, 0, 0.5), "threshold": 2.0, "label": "尿素消耗 (L/100km)"},
            "peer_avg_nox": 3.2,
            "peer_avg_urea": 4.5,
        }
    elif ct["id"] == "dpf_removal":
        evidence = {
            "type": "dpf",
            "pressure_series": {"dates": days_30, "values": _gen_time_series(30, 0.3, 0, 0.8), "threshold": 3.0, "label": "DPF压差 (kPa)"},
            "regen_count": random.randint(0, 2),
            "peer_avg_pressure": 8.5,
        }
    elif ct["id"] == "urea_abnormal":
        evidence = {
            "type": "urea",
            "urea_series": {"dates": days_30, "values": _gen_time_series(30, 1.2, 0, 0.3), "threshold": 2.0, "label": "尿素消耗 (L/100km)"},
            "conversion_series": {"dates": days_30, "values": _gen_time_series(30, 25, 0, 0.2), "threshold": 60, "label": "NOx转化率 (%)"},
            "theoretical_urea": 4.8,
        }
    elif ct["id"] == "obd_tamper":
        evidence = {
            "type": "obd",
            "upload_rate_series": {"dates": days_30, "values": _gen_time_series(30, 15, 0, 0.5), "threshold": 80, "label": "数据上传率 (%)"},
            "missing_params": ["NOx浓度", "SCR入口温度", "尿素液位", "DPF压差"],
        }
    else:
        evidence = {
            "type": "comprehensive",
            "score_series": {"dates": days_30, "values": _gen_time_series(30, 78, 0.3, 0.08), "threshold": 60, "label": "综合评分"},
            "sub_scores": {"NOx": round(_noise(82), 1), "PM": round(_noise(75), 1), "SCR": round(_noise(85), 1), "DPF": round(_noise(70), 1)},
        }

    # 处置记录时间轴
    base_time = datetime.now() - timedelta(days=random.randint(3, 30))
    timeline = [
        {"time": base_time.strftime("%Y-%m-%d %H:%M"), "action": "系统自动生成线索", "operator": "系统", "note": ct["desc"]},
    ]
    if stat["id"] not in ["pending"]:
        t2 = base_time + timedelta(hours=random.randint(1, 8))
        timeline.append({"time": t2.strftime("%Y-%m-%d %H:%M"), "action": "初筛通过", "operator": "系统", "note": "异常指标持续超阈值"})
        t3 = t2 + timedelta(hours=random.randint(1, 24))
        enforcer = random.choice(ENFORCERS)
        timeline.append({"time": t3.strftime("%Y-%m-%d %H:%M"), "action": f"分配给{enforcer}", "operator": "管理员", "note": ""})
    if stat["id"] in ["processing", "confirmed", "cleared", "closed"]:
        t4 = base_time + timedelta(days=random.randint(1, 5))
        timeline.append({"time": t4.strftime("%Y-%m-%d %H:%M"), "action": "现场查验", "operator": random.choice(ENFORCERS), "note": "到企业现场检查车辆"})
    if stat["id"] in ["confirmed", "closed"]:
        t5 = base_time + timedelta(days=random.randint(3, 10))
        timeline.append({"time": t5.strftime("%Y-%m-%d %H:%M"), "action": "确认违规", "operator": random.choice(ENFORCERS), "note": "经查验确认SCR后处理系统异常"})
    if stat["id"] == "closed":
        t6 = base_time + timedelta(days=random.randint(5, 15))
        timeline.append({"time": t6.strftime("%Y-%m-%d %H:%M"), "action": "线索关闭", "operator": "管理员", "note": "已完成处置，企业已整改"})

    return {
        "clue_id": clue_id,
        "clue_type": ct["name"],
        "clue_type_id": ct["id"],
        "clue_type_color": ct["color"],
        "severity": sev["name"],
        "severity_color": sev["color"],
        "status": stat["name"],
        "status_id": stat["id"],
        "status_color": stat["color"],
        "vehicle": vehicle_info,
        "evidence": evidence,
        "timeline": timeline,
    }


# ============ 4. 预警规则 ============

def get_clue_rules():
    """预警规则列表"""
    rules = [
        {
            "id": 1, "name": "疑似SCR拆除检测",
            "trigger": "连续7天 NOx排放因子 > 7 g/kWh 且 尿素消耗 < 0.5 L/100km",
            "severity": "高", "scope": "国三、国四柴油车",
            "enabled": True, "recent_triggers": random.randint(12, 45),
            "conditions": [
                {"param": "nox_emission_factor", "op": ">", "value": 7, "unit": "g/kWh", "duration_days": 7},
                {"param": "urea_consumption", "op": "<", "value": 0.5, "unit": "L/100km", "duration_days": 7},
            ],
        },
        {
            "id": 2, "name": "尿素掺水/替代检测",
            "trigger": "尿素消耗量 > 1 L/100km 但 NOx转化率 < 30%",
            "severity": "中", "scope": "国四、国五柴油车",
            "enabled": True, "recent_triggers": random.randint(8, 30),
            "conditions": [
                {"param": "urea_consumption", "op": ">", "value": 1.0, "unit": "L/100km", "duration_days": 5},
                {"param": "nox_conversion_rate", "op": "<", "value": 30, "unit": "%", "duration_days": 5},
            ],
        },
        {
            "id": 3, "name": "DPF拆除/失效检测",
            "trigger": "DPF压差持续 < 1 kPa 且连续30天无再生记录",
            "severity": "高", "scope": "国四及以上柴油车",
            "enabled": True, "recent_triggers": random.randint(5, 25),
            "conditions": [
                {"param": "dpf_pressure_diff", "op": "<", "value": 1.0, "unit": "kPa", "duration_days": 14},
                {"param": "dpf_regen_count", "op": "==", "value": 0, "unit": "次/30天", "duration_days": 30},
            ],
        },
        {
            "id": 4, "name": "OBD数据篡改/屏蔽",
            "trigger": "关键数据流缺失率 > 80% 持续7天 或 数值完全不变超5天",
            "severity": "中", "scope": "所有在线监控车辆",
            "enabled": True, "recent_triggers": random.randint(3, 18),
            "conditions": [
                {"param": "data_upload_rate", "op": "<", "value": 20, "unit": "%", "duration_days": 7},
            ],
        },
        {
            "id": 5, "name": "综合高排放判定",
            "trigger": "NOx+PM+SCR+DPF 四项加权评分 > 60分",
            "severity": "低", "scope": "全量柴油车",
            "enabled": True, "recent_triggers": random.randint(15, 55),
            "conditions": [
                {"param": "composite_score", "op": ">", "value": 60, "unit": "分", "duration_days": 3},
            ],
        },
    ]
    return {"rules": rules, "total": len(rules)}


# ============ 5. 执法效果统计 ============

def get_enforcement_stats():
    """执法效果统计"""
    total_clues = random.randint(2800, 4500)
    total_confirmed = int(total_clues * random.uniform(0.55, 0.72))
    hit_rate = round(total_confirmed / total_clues * 100, 1)
    total_nox = round(_noise(285), 1)
    total_co2 = round(_noise(1250), 0)
    total_fine = round(_noise(380), 1)

    # 月度趋势
    months = [f"2025-{m:02d}" for m in range(1, 13)]
    monthly_clues = [random.randint(180, 420) for _ in months]
    monthly_confirmed = [int(c * random.uniform(0.5, 0.75)) for c in monthly_clues]
    monthly_fines = [random.randint(15, 55) for _ in months]

    # 执法人员绩效
    enforcer_perf = []
    for name in ENFORCERS:
        handled = random.randint(25, 120)
        confirmed = int(handled * random.uniform(0.5, 0.8))
        avg_hours = round(random.uniform(12, 72), 1)
        enforcer_perf.append({
            "name": name,
            "handled": handled,
            "confirmed": confirmed,
            "hit_rate": round(confirmed / max(handled, 1) * 100, 1),
            "avg_process_hours": avg_hours,
        })
    enforcer_perf.sort(key=lambda x: x["hit_rate"], reverse=True)

    # 线索类型查实率对比
    type_hit_rates = []
    for ct in CLUE_TYPES:
        rate = round(random.uniform(0.45, 0.85) * 100, 1)
        type_hit_rates.append({"name": ct["name"], "hit_rate": rate, "color": ct["color"]})
    type_hit_rates.sort(key=lambda x: x["hit_rate"], reverse=True)

    return {
        "kpi": {
            "total_clues": total_clues,
            "total_confirmed": total_confirmed,
            "hit_rate": hit_rate,
            "nox_saved": total_nox,
            "co2_saved": int(total_co2),
            "total_fine": total_fine,
        },
        "monthly": {
            "months": months,
            "clues": monthly_clues,
            "confirmed": monthly_confirmed,
            "fines": monthly_fines,
        },
        "enforcer_perf": enforcer_perf,
        "type_hit_rates": type_hit_rates,
    }
