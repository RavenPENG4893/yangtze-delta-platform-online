"""
智慧场景数据服务
SCR异常分析、DPF异常分析、NOx排放因子等
"""
import math
import random

VEHICLE_BRANDS = ["解放", "东风", "重汽", "陕汽", "福田", "江淮", "红岩", "华菱", "大运"]
ENGINE_BRANDS = ["潍柴", "玉柴", "锡柴", "康明斯", "上柴", "云内", "朝柴", "全柴"]


def get_nox_boxplot(axis_type: str = "vehicle", metric: str = "emission_factor") -> dict:
    """
    NOx排放因子/转化率 箱线图
    axis_type: vehicle(车辆品牌) / engine(发动机品牌)
    metric: emission_factor / conversion_rate
    """
    brands = VEHICLE_BRANDS if axis_type == "vehicle" else ENGINE_BRANDS
    y_label = "NOx排放因子 (g/kWh)" if metric == "emission_factor" else "NOx转化率 (%)"

    box_data = []
    for idx, brand in enumerate(brands):
        if metric == "emission_factor":
            # NOx排放因子：大牌通常更低（排放控制更好）
            base = 3.2 - idx * 0.15 + random.uniform(-0.2, 0.2)
            spread = 0.6 + idx * 0.05
        else:
            # NOx转化率：优质品牌转化率更高
            base = 82 - idx * 2 + random.uniform(-2, 2)
            spread = 5 + idx * 0.5

        min_val = max(0.3 if metric == "emission_factor" else 50, base - spread * 1.5 + random.uniform(-0.2, 0.2))
        q1 = min_val + spread * 0.4 + random.uniform(-0.1, 0.1)
        median = q1 + spread * 0.3 + random.uniform(-0.1, 0.1)
        q3 = median + spread * 0.3 + random.uniform(-0.1, 0.1)
        max_val = q3 + spread * 0.5 + random.uniform(-0.1, 0.1)

        box_data.append([
            idx,
            round(min_val, 2), round(q1, 2), round(median, 2),
            round(q3, 2), round(max_val, 2),
        ])

    return {"categories": brands, "boxData": box_data, "yAxisLabel": y_label}


def get_nox_trend(axis_type: str = "vehicle", metric: str = "emission_factor") -> dict:
    """
    NOx排放因子/转化率 按型式认证年份趋势
    """
    years = [str(y) for y in range(2018, 2025)]
    brands = (VEHICLE_BRANDS if axis_type == "vehicle" else ENGINE_BRANDS)[:5]
    y_label = "NOx排放因子 (g/kWh)" if metric == "emission_factor" else "NOx转化率 (%)"

    series = []
    for idx, brand in enumerate(brands):
        data = []
        for j, _ in enumerate(years):
            if metric == "emission_factor":
                # 排放因子逐年下降趋势（技术进步）
                val = 3.5 - idx * 0.2 - j * 0.15 + random.uniform(-0.2, 0.2)
                val = max(0.5, val)
            else:
                # 转化率逐年上升
                val = 70 + idx * 1.5 + j * 2 + random.uniform(-2, 2)
                val = min(98, val)
            data.append(f"{val:.2f}")
        series.append({"name": brand, "data": data})

    return {"xData": years, "series": series, "yAxisLabel": y_label}


def get_nox_heatmap(sub_tab: str = "车辆品牌") -> dict:
    """
    NOx MAP热力图 - 转速×扭矩的NOx浓度分布
    """
    x_data = ["600", "800", "1000", "1200", "1400", "1600", "1800", "2000", "2200"]
    y_data = ["100", "200", "300", "400", "500", "600", "700", "800"]
    heat_data = []

    for i in range(len(x_data)):
        for j in range(len(y_data)):
            # 高转速+高扭矩区域NOx最高（真实工况规律）
            rpm_factor = (i + 1) / len(x_data)
            torque_factor = (j + 1) / len(y_data)
            base = 200 + rpm_factor * 600 + torque_factor * 300
            # 中高转速区域有峰值
            peak = 200 * math.exp(-((rpm_factor - 0.6) ** 2) / 0.1)
            val = int(base + peak + random.uniform(-50, 50))
            val = max(0, min(1200, val))
            heat_data.append([i, j, val])

    return {"xData": x_data, "yData": y_data, "heatData": heat_data}


def get_dpf_density(sub_tab: str = "车辆品牌") -> dict:
    """DPF压差核密度分布"""
    brands = ["东风", "解放", "陕汽", "重汽", "福田"]
    series = []
    for idx, name in enumerate(brands):
        peak = 5 + idx * 2
        sigma = 2 + idx * 0.3
        data = []
        x = 0
        while x <= 20:
            y = math.exp(-((x - peak) ** 2) / (2 * sigma ** 2)) * (0.3 - idx * 0.03)
            data.append([x, round(max(0, y), 4)])
            x += 0.5
        series.append({"name": name, "data": data})
    return {"series": series}


def get_nox_distribution_table(sub_tab: str = "车辆品牌") -> dict:
    """NOx分布表格 - 企业维度超标统计"""
    enterprises = ["顺丰物流", "德邦快递", "京东物流", "中通快运", "圆通速递",
                    "韵达快运", "申通快递", "百世快递", "安能物流", "壹米滴答"]
    columns = ["企业名称", "轻度(1-15x)", "中度(15-30x)", "重度(>30x)", "超标总数"]
    data = []
    for name in enterprises:
        light = random.randint(5, 30)
        medium = random.randint(3, 20)
        severe = random.randint(1, 10)
        data.append([name, light, medium, severe, light + medium + severe])
    return {"columns": columns, "data": data}


def get_urea_consumption(sub_tab: str = "车辆品牌") -> dict:
    """尿素消耗特征箱线图"""
    return get_nox_boxplot(
        axis_type="vehicle" if sub_tab == "车辆品牌" else "engine",
        metric="emission_factor",
    )


def get_dpf_problem_table() -> dict:
    """DPF问题统计表"""
    enterprises = ["顺丰物流", "德邦快递", "京东物流", "中通快运", "圆通速递",
                    "韵达快运", "申通快递", "百世快递", "安能物流", "壹米滴答"]
    columns = ["企业名称", "DPF数据缺失", "DPF平均值过高", "DPF再生频率低", "DPF再生频率高"]
    data = []
    for name in enterprises:
        data.append([
            name,
            random.randint(0, 20),
            random.randint(0, 15),
            random.randint(0, 10),
            random.randint(0, 8),
        ])
    return {"columns": columns, "data": data}
