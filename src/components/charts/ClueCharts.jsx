/**
 * 线索推送专用组件
 * 包含：KPI卡片、线索趋势图、类型分布环形图、区域热力条、证据时序图、处置时间轴、规则卡片、绩效表格
 */
import { useEffect, useRef, useState } from 'react';
import * as echarts from 'echarts';

const COLORS = ['#D62828', '#F77F00', '#E63946', '#6A0572', '#118AB2', '#06D6A0', '#0077B6', '#073B4C'];

function useChart(chartRef, optionFn, deps) {
  const inst = useRef(null);
  useEffect(() => {
    if (!chartRef.current) return;
    if (inst.current) inst.current.dispose();
    inst.current = echarts.init(chartRef.current);
    const opt = optionFn();
    if (opt) inst.current.setOption(opt);
    const onResize = () => inst.current?.resize();
    window.addEventListener('resize', onResize);
    return () => { window.removeEventListener('resize', onResize); inst.current?.dispose(); };
  }, deps);
}

/* ==================== 线索总览 KPI ==================== */

export function ClueKPICards({ kpi }) {
  if (!kpi) return null;
  const svgIcon = (path, color) => (
    <svg className="w-5 h-5" fill="none" stroke={color} viewBox="0 0 24 24" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d={path} />
    </svg>
  );
  const items = [
    { label: '今日新增线索', value: kpi.today_new, unit: '条', icon: svgIcon('M12 4v16m8-8H4', '#3B82F6'), color: '#3B82F6', bg: '#EFF6FF' },
    { label: '待处理线索', value: kpi.pending, unit: '条', icon: svgIcon('M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z', '#D62828'), color: '#D62828', bg: '#FEF2F2' },
    { label: '本周处理完成', value: kpi.week_done, unit: '条', icon: svgIcon('M5 13l4 4L19 7', '#10B981'), color: '#10B981', bg: '#ECFDF5' },
    { label: '线索命中率', value: (kpi.hit_rate * 100).toFixed(1), unit: '%', icon: svgIcon('M12 2a10 10 0 100 20 10 10 0 000-20zm0 6a4 4 0 110 8 4 4 0 010-8z', '#F59E0B'), color: '#F59E0B', bg: '#FFFBEB' },
    { label: '累计减排NOx', value: kpi.nox_saved, unit: '吨', icon: svgIcon('M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z', '#06D6A0'), color: '#06D6A0', bg: '#F0FDF9' },
  ];
  return (
    <div className="grid grid-cols-5 gap-3">
      {items.map((it, i) => (
        <div key={i} className="rounded-lg shadow-sm p-3 border" style={{ background: it.bg, borderColor: it.color + '30' }}>
          <div className="flex items-center gap-2 mb-1">
            <span>{it.icon}</span>
            <span className="text-xs text-gray-500">{it.label}</span>
          </div>
          <div className="flex items-end gap-1">
            <span className="text-xl font-bold" style={{ color: it.color }}>{it.value}</span>
            <span className="text-xs text-gray-400 mb-0.5">{it.unit}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ==================== 线索趋势折线图 ==================== */

export function ClueTrendChart({ title, data }) {
  const chartRef = useRef(null);
  useChart(chartRef, () => {
    if (!data) return null;
    return {
      title: { text: title, left: 'center', top: 5, textStyle: { fontSize: 14, fontWeight: 600, fontFamily: 'Noto Serif SC' } },
      tooltip: { trigger: 'axis' },
      legend: { bottom: 5, textStyle: { fontSize: 11 } },
      grid: { left: '8%', right: '5%', bottom: '18%', top: '18%' },
      xAxis: { type: 'category', data: data.dates, axisLabel: { fontSize: 10, rotate: 45 } },
      yAxis: { type: 'value', name: '线索数', splitLine: { lineStyle: { type: 'dashed', color: '#e5e7eb' } } },
      series: [
        { name: '新增线索', type: 'bar', data: data.new, itemStyle: { color: '#3B82F6', borderRadius: [3, 3, 0, 0] }, barWidth: '40%' },
        { name: '已处理', type: 'line', data: data.done, smooth: true, lineStyle: { width: 2 }, itemStyle: { color: '#10B981' },
          areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(16,185,129,0.2)' }, { offset: 1, color: 'rgba(16,185,129,0)' }]) } },
      ],
    };
  }, [data, title]);
  return <div ref={chartRef} style={{ width: '100%', height: '100%' }} />;
}

/* ==================== 类型分布环形图 ==================== */

export function ClueTypePie({ title, data }) {
  const chartRef = useRef(null);
  useChart(chartRef, () => {
    if (!data?.length) return null;
    return {
      title: { text: title, left: 'center', top: 5, textStyle: { fontSize: 14, fontWeight: 600, fontFamily: 'Noto Serif SC' } },
      tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
      legend: { bottom: 5, textStyle: { fontSize: 11 }, type: 'scroll' },
      series: [{
        type: 'pie', radius: ['35%', '60%'], center: ['50%', '50%'],
        itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
        label: { show: true, formatter: '{b}\n{d}%', fontSize: 11 },
        data: data.map(d => ({ ...d, itemStyle: { color: d.color } })),
      }],
    };
  }, [data, title]);
  return <div ref={chartRef} style={{ width: '100%', height: '100%' }} />;
}

/* ==================== 区域线索排名条形图 ==================== */

export function RegionHeatBar({ title, data }) {
  const chartRef = useRef(null);
  useChart(chartRef, () => {
    if (!data?.length) return null;
    const regions = data.map(d => d.name);
    return {
      title: { text: title, left: 'center', top: 5, textStyle: { fontSize: 14, fontWeight: 600, fontFamily: 'Noto Serif SC' } },
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { bottom: 5, textStyle: { fontSize: 11 } },
      grid: { left: '15%', right: '8%', bottom: '18%', top: '18%' },
      yAxis: { type: 'category', data: regions.reverse(), axisLabel: { fontSize: 11 } },
      xAxis: { type: 'value', name: '线索数', splitLine: { lineStyle: { type: 'dashed' } } },
      series: [
        { name: '普通线索', type: 'bar', data: data.map(d => d.count - d.high_count).reverse(),
          stack: 'total', itemStyle: { color: '#93C5FD', borderRadius: [0, 0, 0, 0] }, barWidth: '50%' },
        { name: '高危线索', type: 'bar', data: data.map(d => d.high_count).reverse(),
          stack: 'total', itemStyle: { color: '#D62828', borderRadius: [0, 4, 4, 0] }, barWidth: '50%' },
      ],
    };
  }, [data, title]);
  return <div ref={chartRef} style={{ width: '100%', height: '100%' }} />;
}

/* ==================== 状态标签 ==================== */

export function StatusBadge({ text, color }) {
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium text-white" style={{ background: color }}>
      {text}
    </span>
  );
}

export function SeverityDot({ severity, color }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs">
      <span className="w-2 h-2 rounded-full" style={{ background: color }} />
      {severity}
    </span>
  );
}

/* ==================== 证据时序图 ==================== */

export function EvidenceChart({ title, series, threshold, label }) {
  const chartRef = useRef(null);
  useChart(chartRef, () => {
    if (!series) return null;
    return {
      title: { text: title, left: 'center', top: 5, textStyle: { fontSize: 13, fontWeight: 600, fontFamily: 'Noto Serif SC' } },
      tooltip: { trigger: 'axis' },
      grid: { left: '12%', right: '5%', bottom: '12%', top: '22%' },
      xAxis: { type: 'category', data: series.dates, axisLabel: { fontSize: 10, rotate: 45 } },
      yAxis: { type: 'value', name: label || series.label, splitLine: { lineStyle: { type: 'dashed', color: '#e5e7eb' } } },
      series: [
        { name: label || '实测值', type: 'line', data: series.values, smooth: true,
          lineStyle: { width: 2, color: '#D62828' }, itemStyle: { color: '#D62828' },
          areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(214,40,40,0.15)' }, { offset: 1, color: 'rgba(214,40,40,0)' }
          ]) },
          markLine: threshold ? { silent: true, symbol: 'none', lineStyle: { color: '#10B981', type: 'dashed', width: 2 },
            data: [{ yAxis: threshold, label: { formatter: `阈值: ${threshold}`, position: 'insideEndTop', fontSize: 11 } }],
          } : undefined,
        },
      ],
    };
  }, [series, threshold, title]);
  return <div ref={chartRef} style={{ width: '100%', height: '100%' }} />;
}

/* ==================== 处置时间轴 ==================== */

export function ProcessTimeline({ timeline }) {
  if (!timeline?.length) return null;
  const dotColors = {
    '系统自动生成线索': '#3B82F6',
    '初筛通过': '#F59E0B',
    '现场查验': '#8B5CF6',
    '确认违规': '#D62828',
    '已排除嫌疑': '#10B981',
    '线索关闭': '#9CA3AF',
  };
  return (
    <div className="space-y-0">
      {timeline.map((item, i) => (
        <div key={i} className="flex gap-3">
          <div className="flex flex-col items-center">
            <div className="w-3 h-3 rounded-full border-2 mt-1" style={{ borderColor: dotColors[item.action] || '#3B82F6', background: i === timeline.length - 1 ? (dotColors[item.action] || '#3B82F6') : '#fff' }} />
            {i < timeline.length - 1 && <div className="w-0.5 flex-1 bg-gray-200" />}
          </div>
          <div className="pb-4 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="text-sm font-medium text-gray-800">{item.action}</span>
              <span className="text-xs text-gray-400">{item.operator}</span>
            </div>
            <div className="text-xs text-gray-400">{item.time}</div>
            {item.note && <div className="text-xs text-gray-500 mt-0.5">{item.note}</div>}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ==================== 执法月度趋势 ==================== */

export function EnforcementTrendChart({ title, data }) {
  const chartRef = useRef(null);
  useChart(chartRef, () => {
    if (!data) return null;
    return {
      title: { text: title, left: 'center', top: 5, textStyle: { fontSize: 14, fontWeight: 600, fontFamily: 'Noto Serif SC' } },
      tooltip: { trigger: 'axis' },
      legend: { bottom: 5, textStyle: { fontSize: 11 } },
      grid: { left: '10%', right: '10%', bottom: '18%', top: '18%' },
      xAxis: { type: 'category', data: data.months, axisLabel: { fontSize: 10, rotate: 30 } },
      yAxis: [
        { type: 'value', name: '线索数', splitLine: { lineStyle: { type: 'dashed' } } },
        { type: 'value', name: '处罚(万元)', position: 'right', splitLine: { show: false } },
      ],
      series: [
        { name: '推送线索', type: 'bar', data: data.clues, itemStyle: { color: '#93C5FD', borderRadius: [3, 3, 0, 0] }, barWidth: '25%' },
        { name: '查实违规', type: 'bar', data: data.confirmed, itemStyle: { color: '#D62828', borderRadius: [3, 3, 0, 0] }, barWidth: '25%' },
        { name: '处罚金额', type: 'line', data: data.fines, yAxisIndex: 1, smooth: true,
          lineStyle: { width: 2, color: '#F59E0B' }, itemStyle: { color: '#F59E0B' } },
      ],
    };
  }, [data, title]);
  return <div ref={chartRef} style={{ width: '100%', height: '100%' }} />;
}

/* ==================== 类型查实率柱状图 ==================== */

export function TypeHitRateChart({ title, data }) {
  const chartRef = useRef(null);
  useChart(chartRef, () => {
    if (!data?.length) return null;
    return {
      title: { text: title, left: 'center', top: 5, textStyle: { fontSize: 14, fontWeight: 600, fontFamily: 'Noto Serif SC' } },
      tooltip: { trigger: 'axis', formatter: '{b}: {c}%' },
      grid: { left: '25%', right: '10%', bottom: '10%', top: '18%' },
      yAxis: { type: 'category', data: data.map(d => d.name).reverse(), axisLabel: { fontSize: 11 } },
      xAxis: { type: 'value', name: '查实率 (%)', max: 100, splitLine: { lineStyle: { type: 'dashed' } } },
      series: [{
        type: 'bar', data: data.map(d => ({ value: d.hit_rate, itemStyle: { color: d.color } })).reverse(),
        barWidth: '45%',
        label: { show: true, position: 'right', formatter: '{c}%', fontSize: 11 },
        itemStyle: { borderRadius: [0, 4, 4, 0] },
      }],
    };
  }, [data, title]);
  return <div ref={chartRef} style={{ width: '100%', height: '100%' }} />;
}

/* ==================== 执法KPI ==================== */

export function EnforcementKPI({ kpi }) {
  if (!kpi) return null;
  const items = [
    { label: '累计推送线索', value: kpi.total_clues?.toLocaleString(), unit: '条', color: '#3B82F6' },
    { label: '查实违规', value: kpi.total_confirmed?.toLocaleString(), unit: '条', color: '#D62828' },
    { label: '查实率', value: kpi.hit_rate, unit: '%', color: '#F59E0B' },
    { label: '减排NOx', value: kpi.nox_saved, unit: '吨', color: '#06D6A0' },
    { label: '减排CO₂', value: kpi.co2_saved?.toLocaleString(), unit: '吨', color: '#0077B6' },
    { label: '累计处罚', value: kpi.total_fine, unit: '万元', color: '#8B5CF6' },
  ];
  return (
    <div className="grid grid-cols-6 gap-2">
      {items.map((it, i) => (
        <div key={i} className="bg-white rounded-lg shadow-sm p-3 border-t-2 text-center" style={{ borderTopColor: it.color }}>
          <div className="text-xs text-gray-500 mb-1">{it.label}</div>
          <span className="text-lg font-bold" style={{ color: it.color }}>{it.value}</span>
          <span className="text-xs text-gray-400 ml-1">{it.unit}</span>
        </div>
      ))}
    </div>
  );
}
