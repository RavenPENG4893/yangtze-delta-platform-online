/**
 * 碳污表征 - 前端降级模拟数据
 * 当后端 API 不可用时自动使用这些数据
 */
import { createRng } from '@/utils/subModuleData';

const years = ['2018', '2019', '2020', '2021', '2022', '2023', '2024', '2025'];
let _rng = createRng('carbonPollution');
const rand = (base, pct = 0.08) => +(base * (1 + (_rng() - 0.5) * 2 * pct)).toFixed(2);

export function mockCarbonOverview() {
  _rng = createRng('carbonOverview');
  const co2 = years.map((_, i) => rand(380 - i * 18));
  const nox = years.map((_, i) => rand(15200 - i * 800));
  const pm = years.map((_, i) => rand(820 - i * 45));

  return {
    kpi: {
      co2_total: co2[co2.length - 1],
      co2_yoy: -4.2,
      nox_total: nox[nox.length - 1],
      nox_yoy: -6.8,
      pm_total: pm[pm.length - 1],
      pm_yoy: -5.5,
      synergy_index: 18.6,
    },
    trend: { years, co2, nox, pm },
    region_matrix: [
      { name: '上海', co2_reduction: 22.5, nox_reduction: 35.2, vehicle_count: 8.5 },
      { name: '江苏', co2_reduction: 18.3, nox_reduction: 28.6, vehicle_count: 9.2 },
      { name: '浙江', co2_reduction: 20.1, nox_reduction: 31.4, vehicle_count: 6.8 },
      { name: '安徽', co2_reduction: 14.7, nox_reduction: 22.1, vehicle_count: 3.5 },
      { name: '北京', co2_reduction: 25.8, nox_reduction: 38.5, vehicle_count: 6.0 },
      { name: '天津', co2_reduction: 16.2, nox_reduction: 25.3, vehicle_count: 3.5 },
    ],
    contribution: [
      { standard: '国三', co2_pct: 12.5, nox_pct: 35.2 },
      { standard: '国四', co2_pct: 22.8, nox_pct: 28.1 },
      { standard: '国五', co2_pct: 28.3, nox_pct: 20.5 },
      { standard: '国六', co2_pct: 35.2, nox_pct: 16.0 },
      { standard: '新能源', co2_pct: 1.2, nox_pct: 0.2 },
    ],
  };
}

export function mockCarbonAnalysis() {
  _rng = createRng('carbonAnalysis');
  const standards = ['国三', '国四', '国五', '国六', '新能源'];
  return {
    trend: {
      years,
      series: standards.map((s, i) => ({
        name: s,
        data: years.map((_, j) => {
          if (s === '新能源') return rand(0.5 + j * 0.8);
          return rand((35 - i * 8) * (1 - j * 0.04));
        }),
      })),
      yAxisLabel: 'CO₂排放量 (万吨)',
    },
    intensity: {
      xData: ['重型货车', '中型货车', '轻型货车', '重型牵引车'],
      yData: ['国三', '国四', '国五', '国六'],
      heatData: [
        [0,0,75.2],[0,1,65.3],[0,2,52.1],[0,3,38.5],
        [1,0,48.5],[1,1,42.1],[1,2,33.6],[1,3,24.8],
        [2,0,28.3],[2,1,24.6],[2,2,19.5],[2,3,14.2],
        [3,0,92.8],[3,1,80.5],[3,2,64.2],[3,3,47.1],
      ],
    },
    factor_comparison: {
      brands: ['解放', '东风', '重汽', '陕汽', '福田', '江淮', '红岩', '华菱', '大运'],
      standards: [
        { standard: '国三', values: [895, 880, 910, 870, 860, 845, 905, 890, 875] },
        { standard: '国四', values: [855, 840, 870, 830, 825, 810, 865, 845, 835] },
        { standard: '国五', values: [815, 800, 830, 795, 790, 775, 825, 810, 800] },
        { standard: '国六', values: [765, 750, 780, 745, 740, 730, 775, 760, 750] },
      ],
    },
  };
}

export function mockPollutionAnalysis() {
  _rng = createRng('pollutionAnalysis');
  const standards = ['国三', '国四', '国五', '国六', '新能源'];
  return {
    nox_trend: {
      years,
      series: standards.map((s, i) => ({
        name: s,
        data: years.map((_, j) => {
          if (s === '新能源') return rand(2 + j * 0.5);
          return rand((180 - i * 40) * (1 - j * 0.035));
        }),
      })),
      yAxisLabel: 'NOx排放量 (吨)',
    },
    pm_trend: {
      years,
      series: standards.map((s, i) => ({
        name: s,
        data: years.map((_, j) => {
          if (s === '新能源') return rand(0.1);
          return rand((15 - i * 3.5) * (1 - j * 0.03));
        }),
      })),
      yAxisLabel: 'PM排放量 (吨)',
    },
    nox_pie: [
      { name: '国三', value: 35.2 }, { name: '国四', value: 28.1 },
      { name: '国五', value: 20.5 }, { name: '国六', value: 16.0 }, { name: '新能源', value: 0.2 },
    ],
    pm_pie: [
      { name: '国三', value: 42.1 }, { name: '国四', value: 25.3 },
      { name: '国五', value: 18.7 }, { name: '国六', value: 13.5 }, { name: '新能源', value: 0.4 },
    ],
    exceed_table: {
      columns: ['企业名称', '总车辆数', 'NOx超标数', '超标率(%)', '主要超标标准', '严重程度'],
      data: [
        ['百世快递', 820, 115, 14.0, '国三+国四', '严重'],
        ['壹米滴答', 350, 42, 12.0, '国三', '严重'],
        ['韵达快运', 680, 65, 9.6, '国三', '中等'],
        ['安能物流', 920, 78, 8.5, '国四', '中等'],
        ['申通快递', 540, 38, 7.0, '国三', '中等'],
        ['圆通速递', 760, 42, 5.5, '国四', '轻微'],
        ['中通快运', 1100, 55, 5.0, '国三+国四', '轻微'],
        ['德邦快递', 880, 35, 4.0, '国四', '轻微'],
        ['京东物流', 1200, 42, 3.5, '国三', '轻微'],
        ['顺丰物流', 1500, 48, 3.2, '国三', '轻微'],
      ],
    },
  };
}

export function mockSynergyAnalysis() {
  _rng = createRng('synergyAnalysis');
  const standards = ['国三', '国四', '国五', '国六', '新能源'];
  const vtypes = ['重型货车', '中型货车', '轻型货车', '重型牵引车'];
  const scatter = [];
  standards.forEach(std => {
    vtypes.forEach(vt => {
      const co2Map = { '国三': 890, '国四': 850, '国五': 810, '国六': 760, '新能源': 15 };
      const noxMap = { '国三': 7.2, '国四': 4.8, '国五': 3.2, '国六': 1.5, '新能源': 0.02 };
      const mult = { '重型货车': 1.3, '中型货车': 1.0, '轻型货车': 0.7, '重型牵引车': 1.5 };
      scatter.push({
        standard: std, vehicle_type: vt,
        co2_factor: rand(co2Map[std] * (mult[vt] || 1), 0.1),
        nox_factor: rand(noxMap[std] * (mult[vt] || 1), 0.1),
        sample_size: Math.floor(500 + _rng() * 7500),
      });
    });
  });
  return {
    scatter,
    scenario_base: {
      base_co2: 320.5, base_nox: 12800, base_pm: 680,
      measures: [
        { id: 'retire_guosan', name: '淘汰国三车', unit: '%', min: 0, max: 100, step: 5, default: 0, co2_factor: 0.08, nox_factor: 0.25, pm_factor: 0.30 },
        { id: 'retire_guosi', name: '淘汰国四车', unit: '%', min: 0, max: 100, step: 5, default: 0, co2_factor: 0.05, nox_factor: 0.15, pm_factor: 0.12 },
        { id: 'new_energy_rate', name: '新能源渗透率提升', unit: '%', min: 0, max: 50, step: 5, default: 0, co2_factor: 0.12, nox_factor: 0.10, pm_factor: 0.08 },
        { id: 'oil_upgrade', name: '油品全面升级国六b', unit: 'bool', co2_reduction_pct: 3.5, nox_reduction_pct: 8.0, pm_reduction_pct: 12.0 },
      ],
    },
    sankey: {
      nodes: [
        { name: '淘汰高排放车' }, { name: '油品升级' }, { name: '新能源替代' }, { name: '用车管理优化' },
        { name: 'CO₂减排' }, { name: 'NOx减排' }, { name: 'PM减排' },
      ],
      links: [
        { source: '淘汰高排放车', target: 'CO₂减排', value: 42 },
        { source: '淘汰高排放车', target: 'NOx减排', value: 68 },
        { source: '淘汰高排放车', target: 'PM减排', value: 72 },
        { source: '油品升级', target: 'CO₂减排', value: 8 },
        { source: '油品升级', target: 'NOx减排', value: 12 },
        { source: '油品升级', target: 'PM减排', value: 15 },
        { source: '新能源替代', target: 'CO₂减排', value: 38 },
        { source: '新能源替代', target: 'NOx减排', value: 15 },
        { source: '新能源替代', target: 'PM减排', value: 10 },
        { source: '用车管理优化', target: 'CO₂减排', value: 12 },
        { source: '用车管理优化', target: 'NOx减排', value: 5 },
        { source: '用车管理优化', target: 'PM减排', value: 3 },
      ],
    },
  };
}
