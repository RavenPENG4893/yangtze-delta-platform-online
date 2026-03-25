/**
 * 各交通源类型的专属侧边栏菜单配置
 * 
 * 设计原则（以上海环科院研究视角）：
 * 1. 每种交通源都有"全量→分类→统计"的层级结构
 * 2. 分类维度因交通源特性不同而不同（如船舶按船型、飞机按航空类型）
 * 3. 每个分类下都有"结构"+"活动水平"两个分析视角
 * 4. 底部有汇总统计类入口
 */

// ============ 数字交通 模块的子模块菜单 ============

/** 非道路移动机械 */
export const nonRoadMenuDT = [
  { id: 'all', name: '全量', children: [{ id: 'fleet-structure', name: '装备结构', dataType: 'all-fleet' }, { id: 'activity-level', name: '活动水平', dataType: 'all-activity' }] },
  { id: 'construction', name: '工程机械', children: [{ id: 'construction-fleet', name: '装备结构', dataType: 'diesel-fleet' }, { id: 'construction-activity', name: '活动水平', dataType: 'diesel-activity' }] },
  { id: 'agriculture', name: '农业机械', children: [{ id: 'agriculture-fleet', name: '装备结构', dataType: 'gasoline-fleet' }, { id: 'agriculture-activity', name: '活动水平', dataType: 'gasoline-activity' }] },
  { id: 'port-equip', name: '港口机械', children: [{ id: 'port-fleet', name: '装备结构', dataType: 'ne-fleet' }, { id: 'port-activity', name: '活动水平', dataType: 'ne-activity' }] },
  { id: 'industrial', name: '工业机械', children: [{ id: 'industrial-fleet', name: '装备结构', dataType: 'other-fleet' }, { id: 'industrial-activity', name: '活动水平', dataType: 'other-activity' }] },
  { id: 'ground-support', name: '机场地勤设备', children: [{ id: 'gs-fleet', name: '装备结构', dataType: 'other-fleet' }, { id: 'gs-activity', name: '活动水平', dataType: 'other-activity' }] },
  { id: 'energy-stats-menu', name: '能源结构统计', children: [{ id: 'energy-stats', name: '能源结构统计', dataType: 'energy-stats' }] },
  { id: 'enterprise-stats-menu', name: '重点工地统计', children: [{ id: 'enterprise-stats', name: '重点工地统计', dataType: 'enterprise-stats' }] },
];

/** 船舶 */
export const shipMenuDT = [
  { id: 'all', name: '全量', children: [{ id: 'fleet-structure', name: '船队结构', dataType: 'all-fleet' }, { id: 'activity-level', name: '活动水平', dataType: 'all-activity' }] },
  { id: 'bulk-carrier', name: '散货船', children: [{ id: 'bulk-fleet', name: '船队结构', dataType: 'diesel-fleet' }, { id: 'bulk-activity', name: '活动水平', dataType: 'diesel-activity' }] },
  { id: 'container-ship', name: '集装箱船', children: [{ id: 'container-fleet', name: '船队结构', dataType: 'gasoline-fleet' }, { id: 'container-activity', name: '活动水平', dataType: 'gasoline-activity' }] },
  { id: 'tanker', name: '油轮/化学品船', children: [{ id: 'tanker-fleet', name: '船队结构', dataType: 'ne-fleet' }, { id: 'tanker-activity', name: '活动水平', dataType: 'ne-activity' }] },
  { id: 'inland-vessel', name: '内河船', children: [{ id: 'inland-fleet', name: '船队结构', dataType: 'other-fleet' }, { id: 'inland-activity', name: '活动水平', dataType: 'other-activity' }] },
  { id: 'harbor-craft', name: '港作船/拖轮', children: [{ id: 'harbor-fleet', name: '船队结构', dataType: 'other-fleet' }, { id: 'harbor-activity', name: '活动水平', dataType: 'other-activity' }] },
  { id: 'energy-stats-menu', name: '燃料结构统计', children: [{ id: 'energy-stats', name: '燃料结构统计', dataType: 'energy-stats' }] },
  { id: 'enterprise-stats-menu', name: '重点港口统计', children: [{ id: 'enterprise-stats', name: '重点港口统计', dataType: 'enterprise-stats' }] },
];

/** 飞机 */
export const aircraftMenuDT = [
  { id: 'all', name: '全量', children: [{ id: 'fleet-structure', name: '机队结构', dataType: 'all-fleet' }, { id: 'activity-level', name: '活动水平', dataType: 'all-activity' }] },
  { id: 'civil-passenger', name: '民航客机', children: [{ id: 'civil-fleet', name: '机队结构', dataType: 'diesel-fleet' }, { id: 'civil-activity', name: '活动水平', dataType: 'diesel-activity' }] },
  { id: 'civil-cargo', name: '民航货机', children: [{ id: 'cargo-fleet', name: '机队结构', dataType: 'gasoline-fleet' }, { id: 'cargo-activity', name: '活动水平', dataType: 'gasoline-activity' }] },
  { id: 'general-aviation', name: '通用航空', children: [{ id: 'ga-fleet', name: '机队结构', dataType: 'ne-fleet' }, { id: 'ga-activity', name: '活动水平', dataType: 'ne-activity' }] },
  { id: 'energy-stats-menu', name: '燃油消耗统计', children: [{ id: 'energy-stats', name: '燃油消耗统计', dataType: 'energy-stats' }] },
  { id: 'enterprise-stats-menu', name: '重点机场统计', children: [{ id: 'enterprise-stats', name: '重点机场统计', dataType: 'enterprise-stats' }] },
];

/** 铁路机车 */
export const railwayMenuDT = [
  { id: 'all', name: '全量', children: [{ id: 'fleet-structure', name: '机车结构', dataType: 'all-fleet' }, { id: 'activity-level', name: '活动水平', dataType: 'all-activity' }] },
  { id: 'diesel-loco', name: '内燃机车', children: [{ id: 'diesel-loco-fleet', name: '机车结构', dataType: 'diesel-fleet' }, { id: 'diesel-loco-activity', name: '活动水平', dataType: 'diesel-activity' }] },
  { id: 'electric-loco', name: '电力机车', children: [{ id: 'elec-fleet', name: '机车结构', dataType: 'gasoline-fleet' }, { id: 'elec-activity', name: '活动水平', dataType: 'gasoline-activity' }] },
  { id: 'shunting-loco', name: '调车机车', children: [{ id: 'shunt-fleet', name: '机车结构', dataType: 'ne-fleet' }, { id: 'shunt-activity', name: '活动水平', dataType: 'ne-activity' }] },
  { id: 'emu', name: '动车组', children: [{ id: 'emu-fleet', name: '机车结构', dataType: 'other-fleet' }, { id: 'emu-activity', name: '活动水平', dataType: 'other-activity' }] },
  { id: 'energy-stats-menu', name: '能耗结构统计', children: [{ id: 'energy-stats', name: '能耗结构统计', dataType: 'energy-stats' }] },
  { id: 'enterprise-stats-menu', name: '重点线路统计', children: [{ id: 'enterprise-stats', name: '重点线路统计', dataType: 'enterprise-stats' }] },
];

/** 油品 */
export const oilMenuDT = [
  { id: 'all', name: '全量', children: [{ id: 'fleet-structure', name: '油品总览', dataType: 'all-fleet' }, { id: 'activity-level', name: '供应趋势', dataType: 'all-activity' }] },
  { id: 'vehicle-gasoline', name: '车用汽油', children: [{ id: 'vg-quality', name: '油品质量', dataType: 'diesel-fleet' }, { id: 'vg-supply', name: '供应分析', dataType: 'diesel-activity' }] },
  { id: 'vehicle-diesel', name: '车用柴油', children: [{ id: 'vd-quality', name: '油品质量', dataType: 'gasoline-fleet' }, { id: 'vd-supply', name: '供应分析', dataType: 'gasoline-activity' }] },
  { id: 'general-diesel', name: '普通柴油', children: [{ id: 'gd-quality', name: '油品质量', dataType: 'ne-fleet' }, { id: 'gd-supply', name: '供应分析', dataType: 'ne-activity' }] },
  { id: 'marine-fuel', name: '船用燃油', children: [{ id: 'mf-quality', name: '油品质量', dataType: 'other-fleet' }, { id: 'mf-supply', name: '供应分析', dataType: 'other-activity' }] },
  { id: 'jet-fuel', name: '航空煤油', children: [{ id: 'jf-quality', name: '油品质量', dataType: 'other-fleet' }, { id: 'jf-supply', name: '供应分析', dataType: 'other-activity' }] },
  { id: 'energy-stats-menu', name: '油品合规率统计', children: [{ id: 'energy-stats', name: '油品合规率统计', dataType: 'energy-stats' }] },
  { id: 'enterprise-stats-menu', name: '抽检记录', children: [{ id: 'enterprise-stats', name: '抽检记录', dataType: 'enterprise-stats' }] },
];

/** 补能设施 */
export const energyFacilityMenuDT = [
  { id: 'all', name: '全量', children: [{ id: 'fleet-structure', name: '设施总览', dataType: 'all-fleet' }, { id: 'activity-level', name: '运营趋势', dataType: 'all-activity' }] },
  { id: 'gas-station', name: '加油站', children: [{ id: 'gas-dist', name: '设施分布', dataType: 'diesel-fleet' }, { id: 'gas-ops', name: '运营分析', dataType: 'diesel-activity' }] },
  { id: 'charging-pile', name: '充电桩', children: [{ id: 'charge-dist', name: '设施分布', dataType: 'gasoline-fleet' }, { id: 'charge-ops', name: '运营分析', dataType: 'gasoline-activity' }] },
  { id: 'battery-swap', name: '换电站', children: [{ id: 'swap-dist', name: '设施分布', dataType: 'ne-fleet' }, { id: 'swap-ops', name: '运营分析', dataType: 'ne-activity' }] },
  { id: 'hydrogen', name: '加氢站', children: [{ id: 'h2-dist', name: '设施分布', dataType: 'other-fleet' }, { id: 'h2-ops', name: '运营分析', dataType: 'other-activity' }] },
  { id: 'lng-station', name: 'LNG加注站', children: [{ id: 'lng-dist', name: '设施分布', dataType: 'other-fleet' }, { id: 'lng-ops', name: '运营分析', dataType: 'other-activity' }] },
  { id: 'energy-stats-menu', name: '覆盖率统计', children: [{ id: 'energy-stats', name: '覆盖率统计', dataType: 'energy-stats' }] },
  { id: 'enterprise-stats-menu', name: '建设规划', children: [{ id: 'enterprise-stats', name: '建设规划', dataType: 'enterprise-stats' }] },
];

// ============ 图表维度也按交通源定制 ============

export const subModuleChartTypes = {
  'motor-vehicle': ['排放标准', '车辆业态', '车龄分布', '车辆吨位', '车辆品牌'],
  'non-road':      ['排放阶段', '机械类型', '功率段分布', '机龄分布', '设备品牌'],
  'ship':          ['排放等级', '船舶类型', '船龄分布', '吨位分布', '船籍分布'],
  'aircraft':      ['发动机类型', '机型分布', '机龄分布', '航线类型', '航空公司'],
  'railway':       ['动力类型', '机车型号', '机龄分布', '牵引吨位', '所属路局'],
  'oil':           ['油品标号', '硫含量等级', '供应商', '区域分布', '合规等级'],
  'energy-facility': ['设施类型', '建设年份', '运营状态', '功率等级', '运营商'],
};

// ============ 统一获取函数 ============

/** 根据 moduleId + subModuleId 获取对应侧边栏菜单 */
export function getSubModuleMenu(moduleId, subModuleId) {
  // 数字交通/碳污表征/智慧场景/线索推送共用同样的交通源分类菜单
  const menuMap = {
    'non-road': nonRoadMenuDT,
    'ship': shipMenuDT,
    'aircraft': aircraftMenuDT,
    'railway': railwayMenuDT,
    'oil': oilMenuDT,
    'energy-facility': energyFacilityMenuDT,
    'gas-station': energyFacilityMenuDT,      // 智慧场景中的加油站
    'comprehensive': nonRoadMenuDT,            // 综合板块暂复用
  };
  return menuMap[subModuleId] || null;
}

/** 子模块的中文名映射 */
export const subModuleLabels = {
  'motor-vehicle': '机动车',
  'non-road': '非道路移动机械',
  'ship': '船舶',
  'aircraft': '飞机',
  'railway': '铁路机车',
  'oil': '油品',
  'energy-facility': '补能设施',
  'gas-station': '加油站',
  'comprehensive': '综合板块',
};

// ============ 智慧场景 模块的子模块菜单 ============

/** 各交通源的排放治理技术名称映射 */
const _techMap = {
  '车辆':    { tech1: 'SCR异常运行分析',        tech2: 'DPF异常运行分析' },
  '非道机械': { tech1: '排放后处理系统分析',      tech2: '颗粒物捕集系统分析' },
  '船舶':    { tech1: 'SCR脱硝系统分析',        tech2: '废气洗涤塔分析' },
  '飞机':    { tech1: '发动机燃烧效率分析',      tech2: 'APU排放分析' },
  '机车':    { tech1: '尾气净化装置分析',        tech2: '颗粒捕集器分析' },
  '加油站':  { tech1: '油气回收系统分析',        tech2: '挥发性有机物控制分析' },
  '综合':    { tech1: '综合排放治理分析',        tech2: '综合颗粒物控制分析' },
};

function _smartSceneMenuFor(entity) {
  const tech = _techMap[entity] || _techMap['车辆'];
  return [
    {
      id: 'emission-management', name: `${entity}排放管理`, icon: 'emissionManagement',
      children: [
        { id: 'scr-analysis', name: tech.tech1 },
        { id: 'dpf-analysis', name: tech.tech2 },
        { id: 'fault-analysis', name: '故障综合分析' },
        { id: 'high-emission', name: `高排放${entity}综合分析` },
        { id: 'clean-vehicle', name: `清洁${entity}分析` },
      ],
    },
    { id: 'usage-scene', name: `${entity}使用场景`, icon: 'usageScene', children: [] },
    { id: 'od-analysis', name: `${entity}OD分析`, icon: 'odAnalysis', children: [] },
    { id: 'grid-analysis', name: `${entity}运行网格分析`, icon: 'gridAnalysis', children: [] },
  ];
}

export function getSmartSceneMenu(subModuleId) {
  const map = {
    'motor-vehicle': _smartSceneMenuFor('车辆'),
    'non-road': _smartSceneMenuFor('非道机械'),
    'ship': _smartSceneMenuFor('船舶'),
    'aircraft': _smartSceneMenuFor('飞机'),
    'railway': _smartSceneMenuFor('机车'),
    'gas-station': _smartSceneMenuFor('加油站'),
    'comprehensive': _smartSceneMenuFor('综合'),
  };
  return map[subModuleId] || map['motor-vehicle'];
}

/** 各交通源的分析Tab标签适配（对应 modules.js 里的 scrAnalysisTabs） */
export const smartSceneTechLabels = {
  'motor-vehicle': {
    tabOverrides: {},  // 默认用原始 scrAnalysisTabs 的 name
    boxplotYLabel: 'NOx排放因子 (g/kWh)',
    trendYLabel: 'NOx排放因子 (g/kWh)',
    conversionYLabel: 'NOx转化率 (%)',
    heatmapTitle: 'NOx MAP',
    densityTitle: 'DPF压差核密度分布',
    axisBrands: { vehicle: '车辆品牌', engine: '发动机品牌' },
    subTabs: ['车辆品牌', '发动机品牌', '排放标准', '车辆类型'],
    subTabsShort: ['车辆品牌', '发动机品牌'],
  },
  'non-road': {
    tabOverrides: {
      'nox-emission-factor': 'NOx排放因子',
      'nox-conversion': 'NOx转化率',
      'nox-map': 'NOx MAP',
      'nox-distribution': 'NOx分布',
      'urea-consumption': '尿素消耗特征',
      'dtc': 'DTC故障码',
    },
    boxplotYLabel: 'NOx排放因子 (g/kWh)',
    trendYLabel: 'NOx排放因子 (g/kWh)',
    conversionYLabel: 'NOx转化率 (%)',
    heatmapTitle: 'NOx MAP',
    densityTitle: '颗粒物捕集系统压差分布',
    axisBrands: { vehicle: '设备品牌', engine: '发动机品牌' },
    subTabs: ['设备品牌', '发动机品牌', '排放阶段', '机械类型'],
    subTabsShort: ['设备品牌', '发动机品牌'],
  },
  'ship': {
    tabOverrides: {
      'nox-emission-factor': 'NOx排放因子',
      'nox-conversion': 'SCR脱硝效率',
      'nox-map': 'NOx MAP',
      'nox-distribution': 'NOx分布',
      'urea-consumption': '还原剂消耗特征',
      'dtc': '系统故障码',
    },
    boxplotYLabel: 'NOx排放因子 (g/kWh)',
    trendYLabel: 'NOx排放因子 (g/kWh)',
    conversionYLabel: 'SCR脱硝效率 (%)',
    heatmapTitle: 'NOx MAP',
    densityTitle: '废气洗涤塔pH分布',
    axisBrands: { vehicle: '船舶类型', engine: '主机品牌' },
    subTabs: ['船舶类型', '主机品牌', '排放等级', '船籍'],
    subTabsShort: ['船舶类型', '主机品牌'],
  },
  'aircraft': {
    tabOverrides: {
      'nox-emission-factor': 'NOx排放指数',
      'nox-conversion': '燃烧效率',
      'nox-map': '排放特性MAP',
      'nox-distribution': 'NOx分布',
      'urea-consumption': '燃油消耗特征',
      'dtc': '发动机故障码',
    },
    boxplotYLabel: 'NOx排放指数 (g/kN)',
    trendYLabel: 'NOx排放指数 (g/kN)',
    conversionYLabel: '燃烧效率 (%)',
    heatmapTitle: '排放特性MAP',
    densityTitle: 'APU排放分布',
    axisBrands: { vehicle: '机型', engine: '发动机型号' },
    subTabs: ['机型', '发动机型号', '排放标准', '航空公司'],
    subTabsShort: ['机型', '发动机型号'],
  },
  'railway': {
    tabOverrides: {
      'nox-emission-factor': 'NOx排放因子',
      'nox-conversion': '净化效率',
      'nox-map': 'NOx MAP',
      'nox-distribution': 'NOx分布',
      'urea-consumption': '尿素消耗特征',
      'dtc': '机车故障码',
    },
    boxplotYLabel: 'NOx排放因子 (g/kWh)',
    trendYLabel: 'NOx排放因子 (g/kWh)',
    conversionYLabel: '净化效率 (%)',
    heatmapTitle: 'NOx MAP',
    densityTitle: '颗粒捕集器压差分布',
    axisBrands: { vehicle: '机车型号', engine: '柴油机品牌' },
    subTabs: ['机车型号', '柴油机品牌', '动力类型', '所属路局'],
    subTabsShort: ['机车型号', '柴油机品牌'],
  },
};
