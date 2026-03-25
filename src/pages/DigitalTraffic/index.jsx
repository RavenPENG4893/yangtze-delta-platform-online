import { useState, useMemo, useEffect, useRef } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, BarElement, PointElement, LineElement,
  Title, Tooltip, Legend, Filler,
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';
import * as echarts from 'echarts';
import Sidebar from '@/components/common/Sidebar';
import RegionFilter from '@/components/common/RegionFilter';
import SourceTypeBadge from '@/components/common/SourceTypeBadge';
import YearRangeDropdown from '@/components/common/YearRangeDropdown';
import { DigitalTrafficIcons } from '@/components/common/Icons';
import { motorVehicleMenu, chartTypes } from '@/data/modules';
import { getSubModuleMenu, subModuleChartTypes, subModuleLabels } from '@/data/subModuleMenus';
import { regionData } from '@/data/regions';
import { generateChartData, generateActivityLineData, generateEnterpriseData } from '@/data/mockDigitalTraffic';
import { dimensionLabels } from '@/data/subModuleLabels';
import { fetchFleetStructure, fetchFleetActivity, fetchEnterpriseRanking } from '@/api/client';
import { createRng } from '@/utils/subModuleData';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend, Filler);

/* ============================================================
   能源结构统计面板
   ============================================================ */
function EnergyStatsPanel({ subModuleId = 'motor-vehicle' }) {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);
  const moduleLabels = dimensionLabels[subModuleId] || dimensionLabels['motor-vehicle'];
  const energyNames = moduleLabels.energy || ['柴油', '汽油', '天然气', '电动', '混合动力'];
  const energyColors = moduleLabels.energyColors || ['#475569', '#3b82f6', '#f59e0b', '#10b981', '#8b5cf6'];
  const energyTitle = moduleLabels.energyTitle || '能源结构变化趋势';

  useEffect(() => {
    if (!chartRef.current) return;
    if (chartInstance.current) chartInstance.current.dispose();
    chartInstance.current = echarts.init(chartRef.current);

    const years = ['2016','2017','2018','2019','2020','2021','2022','2023','2024','2025'];
    const baseShare = 90 / energyNames.length;
    const rng = createRng(`energy-${subModuleId}`);
    const option = {
      title: { text: energyTitle, left: 'center', top: 5, textStyle: { fontFamily: 'Noto Serif SC', fontSize: 14, fontWeight: 'bold' } },
      tooltip: { trigger: 'axis' },
      legend: { top: 30, textStyle: { fontSize: 11 } },
      grid: { left: '8%', right: '4%', bottom: '8%', top: 80, containLabel: true },
      xAxis: { type: 'category', data: years },
      yAxis: { type: 'value', name: '占比(%)', splitLine: { lineStyle: { type: 'dashed', color: '#e5e7eb' } } },
      series: energyNames.map((name, idx) => ({
        name,
        type: 'line',
        data: years.map((_, i) => {
          const trend = idx === 0 ? (65 - i * 3.2) : idx === energyNames.length - 1 ? (0.2 + i * 2.5) : (baseShare - idx * 3 + i * 0.5);
          return Math.max(0, trend + rng() * 2).toFixed(1);
        }),
        smooth: true,
        itemStyle: { color: energyColors[idx] || '#6b7280' },
      })),
    };
    chartInstance.current.setOption(option);
    const handleResize = () => chartInstance.current?.resize();
    window.addEventListener('resize', handleResize);
    return () => { window.removeEventListener('resize', handleResize); chartInstance.current?.dispose(); };
  }, [subModuleId]);

  return <div className="h-full" ref={chartRef} />;
}

/* ============================================================
   企业排放统计面板 — API 驱动
   ============================================================ */
function EnterpriseStatsPanel({ subModuleId = 'motor-vehicle' }) {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);
  const [topFilter, setTopFilter] = useState('top20');
  const [chartMode, setChartMode] = useState('clean');
  const [enterpriseData, setEnterpriseData] = useState([]);
  const [loading, setLoading] = useState(true);

  const moduleLabels = dimensionLabels[subModuleId] || dimensionLabels['motor-vehicle'];
  const enterpriseTitle = moduleLabels.enterpriseTitle || '重点企业排放标准分布';
  const standards = moduleLabels.enterpriseStandards || ['国三', '国四', '国五', '国六', '新能源'];
  const standardColors = moduleLabels.enterpriseStandardColors || ['#94a3b8', '#475569', '#1e3a5f', '#3b82f6', '#10b981'];

  const topCount = { top10: 10, top20: 20, top30: 30 }[topFilter] || 20;

  // 从 API 获取数据，降级到本地
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchEnterpriseRanking(topCount).then((res) => {
      if (cancelled) return;
      if (res?.data) {
        setEnterpriseData(res.data);
      } else {
        setEnterpriseData(generateEnterpriseData(topCount, subModuleId));
      }
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, [topCount, subModuleId]);

  useEffect(() => {
    if (!chartRef.current || enterpriseData.length === 0) return;
    if (chartInstance.current) chartInstance.current.dispose();
    chartInstance.current = echarts.init(chartRef.current);

    const sortedData = [...enterpriseData].sort((a, b) => b.total - a.total);
    const names = sortedData.map((d) => d.name);
    const ratios = sortedData.map((d) => chartMode === 'clean' ? parseFloat(d.cleanRatio) : parseFloat(d.dirtyRatio));
    const maxTotal = Math.max(...sortedData.map((s) => s.total));

    const trendLabel = chartMode === 'clean' ? '清洁占比趋势' : '高排放占比趋势';

    const option = {
      title: { text: enterpriseTitle, left: 'center', top: 5, textStyle: { fontFamily: 'Noto Serif SC, SimSun, serif', fontSize: 13, fontWeight: 'bold', color: '#000' } },
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { data: [...standards, trendLabel], top: 30, textStyle: { fontFamily: 'Noto Serif SC', fontSize: 10 } },
      grid: { left: '3%', right: '8%', bottom: '3%', top: '80px', containLabel: true },
      xAxis: { type: 'value', name: '保有量', splitLine: { show: false } },
      yAxis: { type: 'category', data: names, inverse: true, axisLabel: { fontSize: 9, width: 120, overflow: 'truncate', ellipsis: '...' }, splitLine: { show: false } },
      series: [
        ...standards.map((std, idx) => ({
          name: std,
          type: 'bar',
          stack: 'total',
          data: sortedData.map((d) => d.values?.[idx] || 0),
          itemStyle: { color: standardColors[idx] || '#6b7280' },
          barWidth: '60%',
          ...(idx === standards.length - 1 ? { label: { show: true, position: 'right', formatter: (p) => ratios[p.dataIndex] + '%', fontSize: 9, color: '#f97316' } } : {}),
        })),
        {
          name: trendLabel,
          type: 'line', smooth: true, symbol: 'circle', symbolSize: 6,
          data: sortedData.map((d) => { const r = chartMode === 'clean' ? parseFloat(d.cleanRatio) : parseFloat(d.dirtyRatio); return (r / 100) * maxTotal; }),
          lineStyle: { color: '#f97316', width: 2 }, itemStyle: { color: '#f97316' }, z: 10,
        },
      ],
    };
    chartInstance.current.setOption(option);
    const handleResize = () => chartInstance.current?.resize();
    window.addEventListener('resize', handleResize);
    return () => { window.removeEventListener('resize', handleResize); chartInstance.current?.dispose(); };
  }, [enterpriseData, chartMode, subModuleId]);

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center gap-3 mb-3 flex-shrink-0">
        <div className="flex gap-1">
          {['top10', 'top20', 'top30'].map((opt) => (
            <button key={opt} onClick={() => setTopFilter(opt)}
              className={`px-3 py-1 rounded text-sm ${topFilter === opt ? 'text-white' : 'bg-gray-100 text-black'}`}
              style={{ background: topFilter === opt ? 'var(--theme-btn-bg)' : '' }}
            >{opt.toUpperCase()}</button>
          ))}
        </div>
        <div className="flex gap-1">
          {['clean', 'dirty'].map((mode) => (
            <button key={mode} onClick={() => setChartMode(mode)}
              className={`px-3 py-1 rounded text-sm ${chartMode === mode ? 'text-white' : 'bg-gray-100 text-black'}`}
              style={{ background: chartMode === mode ? 'var(--theme-btn-bg)' : '' }}
            >{mode === 'clean' ? '清洁占比' : '高排放占比'}</button>
          ))}
        </div>
        {loading && <span className="text-xs text-gray-400 ml-2">加载中...</span>}
      </div>
      <div className="flex-1 min-h-0" ref={chartRef} />
    </div>
  );
}

/* ============================================================
   主页面
   ============================================================ */
export default function DigitalTrafficPage() {
  const { activeSubModule } = useOutletContext() || {};

  // 根据当前子模块动态选择侧边栏菜单和图表维度
  const currentSubModule = activeSubModule || 'motor-vehicle';
  const currentMenu = currentSubModule === 'motor-vehicle' 
    ? motorVehicleMenu 
    : (getSubModuleMenu('digital-traffic', currentSubModule) || motorVehicleMenu);
  const currentChartTypes = subModuleChartTypes[currentSubModule] || chartTypes;
  const currentLabel = subModuleLabels[currentSubModule] || '机动车';

  const [activeMenu, setActiveMenu] = useState('fleet-structure');
  const [filters, setFilters] = useState({
    region: '全国', province: '', city: '', district: '',
    hotArea: '', enterprise: '', startDate: '', endDate: '',
    yearRange: '近5年', chartType: '排放标准',
    energyType: '全部', vehicleType: '全部',
  });
  const [activeChartType, setActiveChartType] = useState(currentChartTypes[0]);
  const [currentChartIndex, setCurrentChartIndex] = useState(0);
  const [timeGranularity, setTimeGranularity] = useState('按年');
  const [activityDataMode, setActivityDataMode] = useState('在线数');
  const [openTabs, setOpenTabs] = useState([{ id: `${currentSubModule}-fleet-structure`, name: `${currentLabel} - ${currentMenu[0]?.children?.[0]?.name || '结构'}`, active: true }]);

  // 子模块切换时重置状态
  useEffect(() => {
    setActiveMenu('fleet-structure');
    setActiveChartType(currentChartTypes[0]);
    setCurrentChartIndex(0);
    setOpenTabs([{ id: `${currentSubModule}-fleet-structure`, name: `${currentLabel} - ${currentMenu[0]?.children?.[0]?.name || '结构'}`, active: true }]);
  }, [currentSubModule]);

  // ---- API 驱动的图表数据 ----
  const [fleetData, setFleetData] = useState({});
  const [activityData, setActivityData] = useState(null);
  const [dataLoading, setDataLoading] = useState(false);

  const getMenuInfo = () => {
    for (const menu of currentMenu) {
      const child = menu.children?.find((c) => c.id === activeMenu);
      if (child) return { ...child, parentId: menu.id, parentName: menu.name };
    }
    return { name: '车队结构', dataType: 'all-fleet', parentName: '全量' };
  };
  const menuInfo = getMenuInfo();
  const isActivityPage = menuInfo.dataType?.includes('activity');
  const isEnterpriseStats = activeMenu === 'enterprise-stats';
  const isEnergyStats = activeMenu === 'energy-stats';
  const showSpecialPanel = isEnergyStats || isEnterpriseStats;

  // 获取车队结构数据（5 种维度全部加载）
  useEffect(() => {
    if (showSpecialPanel || isActivityPage) return;
    let cancelled = false;
    setDataLoading(true);

    // 并行请求所有维度
    Promise.all(
      currentChartTypes.map((type) =>
        fetchFleetStructure({
          dimension: type,
          fuelCategory: menuInfo.dataType,
          region: filters.region !== '全国' ? filters.region : undefined,
          yearRange: filters.yearRange,
        }).then((res) => {
          if (res) return { type, data: res };
          // 降级到本地
          return { type, data: generateChartData({ ...filters, chartType: type }, menuInfo.dataType, currentSubModule) };
        })
      )
    ).then((results) => {
      if (cancelled) return;
      const map = {};
      results.forEach((r) => { map[r.type] = r.data; });
      setFleetData(map);
      setDataLoading(false);
    });

    return () => { cancelled = true; };
  }, [filters.region, filters.yearRange, menuInfo.dataType, showSpecialPanel, isActivityPage, currentSubModule]);

  // 获取活动水平数据
  useEffect(() => {
    if (!isActivityPage) return;
    let cancelled = false;
    setDataLoading(true);

    fetchFleetActivity({
      dimension: activeChartType,
      fuelCategory: menuInfo.dataType,
      granularity: timeGranularity,
      dataMode: activityDataMode,
      region: filters.region !== '全国' ? filters.region : undefined,
    }).then((res) => {
      if (cancelled) return;
      if (res) {
        setActivityData(res);
      } else {
        setActivityData(generateActivityLineData({ ...filters, chartType: activeChartType }, menuInfo.dataType, timeGranularity, activityDataMode, currentSubModule));
      }
      setDataLoading(false);
    });

    return () => { cancelled = true; };
  }, [isActivityPage, activeChartType, menuInfo.dataType, timeGranularity, activityDataMode, filters.region, currentSubModule]);

  // 构造所有图表配置
  const allCharts = useMemo(() =>
    currentChartTypes.map((type) => ({
      type,
      title: `${menuInfo.parentName} - 按${type}分布（年际变化）`,
      data: fleetData[type] || generateChartData({ ...filters, chartType: type }, menuInfo.dataType, currentSubModule),
    })),
    [fleetData, menuInfo.parentName, menuInfo.dataType, filters]
  );

  // 侧边栏
  const handleMenuSelect = (parentId, childId) => {
    setActiveMenu(childId);
    const menuItem = currentMenu.find((m) => m.id === parentId);
    const childItem = menuItem?.children?.find((c) => c.id === childId);
    const tabId = `motor-vehicle-${childId}`;
    const tabName = `机动车 - ${childItem?.name || ''}`;
    if (!openTabs.find((t) => t.id === tabId)) {
      setOpenTabs((prev) => [...prev.map((t) => ({ ...t, active: false })), { id: tabId, name: tabName, active: true }]);
    } else {
      setOpenTabs((prev) => prev.map((t) => ({ ...t, active: t.id === tabId })));
    }
  };
  const closeTab = (tabId) => {
    setOpenTabs((prev) => {
      const newTabs = prev.filter((t) => t.id !== tabId);
      if (newTabs.length > 0 && prev.find((t) => t.id === tabId)?.active) newTabs[newTabs.length - 1].active = true;
      return newTabs;
    });
  };
  const getIconComponent = (menuId) => DigitalTrafficIcons[menuId];
  const handlePrevChart = () => { const idx = (currentChartIndex - 1 + allCharts.length) % allCharts.length; setCurrentChartIndex(idx); setActiveChartType(currentChartTypes[idx]); };
  const handleNextChart = () => { const idx = (currentChartIndex + 1) % allCharts.length; setCurrentChartIndex(idx); setActiveChartType(currentChartTypes[idx]); };

  // Chart.js 通用配置
  const barOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { position: 'top', labels: { font: { family: 'Noto Serif SC, SimSun, serif', size: 13, weight: 'bold' }, color: '#000', usePointStyle: true, padding: 15 } } },
    scales: {
      x: { stacked: true, grid: { display: false }, ticks: { font: { family: 'Noto Serif SC', size: 13, weight: 'bold' }, color: '#000' } },
      y: { stacked: true, grid: { display: false }, ticks: { font: { family: 'Noto Serif SC', size: 13, weight: 'bold' }, color: '#000' }, title: { display: true, text: '车辆保有量(万辆)', font: { family: 'Noto Serif SC', size: 13, weight: 'bold' }, color: '#000' } },
    },
  };
  const lineOptions = {
    responsive: true, maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: { legend: { position: 'top', align: 'end', labels: { font: { family: 'Noto Serif SC', size: 11 }, color: '#000', usePointStyle: true, padding: 15 } } },
    scales: {
      x: { grid: { display: false }, ticks: { font: { family: 'Noto Serif SC' }, color: '#000', maxRotation: 45 } },
      y: { grid: { display: false }, ticks: { font: { family: 'Noto Serif SC' }, color: '#000' }, title: { display: true, text: activityData?.yAxisLabel || '', font: { family: 'Noto Serif SC', size: 12 }, color: '#000' }, beginAtZero: true },
    },
  };

  return (
    <div className="flex h-full bg-gray-100 overflow-hidden">
      <Sidebar menuItems={currentMenu} getIcon={getIconComponent} activeMenu={activeMenu} onMenuSelect={handleMenuSelect} />

      <div className="flex-1 flex flex-col overflow-hidden" style={{ fontFamily: 'Noto Serif SC, SimSun, serif' }}>
        {/* 标签页栏 */}
        <div className="px-4 py-1 flex items-end gap-1 flex-shrink-0 overflow-x-auto" style={{ background: 'var(--theme-nav2-bg)', borderBottom: '1px solid #e5e7eb' }}>
          {openTabs.map((tab) => (
            <div key={tab.id} className={`browser-tab ${tab.active ? 'active' : ''}`}
              onClick={() => setOpenTabs((prev) => prev.map((t) => ({ ...t, active: t.id === tab.id })))}>
              <span className="truncate max-w-[180px]">{tab.name}</span>
              <span className="browser-tab-close" onClick={(e) => { e.stopPropagation(); closeTab(tab.id); }}>
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </span>
            </div>
          ))}
        </div>

        {/* 筛选器 */}
        <div className="bg-white border-b px-4 py-3 flex-shrink-0">
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <RegionFilter filters={filters} onFilterChange={setFilters} />
            <SourceTypeBadge activeSubModule={activeSubModule || 'motor-vehicle'} />
            <select value={filters.hotArea} onChange={(e) => setFilters((p) => ({ ...p, hotArea: e.target.value }))} className="filter-select">
              <option value="">热点区域</option>
              {regionData.hotAreas.map((h) => <option key={h} value={h}>{h}</option>)}
            </select>
            <select value={filters.enterprise} onChange={(e) => setFilters((p) => ({ ...p, enterprise: e.target.value }))} className="filter-select">
              <option value="">重点企业</option>
              {regionData.enterprises.map((ent) => <option key={ent} value={ent}>{ent}</option>)}
            </select>
            <span className="text-sm font-medium text-black ml-2">时间范围：</span>
            <input type="date" value={filters.startDate} onChange={(e) => setFilters((p) => ({ ...p, startDate: e.target.value }))} className="filter-select" />
            <span className="text-gray-500">至</span>
            <input type="date" value={filters.endDate} onChange={(e) => setFilters((p) => ({ ...p, endDate: e.target.value }))} className="filter-select" />
            <YearRangeDropdown value={filters.yearRange} onChange={(val) => setFilters((p) => ({ ...p, yearRange: val }))} />
          </div>
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <span className="text-sm font-medium text-black">能源类型：</span>
            <select value={filters.energyType} onChange={(e) => setFilters((p) => ({ ...p, energyType: e.target.value }))} className="filter-select">
              <option value="全部">全部</option><option value="柴油">柴油</option><option value="汽油">汽油</option><option value="电动">电动</option>
            </select>
            <span className="text-sm font-medium text-black ml-4">车辆分类：</span>
            <select value={filters.vehicleType} onChange={(e) => setFilters((p) => ({ ...p, vehicleType: e.target.value }))} className="filter-select">
              <option value="全部">全部</option><option value="重卡">重卡</option><option value="渣土车">渣土车</option>
            </select>
            <div className="ml-auto flex items-center gap-2">
              {dataLoading && <span className="text-xs text-blue-500 animate-pulse">数据加载中...</span>}
              <span className="text-[10px] text-gray-400">数据更新：{new Date().toLocaleDateString('zh-CN')} {new Date().getHours().toString().padStart(2,'0')}:00</span>
              <button className="px-3 py-1 border border-gray-300 rounded text-sm text-gray-600 hover:bg-gray-50 flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>导出
              </button>
              <button className="px-4 py-1 text-white rounded text-sm font-medium" style={{ background: 'var(--theme-btn-bg)' }}>查询</button>
            </div>
          </div>
          {!showSpecialPanel && (
            <div className="flex items-center justify-between border-t pt-3">
              <div className="flex gap-1">
                {currentChartTypes.map((tab, idx) => (
                  <button key={tab} onClick={() => { setActiveChartType(tab); setCurrentChartIndex(idx); }}
                    className={`px-4 py-1.5 rounded text-sm font-medium transition-colors ${activeChartType === tab ? 'text-white' : 'bg-gray-100 text-black hover:bg-gray-200'}`}
                    style={{ background: activeChartType === tab ? 'var(--theme-btn-bg)' : '' }}
                  >{tab}</button>
                ))}
              </div>
            </div>
          )}
          {isActivityPage && (
            <div className="flex items-center justify-center gap-4 mt-3 pt-3 border-t">
              <div className="flex gap-1 border border-gray-300 rounded-lg overflow-hidden">
                {['按年', '按月', '按日', '按小时'].map((g) => (
                  <button key={g} onClick={() => setTimeGranularity(g)}
                    className={`px-4 py-1.5 text-sm transition-colors ${timeGranularity === g ? 'text-white' : 'bg-white text-gray-600 hover:bg-gray-100'}`}
                    style={{ background: timeGranularity === g ? 'var(--theme-btn-bg)' : '' }}
                  >{g}</button>
                ))}
              </div>
              <div className="flex gap-1 border border-gray-300 rounded-lg overflow-hidden">
                {['在线数', '行驶里程'].map((mode) => (
                  <button key={mode} onClick={() => setActivityDataMode(mode)}
                    className={`px-4 py-1.5 text-sm transition-colors ${activityDataMode === mode ? 'text-white' : 'bg-white text-gray-600 hover:bg-gray-100'}`}
                    style={{ background: activityDataMode === mode ? 'var(--theme-btn-bg)' : '' }}
                  >{mode}</button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 图表区 */}
        {showSpecialPanel ? (
          <div className="flex-1 overflow-hidden p-4 bg-gray-50">
            <div className="h-full animate-fadeIn">
              {isEnterpriseStats ? <EnterpriseStatsPanel subModuleId={currentSubModule} /> : <EnergyStatsPanel subModuleId={currentSubModule} />}
            </div>
          </div>
        ) : isActivityPage ? (
          <div className="flex-1 overflow-hidden p-4 bg-gray-50">
            <div className="bg-white rounded-xl shadow-sm p-4 h-full flex flex-col animate-fadeIn">
              <h3 className="text-base font-semibold text-black mb-4 flex-shrink-0">
                {menuInfo.parentName} - {activeChartType}（{activityDataMode}）
              </h3>
              <div className="flex-1 min-h-0">
                {activityData && <Line data={activityData} options={lineOptions} />}
              </div>
              <div className="mt-4 pt-4 border-t border-gray-100 text-xs text-gray-500 flex-shrink-0">说明：系统数据来源为统计年鉴和移动源环境管理年报</div>
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-hidden relative bg-gray-50">
            <div className="h-full p-4">
              <div className="chart-container h-full flex flex-col animate-fadeIn">
                <h3 className="text-base font-bold text-black mb-3 flex-shrink-0">{allCharts[currentChartIndex]?.title}</h3>
                <div className="flex-1 min-h-0">
                  {allCharts[currentChartIndex]?.data && <Bar data={allCharts[currentChartIndex].data} options={barOptions} />}
                </div>
                <div className="mt-3 pt-3 border-t border-gray-200 text-xs text-gray-500 flex-shrink-0">说明：系统数据来源为统计年鉴和移动源环境管理年报</div>
              </div>
            </div>
            <button onClick={handlePrevChart} className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 hover:bg-white shadow-lg rounded-full flex items-center justify-center z-10">
              <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            </button>
            <button onClick={handleNextChart} className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 hover:bg-white shadow-lg rounded-full flex items-center justify-center z-10">
              <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </button>
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-white/90 px-3 py-1.5 rounded-full shadow-lg z-10">
              {allCharts.map((_, index) => (
                <button key={index} onClick={() => { setCurrentChartIndex(index); setActiveChartType(currentChartTypes[index]); }}
                  className={`w-2 h-2 rounded-full transition-all ${index === currentChartIndex ? 'scale-125' : 'bg-gray-300 hover:bg-gray-400'}`}
                  style={{ background: index === currentChartIndex ? 'var(--theme-btn-bg)' : '' }} />
              ))}
              <span className="ml-2 text-sm font-bold text-gray-600">{currentChartIndex + 1}/{allCharts.length}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
