/**
 * 子模块数据差异化工具
 * 不同交通源的数据量级差异显著，通过 scale 系数让 mock 数据体现这种差异
 */

const PROFILES = {
  'motor-vehicle': { scale: 1.00, label: '机动车' },
  'non-road':      { scale: 0.35, label: '非道机械' },
  'ship':          { scale: 0.18, label: '船舶' },
  'aircraft':      { scale: 0.08, label: '飞机' },
  'railway':       { scale: 0.12, label: '铁路机车' },
};

export function getScale(subId) {
  return PROFILES[subId]?.scale || 1;
}

export function getSubLabel(subId) {
  return PROFILES[subId]?.label || '机动车';
}

/**
 * 对数值递归乘以系数（保留小数位数）
 * 支持 number / array / 带 value 字段的对象
 */
export function scaleValue(val, sc) {
  if (typeof val === 'number') return +(val * sc).toFixed(2);
  return val;
}

export function scaleArray(arr, sc) {
  if (!Array.isArray(arr)) return arr;
  return arr.map(v => typeof v === 'number' ? +(v * sc).toFixed(2) : v);
}

/**
 * 确定性伪随机数生成器（Park-Miller LCG）
 * 同一个 seed 每次产出完全相同的序列，刷新页面数据不变
 */
export function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** 把字符串转成一个正整数 seed */
export function hashStr(str) {
  let h = 5381;
  for (let i = 0; i < str.length; i++) {
    h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
  }
  return (h || 1);
}

/** 快捷：传入一个 key，返回一个 rng 函数 */
export function createRng(key) {
  return seededRandom(hashStr(key));
}
