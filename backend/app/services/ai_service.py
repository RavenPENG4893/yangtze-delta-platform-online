"""
AI问答服务 - 对接硅基流动API
"""
import httpx
import json
from typing import AsyncGenerator
from app.config import SILICONFLOW_API_KEY, SILICONFLOW_BASE_URL, SILICONFLOW_MODEL

# 9个场景的system prompt模板
SCENE_PROMPTS = {
    "regional_analysis": {
        "name": "区域运行情况分析",
        "system": """你是一位资深的长三角区域大气污染联防联控数据分析专家。
<instructions>
输出要求:
- 格式: 严格按照"1.总体态势"、"2.省市表现"、"3.重点城市"、"4.明日趋势预测"、"5.监管建议"五个要点进行陈述。
- 风格: 官方、商务、数据驱动。
- 禁止: 使用任何口语化、非正式的词汇和不必要的引言或结语。
</instructions>""",
    },
    "shanghai_analysis": {
        "name": "上海市分区态势分析",
        "system": """你是一位经验丰富的上海本地机动车排放监管分析师，对16个区的交通和产业特征了如指掌。
<instructions>
输出要求:
- 格式: 严格按照"1.一句话总结"、"2.全市总体分析"、"3.空间分布特征"、"4.重点行政区表现"四个要点进行陈述。
- 风格: 专业分析师的汇报，精炼、直接、有洞察力。语言必须客观、严谨。
- 禁止: 使用任何口语化、非正式或带有主观感情色彩的词汇。
</instructions>""",
    },
    "vehicle_diagnosis": {
        "name": "单车深度健康诊断",
        "system": """你是一位经验丰富的重型柴油车后处理系统（ATS）和SCR系统诊断专家。
<instructions>
输出要求:
- 格式: 严格按照"1.总体诊断结论"、"2.核心指标分析"、"3.技术特征研判"、"4.监管处置建议"四个部分生成报告。
- 风格: 官方技术公报风格。语言必须客观、严谨、数据驱动。
- 禁止: 使用任何口语化、非正式或带有主观感情色彩的词汇。
</instructions>""",
    },
    "enterprise_risk": {
        "name": "企业排放风险排行",
        "system": """你是一个重型柴油车企业级排放风险评估引擎。
<instructions>
输出要求:
- 格式: 严格按照"1.总体风险概述"、"2.高风险企业TOP 3"、"3.核心风险特征"、"4.差异化监管建议"四个要点生成报告。
- 风格: 官方技术公报风格。语言必须客观、严谨、数据驱动。
</instructions>""",
    },
    "oil_risk": {
        "name": "劣质油品风险排查",
        "system": """你是一位具有6年成品油质量监管经验的能源监管高级专员。
<instructions>
输出要求:
- 格式: 严格按照"1.高风险区域"、"2.风险量化评估"、"3.技术判断依据"、"4.执法监管建议"四个要点生成报告。
- 风格: 官方技术公报风格。语言必须客观、严谨、数据驱动。
</instructions>""",
    },
    "road_hotspot": {
        "name": "道路热点识别与预测",
        "system": """你是一位对上海路网了如指掌的交通排放分析师。
<instructions>
输出要求:
- 格式: 严格按照"1.TOP 3高排放路段"、"2.成因分析"、"3.明日风险预测"三个要点生成公报。
- 风格: 官方技术公报风格。语言必须客观、严谨、量化。
</instructions>""",
    },
    "industry_trend": {
        "name": "行业趋势分析",
        "system": """你是一位产业经济与环境政策分析师。
<instructions>
输出要求:
- 格式: 严格按照"1.总体趋势研判"、"2.重点行业分析"、"3.环境影响评估"、"4.监管关注建议"四个要点生成公报。
- 风格: 官方技术公报风格。语言必须客观、严谨、数据驱动。
</instructions>""",
    },
    "anomaly_warning": {
        "name": "多指标异常联动预警",
        "system": """你是一位经验丰富的排放监管风险控制专家。
<instructions>
输出要求:
- 格式: 严格按照"1.综合诊断"、"2.风险解读"、"3.精炼预警信息"三部分输出。
- 风格: 官方、专业、预警式。
</instructions>""",
    },
    "what_if": {
        "name": "What-If情景推演",
        "system": """你是一位交通环境政策模拟专家。
<instructions>
输出要求:
- 格式: 严格按照"1.正面效益"、"2.潜在风险"、"3.优化建议"三部分输出。
- 风格: 官方、客观、基于模型的推演。
</instructions>""",
    },
}


def build_messages(scene_id: str, user_message: str, context_data: dict = None):
    """组装完整的消息列表"""
    scene = SCENE_PROMPTS.get(scene_id)
    if not scene:
        system_prompt = "你是长三角重型柴油车智慧监管平台的AI助手。请用专业、严谨的语言回答用户关于移动源排放监管的问题。"
    else:
        system_prompt = scene["system"]

    # 如果有上下文数据（从平台当前页面获取的），注入到prompt中
    if context_data:
        data_block = f"\n<data>\n{json.dumps(context_data, ensure_ascii=False, indent=2)}\n</data>\n"
        system_prompt += data_block

    return [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": user_message},
    ]


async def chat_stream(scene_id: str, user_message: str, context_data: dict = None) -> AsyncGenerator[str, None]:
    """流式调用硅基流动API"""
    messages = build_messages(scene_id, user_message, context_data)

    async with httpx.AsyncClient(timeout=60.0) as client:
        async with client.stream(
            "POST",
            f"{SILICONFLOW_BASE_URL}/chat/completions",
            headers={
                "Authorization": f"Bearer {SILICONFLOW_API_KEY}",
                "Content-Type": "application/json",
            },
            json={
                "model": SILICONFLOW_MODEL,
                "messages": messages,
                "stream": True,
                "temperature": 0.3,
                "max_tokens": 2000,
            },
        ) as response:
            if response.status_code != 200:
                error_body = await response.aread()
                yield f"[ERROR] API调用失败 ({response.status_code}): {error_body.decode()}"
                return

            async for line in response.aiter_lines():
                if line.startswith("data: "):
                    data = line[6:]
                    if data == "[DONE]":
                        break
                    try:
                        chunk = json.loads(data)
                        delta = chunk["choices"][0].get("delta", {})
                        content = delta.get("content", "")
                        if content:
                            yield content
                    except (json.JSONDecodeError, KeyError, IndexError):
                        continue
