/**
 * 碳污表征专用图表组件
 * 包含：KPI卡片、双轴趋势图、气泡散点图、环形图、桑基图、强度热力图、情景模拟器、因子对比柱状图
 */
import { useEffect, useRef, useState, useMemo } from 'react';
import * as echarts from 'echarts';

const COLORS = ['#0077B6', '#00B4D8', '#90E0EF', '#F77F00', '#D62828', '#8338EC', '#06D6A0', '#118AB2', '#073B4C'];
const STD_COLORS = { '国三': '#D62828', '国四': '#F77F00', '国五': '#FCBF49', '国六': '#06D6A0', '新能源': '#0077B6' };

function useChart(chartRef, optionFn, deps) {
  const inst = useRef(null);
  useEffect(() => {
    if (!chartRef.current) return;
    if (inst.current) inst.current.dispose();
    inst.current = echarts.init(chartRef.current);
    const option = optionFn();
    if (option) inst.current.setOption(option);
    const onResize = () => inst.current?.resize();
    window.addEventListener('resize', onResize);
    return () => { window.removeEventListener('resize', onResize); inst.current?.dispose(); };
  }, deps);
}

/* ==================== KPI 卡片组 ==================== */

export function KPICards({ kpi }) {
  if (!kpi) return null;
  const items = [
    { label: '年度CO₂排放总量', value: kpi.co2_total, unit: '万吨', change: kpi.co2_yoy, color: '#0077B6' },
    { label: '年度NOx排放总量', value: kpi.nox_total, unit: '吨', change: kpi.nox_yoy, color: '#D62828' },
    { label: '年度PM排放总量', value: kpi.pm_total, unit: '吨', change: kpi.pm_yoy, color: '#F77F00' },
    { label: '碳污协同指数', value: kpi.synergy_index, unit: '分', change: null, color: '#06D6A0' },
  ];
  return (
    <div className="grid grid-cols-4 gap-3">
      {items.map((it, i) => (
        <div key={i} className="bg-white rounded-lg shadow-sm p-4 border-l-4" style={{ borderLeftColor: it.color }}>
          <div className="text-xs text-gray-500 mb-1">{it.label}</div>
          <div className="flex items-end gap-2">
            <span className="text-2xl font-bold" style={{ color: it.color }}>{it.value?.toLocaleString()}</span>
            <span className="text-xs text-gray-400 mb-1">{it.unit}</span>
          </div>
          {it.change !== null && (
            <div className={`text-xs mt-1 flex items-center gap-1 ${it.change < 0 ? 'text-green-600' : 'text-red-500'}`}>
              <svg className="w-3 h-3" viewBox="0 0 12 12" fill="currentColor">
                {it.change < 0
                  ? <path d="M6 9L2 4h8L6 9z" />
                  : <path d="M6 3L10 8H2L6 3z" />
                }
              </svg>
              <span>同比 {it.change > 0 ? '+' : ''}{it.change}%</span>
            </div>
          )}
          {it.change === null && (
            <div className="text-xs mt-1 text-gray-400">综合协同评分</div>
          )}
        </div>
      ))}
    </div>
  );
}


/* ==================== 双轴趋势图 (CO2 + NOx/PM) ==================== */

export function DualAxisTrend({ title, data }) {
  const chartRef = useRef(null);
  useChart(chartRef, () => {
    if (!data?.years || !data?.co2) return null;
    return {
      title: { text: title, left: 'center', top: 5, textStyle: { fontSize: 14, fontWeight: 600, fontFamily: 'Noto Serif SC' } },
      tooltip: { trigger: 'axis', axisPointer: { type: 'cross' } },
      legend: { bottom: 5, textStyle: { fontSize: 11 } },
      grid: { left: '10%', right: '10%', bottom: '18%', top: '18%' },
      xAxis: { type: 'category', data: data.years },
      yAxis: [
        { type: 'value', name: 'CO₂ (万吨)', position: 'left', splitLine: { lineStyle: { type: 'dashed', color: '#e5e7eb' } },
          axisLine: { lineStyle: { color: '#0077B6' } } },
        { type: 'value', name: 'NOx/PM (吨)', position: 'right', splitLine: { show: false },
          axisLine: { lineStyle: { color: '#D62828' } } },
      ],
      series: [
        { name: 'CO₂', type: 'line', data: data.co2, yAxisIndex: 0, smooth: true, lineStyle: { width: 3 },
          areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(0,119,182,0.3)' }, { offset: 1, color: 'rgba(0,119,182,0.02)' }]) },
          itemStyle: { color: '#0077B6' } },
        { name: 'NOx', type: 'line', data: data.nox, yAxisIndex: 1, smooth: true, lineStyle: { width: 2 }, itemStyle: { color: '#D62828' } },
        { name: 'PM', type: 'line', data: data.pm, yAxisIndex: 1, smooth: true, lineStyle: { width: 2, type: 'dashed' }, itemStyle: { color: '#F77F00' } },
      ],
    };
  }, [data, title]);
  return <div ref={chartRef} style={{ width: '100%', height: '100%' }} />;
}


/* ==================== 区域协同矩阵（气泡散点） ==================== */

export function RegionBubbleChart({ title, data }) {
  const chartRef = useRef(null);
  useChart(chartRef, () => {
    if (!data?.length) return null;
    return {
      title: { text: title, left: 'center', top: 5, textStyle: { fontSize: 14, fontWeight: 600, fontFamily: 'Noto Serif SC' } },
      tooltip: { formatter: (p) => `${p.data[3]}<br/>碳减排: ${p.data[0]}%<br/>污减排: ${p.data[1]}%<br/>保有量: ${p.data[2]}万辆` },
      grid: { left: '12%', right: '8%', bottom: '15%', top: '18%' },
      xAxis: { type: 'value', name: '碳减排幅度 (%)', nameLocation: 'middle', nameGap: 30,
        splitLine: { lineStyle: { type: 'dashed', color: '#e5e7eb' } } },
      yAxis: { type: 'value', name: '污减排幅度 (%)', nameLocation: 'middle', nameGap: 40,
        splitLine: { lineStyle: { type: 'dashed', color: '#e5e7eb' } } },
      series: [{
        type: 'scatter',
        symbolSize: (d) => Math.max(d[2] * 5, 15),
        data: data.map((r, i) => ({
          value: [r.co2_reduction, r.nox_reduction, r.vehicle_count, r.name],
          itemStyle: { color: COLORS[i % COLORS.length], opacity: 0.8 },
        })),
        label: { show: true, formatter: (p) => p.data[3], position: 'top', fontSize: 11 },
      }],
      // 画象限参考线
      markLine: { silent: true, data: [] },
    };
  }, [data, title]);
  return <div ref={chartRef} style={{ width: '100%', height: '100%' }} />;
}


/* ==================== 贡献分解柱状图 ==================== */

export function ContributionBar({ title, data }) {
  const chartRef = useRef(null);
  useChart(chartRef, () => {
    if (!data?.length) return null;
    const stds = data.map(d => d.standard);
    return {
      title: { text: title, left: 'center', top: 5, textStyle: { fontSize: 14, fontWeight: 600, fontFamily: 'Noto Serif SC' } },
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { bottom: 5, textStyle: { fontSize: 11 } },
      grid: { left: '10%', right: '8%', bottom: '18%', top: '18%' },
      xAxis: { type: 'category', data: stds },
      yAxis: { type: 'value', name: '贡献占比 (%)', splitLine: { lineStyle: { type: 'dashed' } } },
      series: [
        { name: 'CO₂贡献', type: 'bar', data: data.map(d => d.co2_pct),
          itemStyle: { color: '#0077B6', borderRadius: [4, 4, 0, 0] }, barWidth: '30%' },
        { name: 'NOx贡献', type: 'bar', data: data.map(d => d.nox_pct),
          itemStyle: { color: '#D62828', borderRadius: [4, 4, 0, 0] }, barWidth: '30%' },
      ],
    };
  }, [data, title]);
  return <div ref={chartRef} style={{ width: '100%', height: '100%' }} />;
}


/* ==================== 趋势折线图（通用） ==================== */

export function CarbonLineChart({ title, data, showAsArea = false }) {
  const chartRef = useRef(null);
  useChart(chartRef, () => {
    if (!data?.series || !data?.years) return null;
    return {
      title: { text: title, left: 'center', top: 5, textStyle: { fontSize: 14, fontWeight: 600, fontFamily: 'Noto Serif SC' } },
      tooltip: { trigger: 'axis', axisPointer: { type: 'cross' } },
      legend: { bottom: 5, left: 'center', textStyle: { fontSize: 11 }, type: 'scroll' },
      grid: { left: '10%', right: '6%', bottom: '18%', top: '18%', containLabel: true },
      xAxis: { type: 'category', data: data.years, boundaryGap: false },
      yAxis: { type: 'value', name: data.yAxisLabel, splitLine: { lineStyle: { type: 'dashed', color: '#e5e7eb' } } },
      series: data.series.map((s, i) => ({
        name: s.name, type: 'line', data: s.data, smooth: true, lineStyle: { width: 2 },
        ...(showAsArea ? { areaStyle: { opacity: 0.15 }, stack: 'total' } : {}),
        symbol: 'circle', symbolSize: 5,
        itemStyle: { color: STD_COLORS[s.name] || COLORS[i % COLORS.length] },
      })),
    };
  }, [data, title, showAsArea]);
  return <div ref={chartRef} style={{ width: '100%', height: '100%' }} />;
}


/* ==================== 排放强度热力图 ==================== */

export function IntensityHeatmap({ title, data }) {
  const chartRef = useRef(null);
  useChart(chartRef, () => {
    if (!data?.heatData || !data?.xData || !data?.yData) return null;
    const max = Math.max(...data.heatData.map(d => d[2]));
    return {
      title: { text: title, left: 'center', top: 5, textStyle: { fontSize: 14, fontWeight: 600, fontFamily: 'Noto Serif SC' } },
      tooltip: { formatter: (p) => `${data.xData[p.data[0]]} × ${data.yData[p.data[1]]}<br/>年排放: ${p.data[2]} 吨CO₂/车·年` },
      grid: { left: '18%', right: '15%', bottom: '12%', top: '15%' },
      xAxis: { type: 'category', data: data.xData, splitArea: { show: true }, axisLabel: { fontSize: 11 } },
      yAxis: { type: 'category', data: data.yData, splitArea: { show: true }, axisLabel: { fontSize: 11 } },
      visualMap: { min: 0, max: max, calculable: true, orient: 'vertical', right: '2%', top: 'center',
        inRange: { color: ['#e0f7fa', '#80deea', '#26c6da', '#00acc1', '#00838f', '#004d40'] } },
      series: [{ type: 'heatmap', data: data.heatData, label: { show: true, fontSize: 11, formatter: (p) => p.data[2] },
        emphasis: { itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0,0,0,0.5)' } } }],
    };
  }, [data, title]);
  return <div ref={chartRef} style={{ width: '100%', height: '100%' }} />;
}


/* ==================== 因子对比分组柱状图 ==================== */

export function FactorComparisonBar({ title, data }) {
  const chartRef = useRef(null);
  useChart(chartRef, () => {
    if (!data?.brands || !data?.standards) return null;
    return {
      title: { text: title, left: 'center', top: 5, textStyle: { fontSize: 14, fontWeight: 600, fontFamily: 'Noto Serif SC' } },
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { bottom: 5, textStyle: { fontSize: 11 } },
      grid: { left: '10%', right: '6%', bottom: '18%', top: '18%', containLabel: true },
      xAxis: { type: 'category', data: data.brands, axisLabel: { fontSize: 10, rotate: 30 } },
      yAxis: { type: 'value', name: 'CO₂排放因子 (g/km)', splitLine: { lineStyle: { type: 'dashed' } } },
      series: data.standards.map((s, i) => ({
        name: s.standard, type: 'bar', data: s.values, barWidth: '18%',
        itemStyle: { color: STD_COLORS[s.standard] || COLORS[i], borderRadius: [3, 3, 0, 0] },
      })),
    };
  }, [data, title]);
  return <div ref={chartRef} style={{ width: '100%', height: '100%' }} />;
}


/* ==================== 环形图 ==================== */

export function PieChart({ title, data }) {
  const chartRef = useRef(null);
  useChart(chartRef, () => {
    if (!data?.length) return null;
    return {
      title: { text: title, left: 'center', top: 5, textStyle: { fontSize: 14, fontWeight: 600, fontFamily: 'Noto Serif SC' } },
      tooltip: { trigger: 'item', formatter: '{a} <br/>{b}: {c} ({d}%)' },
      legend: { bottom: 5, textStyle: { fontSize: 11 }, type: 'scroll' },
      series: [{
        name: title, type: 'pie', radius: ['38%', '62%'], center: ['50%', '50%'],
        avoidLabelOverlap: true,
        itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
        label: { show: true, formatter: '{b}\n{d}%', fontSize: 11 },
        data: data.map((d, i) => ({ ...d, itemStyle: { color: STD_COLORS[d.name] || COLORS[i] } })),
      }],
    };
  }, [data, title]);
  return <div ref={chartRef} style={{ width: '100%', height: '100%' }} />;
}


/* ==================== 碳污关联散点图 ==================== */

export function SynergyScatter({ title, data }) {
  const chartRef = useRef(null);
  useChart(chartRef, () => {
    if (!data?.length) return null;
    const groups = {};
    data.forEach(d => {
      if (!groups[d.standard]) groups[d.standard] = [];
      groups[d.standard].push([d.co2_factor, d.nox_factor, d.sample_size, d.vehicle_type]);
    });
    return {
      title: { text: title, left: 'center', top: 5, textStyle: { fontSize: 14, fontWeight: 600, fontFamily: 'Noto Serif SC' } },
      tooltip: { formatter: (p) => `${p.seriesName}<br/>${p.data[3]}<br/>CO₂: ${p.data[0]} g/km<br/>NOx: ${p.data[1]} g/km<br/>样本: ${p.data[2]}辆` },
      legend: { bottom: 5, textStyle: { fontSize: 11 } },
      grid: { left: '12%', right: '8%', bottom: '18%', top: '15%' },
      xAxis: { type: 'value', name: 'CO₂排放因子 (g/km)', nameLocation: 'middle', nameGap: 30,
        splitLine: { lineStyle: { type: 'dashed', color: '#e5e7eb' } } },
      yAxis: { type: 'value', name: 'NOx排放因子 (g/km)', nameLocation: 'middle', nameGap: 40,
        splitLine: { lineStyle: { type: 'dashed', color: '#e5e7eb' } } },
      series: Object.entries(groups).map(([std, pts]) => ({
        name: std, type: 'scatter',
        symbolSize: (d) => Math.max(Math.sqrt(d[2]) * 0.3, 8),
        data: pts,
        itemStyle: { color: STD_COLORS[std] || '#999', opacity: 0.75 },
      })),
    };
  }, [data, title]);
  return <div ref={chartRef} style={{ width: '100%', height: '100%' }} />;
}


/* ==================== 桑基图 ==================== */

export function SankeyChart({ title, data }) {
  const chartRef = useRef(null);
  useChart(chartRef, () => {
    if (!data?.nodes) return null;
    const leftColors = { '淘汰高排放车': '#D62828', '油品升级': '#F77F00', '新能源替代': '#06D6A0', '用车管理优化': '#0077B6' };
    const rightColors = { 'CO₂减排': '#0077B6', 'NOx减排': '#D62828', 'PM减排': '#F77F00' };
    return {
      title: { text: title, left: 'center', top: 5, textStyle: { fontSize: 14, fontWeight: 600, fontFamily: 'Noto Serif SC' } },
      tooltip: { trigger: 'item', formatter: (p) => p.dataType === 'edge' ? `${p.data.source} → ${p.data.target}: ${p.data.value}%` : p.name },
      series: [{
        type: 'sankey', layout: 'none', left: '10%', right: '10%', top: '18%', bottom: '10%',
        emphasis: { focus: 'adjacency' },
        nodeWidth: 20, nodeGap: 14,
        data: data.nodes.map(n => ({
          ...n, itemStyle: { color: leftColors[n.name] || rightColors[n.name] || '#999' },
        })),
        links: data.links.map(l => ({
          ...l, lineStyle: { color: leftColors[l.source] || '#ccc', opacity: 0.4 },
        })),
        label: { fontSize: 12, fontFamily: 'Noto Serif SC' },
      }],
    };
  }, [data, title]);
  return <div ref={chartRef} style={{ width: '100%', height: '100%' }} />;
}


/* ==================== 减排情景模拟器 ==================== */

export function ScenarioSimulator({ data }) {
  const [params, setParams] = useState({});

  useEffect(() => {
    if (!data?.measures) return;
    const init = {};
    data.measures.forEach(m => {
      init[m.id] = m.unit === 'bool' ? false : (m.default || 0);
    });
    setParams(init);
  }, [data]);

  const results = useMemo(() => {
    if (!data) return null;
    let co2_cut = 0, nox_cut = 0, pm_cut = 0;
    (data.measures || []).forEach(m => {
      if (m.unit === 'bool') {
        if (params[m.id]) {
          co2_cut += m.co2_reduction_pct || 0;
          nox_cut += m.nox_reduction_pct || 0;
          pm_cut += m.pm_reduction_pct || 0;
        }
      } else {
        const val = params[m.id] || 0;
        co2_cut += val * (m.co2_factor || 0);
        nox_cut += val * (m.nox_factor || 0);
        pm_cut += val * (m.pm_factor || 0);
      }
    });
    co2_cut = Math.min(co2_cut, 95);
    nox_cut = Math.min(nox_cut, 95);
    pm_cut = Math.min(pm_cut, 95);
    return {
      co2: { base: data.base_co2, reduced: +(data.base_co2 * (1 - co2_cut / 100)).toFixed(1), cut_pct: +co2_cut.toFixed(1) },
      nox: { base: data.base_nox, reduced: +(data.base_nox * (1 - nox_cut / 100)).toFixed(0), cut_pct: +nox_cut.toFixed(1) },
      pm: { base: data.base_pm, reduced: +(data.base_pm * (1 - pm_cut / 100)).toFixed(0), cut_pct: +pm_cut.toFixed(1) },
    };
  }, [params, data]);

  if (!data) return null;

  return (
    <div className="min-h-full flex flex-col">
      <h3 className="text-sm font-bold text-center py-2" style={{ fontFamily: 'Noto Serif SC' }}>减排情景模拟器</h3>
      <div className="flex-1 flex gap-4 px-3 pb-3 overflow-y-auto">
        {/* 左：滑块配置 */}
        <div className="w-[45%] space-y-4 overflow-y-auto pr-2">
          {(data.measures || []).map(m => (
            <div key={m.id} className="bg-gray-50 rounded-lg p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">{m.name}</span>
                {m.unit === 'bool' ? (
                  <button
                    onClick={() => setParams(p => ({ ...p, [m.id]: !p[m.id] }))}
                    className={`w-12 h-6 rounded-full transition-colors relative ${params[m.id] ? 'bg-green-500' : 'bg-gray-300'}`}
                  >
                    <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${params[m.id] ? 'translate-x-6' : 'translate-x-0.5'}`} />
                  </button>
                ) : (
                  <span className="text-sm font-bold" style={{ color: 'var(--theme-primary, #0077B6)' }}>{params[m.id] || 0}{m.unit}</span>
                )}
              </div>
              {m.unit !== 'bool' && (
                <input
                  type="range" min={m.min} max={m.max} step={m.step}
                  value={params[m.id] || 0}
                  onChange={e => setParams(p => ({ ...p, [m.id]: +e.target.value }))}
                  className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                  style={{ accentColor: 'var(--theme-primary, #0077B6)' }}
                />
              )}
            </div>
          ))}
        </div>

        {/* 右：结果展示 */}
        <div className="flex-1 space-y-3 overflow-y-auto">
          {results && [
            { key: 'co2', label: 'CO₂', unit: '万吨', color: '#0077B6' },
            { key: 'nox', label: 'NOx', unit: '吨', color: '#D62828' },
            { key: 'pm', label: 'PM', unit: '吨', color: '#F77F00' },
          ].map(({ key, label, unit, color }) => {
            const r = results[key];
            return (
              <div key={key} className="bg-white rounded-lg p-3 shadow-sm border">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-600">{label}排放</span>
                  <span className="text-xs px-2 py-0.5 rounded-full text-white" style={{ background: color }}>
                    减排 {r.cut_pct}%
                  </span>
                </div>
                <div className="flex items-end gap-3">
                  <div className="text-center">
                    <div className="text-xs text-gray-400">基准</div>
                    <div className="text-lg font-bold text-gray-400">{r.base.toLocaleString()}</div>
                  </div>
                  <svg className="w-6 h-6 text-gray-300 mb-1" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
                  <div className="text-center">
                    <div className="text-xs text-gray-400">情景后</div>
                    <div className="text-lg font-bold" style={{ color }}>{r.reduced.toLocaleString()}</div>
                  </div>
                  <div className="text-center ml-auto">
                    <div className="text-xs text-gray-400">减排量</div>
                    <div className="text-lg font-bold text-green-600">-{(r.base - r.reduced).toLocaleString()}</div>
                  </div>
                </div>
                {/* 进度条 */}
                <div className="mt-2 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-500" style={{ width: `${100 - r.cut_pct}%`, background: color, opacity: 0.6 }} />
                </div>
                <div className="flex justify-between text-[10px] text-gray-400 mt-0.5">
                  <span>0</span><span>{r.base.toLocaleString()} {unit}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
