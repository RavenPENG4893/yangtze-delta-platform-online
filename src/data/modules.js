// 平台6大一级模块
export const platformModules = [
  {
    id: 'digital-traffic',
    name: '数字交通',
    path: '/digital-traffic',
    children: [
      { id: 'motor-vehicle', name: '机动车' },
      { id: 'non-road', name: '非道机械' },
      { id: 'ship', name: '船舶' },
      { id: 'aircraft', name: '飞机' },
      { id: 'railway', name: '铁路机车' },
      { id: 'oil', name: '油品' },
      { id: 'energy-facility', name: '补能设施' },
    ],
  },
  {
    id: 'carbon-pollution',
    name: '碳污表征',
    path: '/carbon-pollution',
    children: [
      { id: 'motor-vehicle', name: '机动车' },
      { id: 'non-road', name: '非道机械' },
      { id: 'ship', name: '船舶' },
      { id: 'aircraft', name: '飞机' },
      { id: 'railway', name: '铁路机车' },
    ],
  },
  {
    id: 'environment',
    name: '环境评估',
    path: '/environment',
    children: [
      { id: 'motor-vehicle', name: '机动车' },
      { id: 'non-road', name: '非道机械' },
      { id: 'ship', name: '船舶' },
      { id: 'aircraft', name: '飞机' },
      { id: 'railway', name: '铁路机车' },
    ],
  },
  {
    id: 'smart-scene',
    name: '智慧场景',
    path: '/smart-scene',
    children: [
      { id: 'motor-vehicle', name: '机动车' },
      { id: 'non-road', name: '非道机械' },
      { id: 'ship', name: '船舶' },
      { id: 'aircraft', name: '飞机' },
      { id: 'railway', name: '铁路机车' },
      { id: 'gas-station', name: '加油站' },
      { id: 'comprehensive', name: '综合板块' },
    ],
  },
  {
    id: 'clue-push',
    name: '线索推送',
    path: '/clue-push',
    children: [
      { id: 'motor-vehicle', name: '机动车' },
      { id: 'non-road', name: '非道机械' },
      { id: 'ship', name: '船舶' },
      { id: 'aircraft', name: '飞机' },
      { id: 'railway', name: '铁路机车' },
    ],
  },
  {
    id: 'smart-office',
    name: '智能办公',
    path: '/smart-office',
    children: [
      { id: 'motor-vehicle', name: '机动车' },
      { id: 'non-road', name: '非道机械' },
      { id: 'ship', name: '船舶' },
      { id: 'aircraft', name: '飞机' },
      { id: 'railway', name: '铁路机车' },
    ],
  },
];

// 数字交通 - 机动车侧边栏菜单
export const motorVehicleMenu = [
  { id: 'all', name: '全量', children: [{ id: 'fleet-structure', name: '车队结构', dataType: 'all-fleet' }, { id: 'activity-level', name: '活动水平', dataType: 'all-activity' }] },
  { id: 'diesel', name: '柴油车', children: [{ id: 'diesel-fleet', name: '车队结构', dataType: 'diesel-fleet' }, { id: 'diesel-activity', name: '活动水平', dataType: 'diesel-activity' }] },
  { id: 'gasoline', name: '汽油车', children: [{ id: 'gasoline-fleet', name: '车队结构', dataType: 'gasoline-fleet' }, { id: 'gasoline-activity', name: '活动水平', dataType: 'gasoline-activity' }] },
  { id: 'new-energy', name: '新能源车', children: [{ id: 'ne-fleet', name: '车队结构', dataType: 'ne-fleet' }, { id: 'ne-activity', name: '活动水平', dataType: 'ne-activity' }] },
  { id: 'other-power', name: '其他动力', children: [{ id: 'other-fleet', name: '车队结构', dataType: 'other-fleet' }, { id: 'other-activity', name: '活动水平', dataType: 'other-activity' }] },
  { id: 'energy-stats-menu', name: '能源结构统计', children: [{ id: 'energy-stats', name: '能源结构统计', dataType: 'energy-stats' }] },
  { id: 'enterprise-stats-menu', name: '重点企业统计', children: [{ id: 'enterprise-stats', name: '重点企业统计', dataType: 'enterprise-stats' }] },
];

// 智慧场景 - 侧边栏菜单
export const smartSceneMenu = [
  {
    id: 'emission-management',
    name: '车辆排放管理',
    icon: 'emissionManagement',
    children: [
      { id: 'scr-analysis', name: 'SCR异常运行分析' },
      { id: 'dpf-analysis', name: 'DPF异常运行分析' },
      { id: 'fault-analysis', name: '故障综合分析' },
      { id: 'high-emission', name: '高排放车辆综合分析' },
      { id: 'clean-vehicle', name: '清洁车辆分析' },
    ],
  },
  { id: 'usage-scene', name: '车辆使用场景', icon: 'usageScene', children: [] },
  { id: 'od-analysis', name: '车辆OD分析', icon: 'odAnalysis', children: [] },
  { id: 'grid-analysis', name: '车辆运行网格分析', icon: 'gridAnalysis', children: [] },
];

// SCR分析Tab配置
export const scrAnalysisTabs = [
  { id: 'nox-emission-factor', name: 'NOx排放因子', hasFeatureProblem: false },
  { id: 'nox-conversion', name: 'NOx转化率', hasFeatureProblem: true },
  { id: 'nox-map', name: 'NOxMAP', hasFeatureProblem: false, hasSubTabs: true, subTabs: ['车辆品牌', '发动机品牌', '排放标准', '车辆类型'] },
  { id: 'nox-distribution', name: 'NOx分布', hasFeatureProblem: true, hasSubTabs: true, subTabs: ['车辆品牌', '发动机品牌'] },
  { id: 'urea-consumption', name: '尿素消耗特征', hasFeatureProblem: true, hasSubTabs: true, subTabs: ['车辆品牌', '发动机品牌'] },
  { id: 'dtc', name: 'DTC', hasFeatureProblem: false },
];

// DPF分析配置
export const dpfConfig = {
  hasFeatureProblem: true,
  feature: { hasSubTabs: true, subTabs: ['车辆品牌', '发动机品牌'] },
  problem: { hasSubTabs: false },
};

// 图表维度分类选项
export const chartTypes = ['排放标准', '车辆业态', '车龄分布', '车辆吨位', '车辆品牌'];

// 车辆/发动机品牌等基础数据
export const vehicleBrands = ['全部', '解放', '东风', '重汽', '陕汽', '福田', '江淮', '红岩', '华菱', '大运'];
export const engineBrands = ['全部', '潍柴', '玉柴', '锡柴', '康明斯', '上柴', '云内', '朝柴', '全柴'];
export const vehicleTypes = ['全部', '重型货车', '中型货车', '轻型货车', '重型牵引车', '中型牵引车'];
export const emissionStandards = ['全部', '国三', '国四', '国五', '国六a', '国六b'];
export const businessTypes = ['全部', '集卡运输', '渣土运输', '市容绿化', '快递物流', '汽车物流', '化工运输', '其他'];
export const transportEnterprises = ['顺丰物流', '德邦快递', '京东物流', '中通快运', '圆通速递', '韵达快运', '申通快递', '百世快递', '安能物流', '壹米滴答'];

// 碳污表征 - 侧边栏菜单
export const carbonPollutionMenu = [
  {
    id: 'carbon-overview',
    name: '碳污总览',
    icon: 'carbonOverview',
    children: [],
  },
  {
    id: 'carbon-analysis',
    name: '碳排放分析',
    icon: 'carbonAnalysis',
    children: [],
  },
  {
    id: 'pollution-analysis',
    name: '污染物排放分析',
    icon: 'pollutionAnalysis',
    children: [],
  },
  {
    id: 'synergy-analysis',
    name: '协同分析',
    icon: 'synergyAnalysis',
    children: [],
  },
];

// 碳排放分析维度切换选项
export const carbonDimensions = [
  { id: 'emission_standard', name: '排放标准' },
  { id: 'fuel_type', name: '能源类型' },
  { id: 'business_type', name: '车辆业态' },
];

// 线索推送 - 侧边栏菜单
export const cluePushMenu = [
  { id: 'clue-overview', name: '线索总览', icon: 'clueOverview', children: [] },
  { id: 'clue-list', name: '线索列表', icon: 'clueList', children: [] },
  { id: 'clue-rules', name: '预警规则配置', icon: 'clueRules', children: [] },
  { id: 'enforcement-stats', name: '执法效果统计', icon: 'enforcementStats', children: [] },
];

// 环境评估 - 侧边栏菜单
export const environmentMenu = [
  { id: 'env-overview', name: '环境质量总览', children: [] },
  { id: 'source-contribution', name: '源贡献分析', children: [] },
  { id: 'scenario-assessment', name: '情景评估', children: [] },
  { id: 'compliance-analysis', name: '达标分析', children: [] },
  { id: 'report-generator', name: '评估报告', children: [] },
];

// 智能办公 - 侧边栏菜单
export const smartOfficeMenu = [
  { id: 'workbench', name: '工作台', children: [] },
  { id: 'task-management', name: '任务管理', children: [] },
  { id: 'data-management', name: '数据管理', children: [] },
  { id: 'notification-center', name: '通知中心', children: [] },
  { id: 'system-log', name: '系统日志', children: [] },
];
