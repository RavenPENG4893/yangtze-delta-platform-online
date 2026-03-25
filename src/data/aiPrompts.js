/**
 * AI问答场景配置
 * 每个场景有：id、名称、描述、预设问题示例、对应的平台模块
 */
export const aiScenes = [
  {
    id: 'regional_analysis',
    name: '区域运行分析',
    desc: '分析长三角区域重型柴油车运行和排放总体情况',
    module: 'digital-traffic',
    examples: [
      '昨天区域重型柴油车运行、排放总体情况如何？',
      '哪些城市上升/下降明显？',
      '哪些城市国四/电动车运行比例最高？',
    ],
  },
  {
    id: 'shanghai_analysis',
    name: '上海分区分析',
    desc: '分析上海市各区重型柴油车运行情况',
    module: 'digital-traffic',
    examples: [
      '昨天上海市重型柴油车运行情况如何？',
      '外高桥港区情况怎样？',
      '哪些区上升/下降明显？',
    ],
  },
  {
    id: 'vehicle_diagnosis',
    name: '单车健康诊断',
    desc: '对具体车辆进行排放系统深度诊断',
    module: 'smart-scene',
    examples: [
      '诊断一下车辆沪FR7212的排放情况',
      '这辆车的SCR系统是否存在异常？',
    ],
  },
  {
    id: 'enterprise_risk',
    name: '企业风险排行',
    desc: '评估各企业车辆排放风险等级',
    module: 'clue-push',
    examples: [
      '哪些企业的车辆存在严重排放问题？',
      '生成今日企业排放风险排行榜',
    ],
  },
  {
    id: 'oil_risk',
    name: '油品风险排查',
    desc: '识别劣质油品高风险区域',
    module: 'digital-traffic',
    examples: [
      '哪里的流动加油站最集中？',
      '哪些区域的劣质油品风险最高？',
    ],
  },
  {
    id: 'road_hotspot',
    name: '道路热点分析',
    desc: '识别高排放路段并预测明日风险',
    module: 'smart-scene',
    examples: [
      '昨日全市排放强度最高的道路是哪些？',
      '预测明天哪里排放会最高？',
    ],
  },
  {
    id: 'industry_trend',
    name: '行业趋势分析',
    desc: '分析重点行业用车趋势和环境影响',
    module: 'carbon-pollution',
    examples: [
      '哪些行业用车上升明显？',
      '哪些物流企业的车辆存在排放问题？',
    ],
  },
  {
    id: 'anomaly_warning',
    name: '异常联动预警',
    desc: '多指标联合判断车辆风险',
    module: 'clue-push',
    examples: [
      '这辆车DPF压差升高+油耗增加+尿素减少，是否有风险？',
      '综合判断沪E12345是否存在重大隐患',
    ],
  },
  {
    id: 'what_if',
    name: '情景推演',
    desc: '模拟政策实施的效果预测',
    module: 'environment',
    examples: [
      '如果在外高桥对国四车实施早高峰限行，会怎样？',
      '推演新能源替代率提升到30%的减排效果',
    ],
  },
];
