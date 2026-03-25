import { useEffect, useRef, useState } from 'react';
import * as echarts from 'echarts';
import * as XLSX from 'xlsx';

/** 箱线图 */
export function BoxPlotChart({ title, data, xAxisType, onXAxisChange, showAxisSwitch = false }) {
  const chartRef = useRef(null);
  const inst = useRef(null);
  useEffect(() => {
    if (!chartRef.current || !data) return;
    if (inst.current) inst.current.dispose();
    inst.current = echarts.init(chartRef.current);
    inst.current.setOption({
      title: { text: title, left: 'center', top: 10, textStyle: { fontSize: 14, fontWeight: 600, fontFamily: 'Noto Serif SC' } },
      tooltip: { trigger: 'item', formatter: (p) => `${p.name}<br/>最大: ${p.data[5]}<br/>Q3: ${p.data[4]}<br/>中位: ${p.data[3]}<br/>Q1: ${p.data[2]}<br/>最小: ${p.data[1]}` },
      grid: { left: '12%', right: '8%', bottom: '12%', top: showAxisSwitch ? '22%' : '18%', containLabel: true },
      xAxis: { type: 'category', data: data.categories, axisLabel: { fontSize: 11, rotate: data.categories?.length > 6 ? 30 : 0 }, splitLine: { show: false } },
      yAxis: { type: 'value', name: data.yAxisLabel, splitLine: { lineStyle: { type: 'dashed', color: '#e5e7eb' } } },
      series: [{ type: 'boxplot', data: data.boxData, itemStyle: { borderColor: '#0077B6', borderWidth: 2, color: 'rgba(0,119,182,0.2)' } }],
    });
    const onResize = () => inst.current?.resize();
    window.addEventListener('resize', onResize);
    return () => { window.removeEventListener('resize', onResize); inst.current?.dispose(); };
  }, [data, title]);

  return (
    <div className="relative w-full h-full">
      {showAxisSwitch && (
        <div className="absolute top-2 right-4 z-10 flex">
          <button className={`chart-axis-btn ${xAxisType === 'vehicle' ? 'active' : ''}`} onClick={() => onXAxisChange('vehicle')}>车辆品牌</button>
          <button className={`chart-axis-btn ${xAxisType === 'engine' ? 'active' : ''}`} onClick={() => onXAxisChange('engine')}>发动机品牌</button>
        </div>
      )}
      <div ref={chartRef} style={{ width: '100%', height: '100%' }} />
    </div>
  );
}

/** 折线图 */
export function SmartLineChart({ title, data, xAxisLabel }) {
  const chartRef = useRef(null);
  const inst = useRef(null);
  useEffect(() => {
    if (!chartRef.current || !data) return;
    if (inst.current) inst.current.dispose();
    inst.current = echarts.init(chartRef.current);
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];
    inst.current.setOption({
      title: { text: title, left: 'center', top: 10, textStyle: { fontSize: 14, fontWeight: 600, fontFamily: 'Noto Serif SC' } },
      tooltip: { trigger: 'axis', axisPointer: { type: 'cross' } },
      legend: { bottom: 10, left: 'center', textStyle: { fontSize: 11 } },
      grid: { left: '12%', right: '8%', bottom: '18%', top: '18%', containLabel: true },
      xAxis: { type: 'category', data: data.xData, name: xAxisLabel, nameLocation: 'middle', nameGap: 30, boundaryGap: false },
      yAxis: { type: 'value', name: data.yAxisLabel, splitLine: { lineStyle: { type: 'dashed', color: '#e5e7eb' } } },
      series: data.series?.map((s, i) => ({ name: s.name, type: 'line', data: s.data, smooth: true, lineStyle: { width: 2 }, symbol: 'circle', symbolSize: 6, itemStyle: { color: colors[i % 8] } })) || [],
    });
    const onResize = () => inst.current?.resize();
    window.addEventListener('resize', onResize);
    return () => { window.removeEventListener('resize', onResize); inst.current?.dispose(); };
  }, [data, title]);
  return <div ref={chartRef} style={{ width: '100%', height: '100%' }} />;
}

/** 热力图 (NOx MAP) */
export function HeatmapChart({ title, data }) {
  const chartRef = useRef(null);
  const inst = useRef(null);
  useEffect(() => {
    if (!chartRef.current || !data) return;
    if (inst.current) inst.current.dispose();
    inst.current = echarts.init(chartRef.current);
    inst.current.setOption({
      title: { text: title, left: 'center', top: 10, textStyle: { fontSize: 14, fontWeight: 600, fontFamily: 'Noto Serif SC' } },
      tooltip: { position: 'top', formatter: (p) => `转速: ${p.data[0]} rpm<br/>扭矩: ${p.data[1]} N·m<br/>NOx: ${p.data[2]} ppm` },
      grid: { left: '15%', right: '15%', bottom: '15%', top: '15%' },
      xAxis: { type: 'category', data: data.xData, name: '转速 (rpm)', nameLocation: 'middle', nameGap: 30, splitArea: { show: true } },
      yAxis: { type: 'category', data: data.yData, name: '扭矩 (N·m)', nameLocation: 'middle', nameGap: 40, splitArea: { show: true } },
      visualMap: { min: 0, max: 1200, calculable: true, orient: 'vertical', right: '2%', top: 'center', inRange: { color: ['#313695', '#4575b4', '#74add1', '#abd9e9', '#e0f3f8', '#ffffbf', '#fee090', '#fdae61', '#f46d43', '#d73027', '#a50026'] } },
      series: [{ name: 'NOx浓度', type: 'heatmap', data: data.heatData, label: { show: false }, emphasis: { itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0,0,0,0.5)' } } }],
    });
    const onResize = () => inst.current?.resize();
    window.addEventListener('resize', onResize);
    return () => { window.removeEventListener('resize', onResize); inst.current?.dispose(); };
  }, [data, title]);
  return <div ref={chartRef} style={{ width: '100%', height: '100%' }} />;
}

/** 核密度图 (DPF) */
export function DensityChart({ title, data }) {
  const chartRef = useRef(null);
  const inst = useRef(null);
  useEffect(() => {
    if (!chartRef.current || !data) return;
    if (inst.current) inst.current.dispose();
    inst.current = echarts.init(chartRef.current);
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
    inst.current.setOption({
      title: { text: title, left: 'center', top: 10, textStyle: { fontSize: 14, fontWeight: 600, fontFamily: 'Noto Serif SC' } },
      tooltip: { trigger: 'axis' },
      legend: { bottom: 10, left: 'center', textStyle: { fontSize: 11 } },
      grid: { left: '12%', right: '8%', bottom: '18%', top: '18%', containLabel: true },
      xAxis: { type: 'value', name: 'DPF压差 (kPa)', nameLocation: 'middle', nameGap: 30 },
      yAxis: { type: 'value', name: '概率密度', splitLine: { lineStyle: { type: 'dashed', color: '#e5e7eb' } } },
      series: data.series?.map((s, i) => ({ name: s.name, type: 'line', data: s.data, smooth: true, lineStyle: { width: 2 }, areaStyle: { opacity: 0.3 }, symbol: 'none', itemStyle: { color: colors[i % 5] } })) || [],
    });
    const onResize = () => inst.current?.resize();
    window.addEventListener('resize', onResize);
    return () => { window.removeEventListener('resize', onResize); inst.current?.dispose(); };
  }, [data, title]);
  return <div ref={chartRef} style={{ width: '100%', height: '100%' }} />;
}

/** 堆叠柱状图 */
export function StackedBarChart({ title, data }) {
  const chartRef = useRef(null);
  const inst = useRef(null);
  useEffect(() => {
    if (!chartRef.current || !data) return;
    if (inst.current) inst.current.dispose();
    inst.current = echarts.init(chartRef.current);
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];
    inst.current.setOption({
      title: { text: title, left: 'center', top: 10, textStyle: { fontSize: 14, fontWeight: 600, fontFamily: 'Noto Serif SC' } },
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { bottom: 10, left: 'center', textStyle: { fontSize: 10 }, type: 'scroll' },
      grid: { left: '12%', right: '8%', bottom: '20%', top: '18%', containLabel: true },
      xAxis: { type: 'category', data: data.xData, axisLabel: { fontSize: 10, rotate: 30 } },
      yAxis: { type: 'value', name: data.yAxisLabel, splitLine: { lineStyle: { type: 'dashed', color: '#e5e7eb' } } },
      series: data.series?.map((s, i) => ({ name: s.name, type: 'bar', stack: 'total', data: s.data, itemStyle: { color: colors[i % 7] } })) || [],
    });
    const onResize = () => inst.current?.resize();
    window.addEventListener('resize', onResize);
    return () => { window.removeEventListener('resize', onResize); inst.current?.dispose(); };
  }, [data, title]);
  return <div ref={chartRef} style={{ width: '100%', height: '100%' }} />;
}

/** 数据表格 */
function exportToExcel(columns, data, filename) {
  const ws = XLSX.utils.aoa_to_sheet([columns, ...data]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
  XLSX.writeFile(wb, `${filename}.xlsx`);
}

export function DataTable({ title, columns, data }) {
  const [selectedRow, setSelectedRow] = useState(null);
  return (
    <div className="h-full flex flex-col bg-white rounded-lg shadow-sm">
      <div className="flex items-center justify-between px-3 py-2 border-b">
        <h3 className="text-sm font-semibold">{title}</h3>
        {columns && data && (
          <button onClick={() => exportToExcel(columns, data, title || '导出数据')}
            className="text-xs text-gray-400 hover:text-blue-600 flex items-center gap-1 transition-colors"
            title="导出Excel">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            导出
          </button>
        )}
      </div>
      <div className="flex-1 overflow-auto">
        <table className="w-full text-xs">
          <thead className="bg-gray-50 sticky top-0">
            <tr>{columns?.map((col, i) => <th key={i} className="px-2 py-2 text-left font-medium text-gray-600 border-b whitespace-nowrap">{col}</th>)}</tr>
          </thead>
          <tbody>
            {data?.map((row, i) => (
              <tr key={i} className={`cursor-pointer hover:bg-blue-50 ${selectedRow === i ? 'bg-blue-100' : ''}`} onClick={() => setSelectedRow(i)}>
                {row.map((cell, j) => <td key={j} className="px-2 py-1.5 border-b text-gray-700">{cell}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

