import { dimensionLabels, activityCategories, activityColors } from './subModuleLabels';
import { createRng } from '@/utils/subModuleData';

/**
 * 车队结构图表数据生成
 * TODO: 替换为 API 调用 GET /api/fleet/structure
 */
export function generateChartData(filters, menuDataType, subModuleId = 'motor-vehicle') {
  const { yearRange, chartType } = filters;
  const years =
    yearRange === '近3年' ? ['2023', '2024', '2025'] :
    yearRange === '近5年' ? ['2021', '2022', '2023', '2024', '2025'] :
    ['2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023', '2024', '2025'];

  const multiplier = {
    'all-fleet': 1, 'diesel-fleet': 0.45, 'gasoline-fleet': 0.35,
    'ne-fleet': 0.15, 'other-fleet': 0.05,
  }[menuDataType] || 1;

  // 从配置文件获取当前子模块 + 当前维度的标签
  const moduleLabels = dimensionLabels[subModuleId] || dimensionLabels['motor-vehicle'];
  const dimConfig = moduleLabels[chartType];

  const rng = createRng(`chartData-${subModuleId}-${menuDataType}-${yearRange}-${chartType}`);

  // 如果找不到对应维度配置，用该模块的第一个维度兜底
  if (!dimConfig) {
    const firstKey = Object.keys(moduleLabels).find(k => typeof moduleLabels[k] === 'object' && moduleLabels[k].items);
    const fallback = moduleLabels[firstKey];
    return buildDatasets(years, fallback.items, fallback.colors, fallback.yAxis, multiplier, rng);
  }

  return buildDatasets(years, dimConfig.items, dimConfig.colors, dimConfig.yAxis, multiplier, rng);
}

function buildDatasets(years, items, colors, yAxisLabel, multiplier, rng) {
  const datasets = items.map((label, idx) => ({
    label,
    data: years.map((_, i) => {
      const base = (15 - idx * 2.5) + i * (idx % 2 === 0 ? 0.8 : -0.3);
      return Math.max(0, base * multiplier + rng() * 2);
    }),
    backgroundColor: colors[idx] || '#6b7280',
    stack: 'stack1',
  }));

  return { labels: years, datasets, yAxisLabel };
}

/**
 * 活动水平折线图数据生成
 * TODO: 替换为 API 调用 GET /api/fleet/activity
 */
export function generateActivityLineData(filters, menuDataType, timeGranularity, dataMode, subModuleId = 'motor-vehicle') {
  const { chartType } = filters;

  const generateLabels = () => {
    if (timeGranularity === '按小时') return Array.from({ length: 24 }, (_, i) => i.toString());
    if (timeGranularity === '按日') return Array.from({ length: 24 }, (_, i) => `12-${(i + 1).toString().padStart(2, '0')}`);
    if (timeGranularity === '按月') return Array.from({ length: 12 }, (_, i) => `${i + 1}月`);
    return Array.from({ length: 10 }, (_, i) => (2016 + i).toString());
  };

  const labels = generateLabels();
  const multiplier = dataMode === '行驶里程' ? 1 : 0.1;
  const rng = createRng(`activity-${subModuleId}-${menuDataType}-${timeGranularity}-${dataMode}-${chartType}`);

  // 从配置文件读取当前子模块的分类标签
  const moduleCategories = activityCategories[subModuleId] || activityCategories['motor-vehicle'];
  const currentCategories = moduleCategories[chartType] || Object.values(moduleCategories)[0];

  // 获取 yAxisLabel
  const moduleLabels = dimensionLabels[subModuleId] || dimensionLabels['motor-vehicle'];
  const dimConfig = moduleLabels[chartType];
  const baseYLabel = dimConfig?.yAxis || '数量';
  const yAxisLabel = dataMode === '行驶里程'
    ? (subModuleId === 'ship' ? '航行里程(海里)' :
       subModuleId === 'aircraft' ? '飞行小时(h)' :
       subModuleId === 'railway' ? '运行里程(公里)' :
       '行驶里程(公里)')
    : (subModuleId === 'ship' ? '在港船舶数(艘)' :
       subModuleId === 'aircraft' ? '在飞航班数(班)' :
       subModuleId === 'railway' ? '在线机车数(台)' :
       subModuleId === 'non-road' ? '在线设备数(台)' :
       '在线数(辆)');

  const datasets = currentCategories.map((cat, idx) => {
    const baseValue = dataMode === '行驶里程' ? (100000 + idx * 50000) : (10 + idx * 20);
    const data = labels.map((_, i) => {
      let factor;
      if (timeGranularity === '按小时') {
        const hour = parseInt(labels[i]);
        if (hour >= 6 && hour <= 9) factor = 0.6 + (hour - 6) * 0.1;
        else if (hour >= 10 && hour <= 16) factor = 0.9 + rng() * 0.1;
        else if (hour >= 17 && hour <= 19) factor = 1.0 - (hour - 17) * 0.1;
        else if (hour >= 20 && hour <= 23) factor = 0.7 - (hour - 20) * 0.15;
        else factor = 0.1 + hour * 0.05;
      } else {
        factor = 0.8 + 0.4 * Math.sin((i / (labels.length - 1)) * Math.PI) + rng() * 0.1;
      }
      return Math.round(baseValue * factor * multiplier);
    });
    return {
      label: cat, data,
      borderColor: activityColors[cat] || '#6b7280',
      backgroundColor: (activityColors[cat] || '#6b7280') + '20',
      tension: 0.4, fill: false, pointRadius: 2, pointHoverRadius: 5,
    };
  });

  return { labels, datasets, yAxisLabel };
}

/**
 * 重点企业数据生成
 * TODO: 替换为 API 调用 GET /api/enterprise/ranking
 */
export function generateEnterpriseData(count, subModuleId = 'motor-vehicle') {
  const moduleLabels = dimensionLabels[subModuleId] || dimensionLabels['motor-vehicle'];
  const standards = moduleLabels.enterpriseStandards || ['国三', '国四', '国五', '国六', '新能源'];

  const namesByModule = {
    'motor-vehicle': [
      '上海华宇货运有限公司', '上海韵达货运有限公司', '上海中通物流有限公司',
      '上海顺丰速运有限公司', '上海圆通货运有限公司', '上海德邦物流有限公司',
      '上海申通货运有限公司', '上海天地华宇物流有限公司', '上海佳吉快运有限公司',
      '上海安能物流有限公司', '上海日日顺物流有限公司', '上海百世物流有限公司',
      '上海全峰快递有限公司', '上海优速物流有限公司', '上海国通快递有限公司',
      '上海宅急送物流有限公司', '上海快捷快递有限公司', '上海国烨物流有限公司',
      '上海远成物流有限公司', '上海锦海捷亚物流有限公司', '上海环世物流有限公司',
      '上海速尔物流有限公司', '上海天天快递有限公司', '上海如风达物流有限公司',
      '上海跨越物流有限公司', '上海壹米滴答物流有限公司', '上海德坤物流有限公司',
      '上海安吉物流有限公司', '上海长久物流有限公司', '上海华贸物流有限公司',
    ],
    'ship': [
      '上海港', '宁波舟山港', '南京港', '苏州太仓港', '连云港港',
      '南通港', '嘉兴港', '温州港', '芜湖港', '马鞍山港',
      '镇江港', '扬州港', '泰州港', '合肥港', '安庆港',
      '铜陵港', '台州港', '湖州港', '绍兴港', '池州港',
      '滁州港', '宣城港', '蚌埠港', '淮安港', '宿迁港',
      '徐州港', '盐城港', '常州港', '无锡港', '杭州港',
    ],
    'aircraft': [
      '上海浦东国际机场', '上海虹桥国际机场', '南京禄口国际机场', '杭州萧山国际机场',
      '宁波栎社国际机场', '合肥新桥国际机场', '温州龙湾国际机场', '无锡苏南硕放国际机场',
      '南通兴东国际机场', '扬州泰州国际机场', '常州奔牛国际机场', '徐州观音国际机场',
      '连云港花果山国际机场', '盐城南洋国际机场', '淮安涟水国际机场', '舟山普陀山机场',
      '义乌机场', '台州路桥机场', '黄山屯溪国际机场', '安庆天柱山机场',
      '阜阳西关机场', '池州九华山机场', '衢州机场', '丽水机场',
      '芜湖宣州机场', '蚌埠机场', '滁州机场', '宿州机场', '亳州机场', '六安机场',
    ],
    'railway': [
      '上海南站', '上海虹桥站', '南京站', '南京南站', '杭州东站',
      '杭州站', '合肥南站', '合肥站', '苏州站', '无锡站',
      '常州站', '镇江站', '扬州站', '南通站', '徐州站',
      '宁波站', '温州站', '嘉兴站', '湖州站', '绍兴站',
      '金华站', '台州站', '芜湖站', '蚌埠站', '安庆站',
      '黄山站', '阜阳站', '淮南站', '铜陵站', '马鞍山站',
    ],
    'non-road': [
      '中建八局华东公司', '上海建工集团', '中铁十四局', '中交二公院',
      '中铁上海工程局', '江苏中南建设', '浙江交工集团', '安徽水利开发',
      '上海隧道工程', '中建三局华东公司', '南通四建集团', '龙元建设集团',
      '宝业集团', '中天建设集团', '苏中建设集团', '江苏南通二建',
      '浙江省建设投资集团', '安徽建工集团', '上海城建集团', '中铁四局',
      '中建五局华东公司', '上海市政工程', '江苏省建集团', '中铁二十四局',
      '上海港湾工程', '苏交科集团', '杭州市政建设', '合肥建工集团',
      '宁波建工集团', '温州建设集团',
    ],
    'oil': [
      '中石化上海分公司', '中石油上海分公司', '壳牌中国上海', '中海油上海',
      '中化石油上海', '中石化江苏分公司', '中石油江苏分公司', '中石化浙江分公司',
      '中石油浙江分公司', '中石化安徽分公司', '中石油安徽分公司', '金陵石化',
      '上海石化', '镇海炼化', '扬子石化', '安庆石化',
      '九江石化', '高桥石化', '中韩石化', '中沙石化',
      '浙江石化', '盛虹石化', '恒力石化', '荣盛石化',
      '卫星石化', '东方盛虹', '恒逸石化', '桐昆集团', '新凤鸣集团', '独山能源',
    ],
    'energy-facility': [
      '国家电网上海公司', '特来电上海运营中心', '星星充电华东总部', '蔚来能源NIO Power',
      '小鹏充电上海', '上汽安悦充电', '万城万充', '云快充上海',
      '国家电网江苏公司', '国家电网浙江公司', '国家电网安徽公司', '南方电网',
      '中石化充换电', '中石油昆仑充电', '壳牌充电', 'BP脉冲充电',
      '奥动新能源(换电)', '协鑫能科(换电)', '宁德时代EVOGO', '吉利易易换电',
      '上海舜华加氢站', '中石化加氢站', '上海驿蓝加氢', '浙能加氢',
      '中石化LNG加注', '中海油LNG加注', '昆仑能源LNG', '广汇能源LNG',
      '新奥燃气LNG', '华润燃气LNG',
    ],
  };

  const baseNames = namesByModule[subModuleId] || namesByModule['motor-vehicle'];
  const rng = createRng(`enterprise-${subModuleId}-${count}`);

  return baseNames.slice(0, count).map((name) => {
    const s0 = Math.floor(8 + rng() * 25);
    const s1 = Math.floor(75 + rng() * 100);
    const s2 = Math.floor(165 + rng() * 120);
    const s3 = Math.floor(300 + rng() * 150);
    const s4 = Math.floor(68 + rng() * 60);
    const total = s0 + s1 + s2 + s3 + s4;
    return {
      name,
      [standards[0]?.replace(/[^\w\u4e00-\u9fa5]/g, '') || 'std0']: s0,
      [standards[1]?.replace(/[^\w\u4e00-\u9fa5]/g, '') || 'std1']: s1,
      [standards[2]?.replace(/[^\w\u4e00-\u9fa5]/g, '') || 'std2']: s2,
      [standards[3]?.replace(/[^\w\u4e00-\u9fa5]/g, '') || 'std3']: s3,
      [standards[4]?.replace(/[^\w\u4e00-\u9fa5]/g, '') || 'std4']: s4,
      standards,
      values: [s0, s1, s2, s3, s4],
      total,
      cleanRatio: ((s3 + s4) / total * 100).toFixed(1),
      dirtyRatio: ((s0 + s1) / total * 100).toFixed(1),
    };
  });
}
