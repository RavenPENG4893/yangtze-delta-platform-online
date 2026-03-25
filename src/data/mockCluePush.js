/**
 * 线索推送 - 前端降级模拟数据
 */
import { createRng } from '@/utils/subModuleData';

let _rng = createRng('cluePush');

const _now = new Date();
const _todayStr = `${_now.getFullYear()}${(_now.getMonth()+1).toString().padStart(2,'0')}${_now.getDate().toString().padStart(2,'0')}`;
const _fmtDay = (daysAgo) => { const d = new Date(Date.now() - daysAgo * 86400000); return d.toISOString().slice(0, 10); };
const _fmtDateTime = (daysAgo, h, m) => `${_fmtDay(daysAgo)} ${h}:${m}`;

const CLUE_TYPES = [
  { id: 'scr_removal', name: '疑似SCR拆除', color: '#D62828' },
  { id: 'urea_abnormal', name: '尿素掺水/替代', color: '#F77F00' },
  { id: 'dpf_removal', name: 'DPF拆除/失效', color: '#E63946' },
  { id: 'obd_tamper', name: 'OBD篡改/屏蔽', color: '#6A0572' },
  { id: 'high_emission', name: '综合高排放', color: '#118AB2' },
];

const SEVERITIES = [
  { id: 'high', name: '高', color: '#D62828' },
  { id: 'medium', name: '中', color: '#F77F00' },
  { id: 'low', name: '低', color: '#FCBF49' },
];

const STATUSES = [
  { id: 'pending', name: '待分配', color: '#6B7280' },
  { id: 'assigned', name: '待处理', color: '#3B82F6' },
  { id: 'processing', name: '处理中', color: '#F59E0B' },
  { id: 'confirmed', name: '已确认违规', color: '#D62828' },
  { id: 'cleared', name: '已排除嫌疑', color: '#10B981' },
  { id: 'closed', name: '已关闭', color: '#9CA3AF' },
];

const REGIONS = ['上海', '南京', '苏州', '杭州', '宁波', '合肥', '无锡', '常州', '温州', '嘉兴'];
const ENTERPRISES = ['顺丰物流', '德邦快递', '京东物流', '中通快运', '圆通速递', '韵达快运', '申通快递', '百世快递', '安能物流', '壹米滴答'];
const ENFORCERS = ['张伟', '李明', '王芳', '赵刚', '刘洋', '陈静', '杨磊', '周华'];

const rand = (min, max) => Math.floor(_rng() * (max - min + 1)) + min;
const pick = arr => arr[Math.floor(_rng() * arr.length)];
const genPlate = () => pick(['沪', '苏', '浙', '皖']) + pick('ABCDEFGHJKLMNPQRSTUVWXYZ'.split('')) + Array.from({ length: 5 }, () => rand(0, 9)).join('');
const genDates = (n) => Array.from({ length: n }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (n - 1 - i)); return `${(d.getMonth()+1).toString().padStart(2,'0')}-${d.getDate().toString().padStart(2,'0')}`; });

export function mockClueOverview() {
  _rng = createRng('clueOverview');
  const dates = genDates(30);
  return {
    kpi: {
      today_new: rand(8, 25),
      pending: rand(45, 120),
      week_done: rand(30, 80),
      hit_rate: +(_rng() * 0.16 + 0.62).toFixed(2),
      nox_saved: +(285 * (1 + (_rng() - 0.5) * 0.16)).toFixed(1),
    },
    trend: { dates, new: dates.map(() => rand(5, 28)), done: dates.map(() => rand(3, 22)) },
    type_distribution: [
      { name: '疑似SCR拆除', value: 28, color: '#D62828' },
      { name: '尿素掺水/替代', value: 22, color: '#F77F00' },
      { name: 'DPF拆除/失效', value: 18, color: '#E63946' },
      { name: 'OBD篡改/屏蔽', value: 15, color: '#6A0572' },
      { name: '综合高排放', value: 17, color: '#118AB2' },
    ],
    region_heat: REGIONS.map(r => ({ name: r, count: rand(5, 60), high_count: rand(1, 15) }))
      .sort((a, b) => b.count - a.count),
  };
}

export function mockClueList() {
  _rng = createRng('clueList');
  const data = Array.from({ length: 20 }, (_, i) => {
    const ct = pick(CLUE_TYPES);
    const sev = pick(SEVERITIES);
    const stat = pick(STATUSES);
    return {
      id: `CLU-${_todayStr}-${(i+1).toString().padStart(4,'0')}`,
      plate_no: genPlate(),
      clue_type: ct.name, clue_type_id: ct.id, clue_type_color: ct.color,
      severity: sev.name, severity_id: sev.id, severity_color: sev.color,
      enterprise: pick(ENTERPRISES),
      region: pick(REGIONS),
      created_at: _fmtDateTime(rand(0, 60), rand(8, 22), rand(10, 59)),
      status: stat.name, status_id: stat.id, status_color: stat.color,
      assignee: stat.id !== 'pending' ? pick(ENFORCERS) : null,
    };
  });
  return {
    total: 245, page: 1, page_size: 20, data,
    filters: { types: CLUE_TYPES, severities: SEVERITIES, statuses: STATUSES, regions: REGIONS },
  };
}

export function mockClueDetail(clueId) {
  _rng = createRng(`clueDetail-${clueId || 'default'}`);
  const ct = pick(CLUE_TYPES);
  const dates = genDates(30);
  const genSeries = (base, noise) => dates.map(() => +(base + (_rng() - 0.5) * noise * base).toFixed(2));
  return {
    clue_id: clueId || `CLU-${_todayStr}-0001`,
    clue_type: ct.name, clue_type_id: ct.id, clue_type_color: ct.color,
    severity: '高', severity_color: '#D62828',
    status: '处理中', status_id: 'processing', status_color: '#F59E0B',
    vehicle: {
      plate_no: genPlate(), vin: 'LZGJB2PE5KW123456',
      brand: pick(['解放', '东风', '重汽']), emission_standard: pick(['国三', '国四']),
      fuel_type: '柴油', vehicle_type: '重型货车',
      enterprise: pick(ENTERPRISES), region: pick(REGIONS),
      register_date: '2016-05-12', engine_brand: '潍柴',
    },
    evidence: {
      type: 'scr',
      nox_factor_series: { dates, values: genSeries(8.5, 0.15), threshold: 7.0, label: 'NOx排放因子 (g/kWh)' },
      urea_series: { dates, values: genSeries(0.2, 0.5), threshold: 2.0, label: '尿素消耗 (L/100km)' },
      peer_avg_nox: 3.2, peer_avg_urea: 4.5,
    },
    timeline: [
      { time: `${_fmtDay(20)} 09:15`, action: '系统自动生成线索', operator: '系统', note: 'NOx排放因子持续异常' },
      { time: `${_fmtDay(20)} 14:30`, action: '初筛通过', operator: '系统', note: '异常指标持续超阈值' },
      { time: `${_fmtDay(19)} 10:00`, action: '分配给张伟', operator: '管理员', note: '' },
      { time: `${_fmtDay(16)} 15:20`, action: '现场查验', operator: '张伟', note: '到企业现场检查车辆' },
    ],
  };
}

export function mockClueRules() {
  _rng = createRng('clueRules');
  return {
    rules: [
      { id: 1, name: '疑似SCR拆除检测', trigger: '连续7天 NOx排放因子 > 7 g/kWh 且 尿素消耗 < 0.5 L/100km', severity: '高', scope: '国三、国四柴油车', enabled: true, recent_triggers: rand(12, 45) },
      { id: 2, name: '尿素掺水/替代检测', trigger: '尿素消耗量 > 1 L/100km 但 NOx转化率 < 30%', severity: '中', scope: '国四、国五柴油车', enabled: true, recent_triggers: rand(8, 30) },
      { id: 3, name: 'DPF拆除/失效检测', trigger: 'DPF压差持续 < 1 kPa 且连续30天无再生记录', severity: '高', scope: '国四及以上柴油车', enabled: true, recent_triggers: rand(5, 25) },
      { id: 4, name: 'OBD数据篡改/屏蔽', trigger: '关键数据流缺失率 > 80% 持续7天', severity: '中', scope: '所有在线监控车辆', enabled: true, recent_triggers: rand(3, 18) },
      { id: 5, name: '综合高排放判定', trigger: 'NOx+PM+SCR+DPF 四项加权评分 > 60分', severity: '低', scope: '全量柴油车', enabled: false, recent_triggers: rand(15, 55) },
    ],
    total: 5,
  };
}

export function mockEnforcementStats() {
  _rng = createRng('enforcementStats');
  const yr = _now.getFullYear();
  const months = Array.from({ length: 12 }, (_, i) => `${yr}-${(i+1).toString().padStart(2,'0')}`);
  return {
    kpi: { total_clues: 3420, total_confirmed: 2180, hit_rate: 63.7, nox_saved: 285.3, co2_saved: 1250, total_fine: 380.5 },
    monthly: {
      months,
      clues: months.map(() => rand(180, 420)),
      confirmed: months.map(() => rand(100, 280)),
      fines: months.map(() => rand(15, 55)),
    },
    enforcer_perf: ENFORCERS.map(name => {
      const handled = rand(25, 120);
      const confirmed = Math.floor(handled * (_rng() * 0.3 + 0.5));
      return { name, handled, confirmed, hit_rate: +(confirmed / handled * 100).toFixed(1), avg_process_hours: +(_rng() * 60 + 12).toFixed(1) };
    }).sort((a, b) => b.hit_rate - a.hit_rate),
    type_hit_rates: [
      { name: '疑似SCR拆除', hit_rate: 78.5, color: '#D62828' },
      { name: 'DPF拆除/失效', hit_rate: 72.3, color: '#E63946' },
      { name: 'OBD篡改/屏蔽', hit_rate: 65.1, color: '#6A0572' },
      { name: '尿素掺水/替代', hit_rate: 58.7, color: '#F77F00' },
      { name: '综合高排放', hit_rate: 48.2, color: '#118AB2' },
    ],
  };
}
