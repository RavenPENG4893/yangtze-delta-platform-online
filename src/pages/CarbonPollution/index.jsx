import { useState, useEffect, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import Sidebar from '@/components/common/Sidebar';
import RegionFilter from '@/components/common/RegionFilter';
import SourceTypeBadge from '@/components/common/SourceTypeBadge';
import { carbonPollutionMenu, carbonDimensions } from '@/data/modules';
import YearRangeDropdown from '@/components/common/YearRangeDropdown';
import {
  KPICards, DualAxisTrend, RegionBubbleChart, ContributionBar,
  CarbonLineChart, IntensityHeatmap, FactorComparisonBar,
  PieChart, SynergyScatter, SankeyChart, ScenarioSimulator,
} from '@/components/charts/CarbonCharts';
import { DataTable } from '@/components/charts/SmartSceneCharts';
import {
  fetchCarbonOverview, fetchCarbonAnalysis,
  fetchPollutionAnalysis, fetchSynergyAnalysis,
} from '@/api/client';
import {
  mockCarbonOverview, mockCarbonAnalysis,
  mockPollutionAnalysis, mockSynergyAnalysis,
} from '@/data/mockCarbonPollution';
import { getScale, scaleValue, scaleArray } from '@/utils/subModuleData';

// ============ 通用 API Hook ============

function useApiData(apiFn, mockFn, deps) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    apiFn().then(res => {
      if (cancelled) return;
      setData(res || mockFn());
      setLoading(false);
    }).catch(() => { if (!cancelled) { setData(mockFn()); setLoading(false); } });
    return () => { cancelled = true; };
  }, deps);
  return { data, loading };
}

// ============ 子页面：碳污总览 ============

function OverviewPage({ region, sub, yearRange }) {
  const sc = getScale(sub);
  const { data } = useApiData(
    () => fetchCarbonOverview(region),
    () => {
      const d = mockCarbonOverview();
      d.kpi.co2_total = scaleValue(d.kpi.co2_total, sc);
      d.kpi.nox_total = scaleValue(d.kpi.nox_total, sc);
      d.kpi.pm_total = scaleValue(d.kpi.pm_total, sc);
      d.trend.co2 = scaleArray(d.trend.co2, sc);
      d.trend.nox = scaleArray(d.trend.nox, sc);
      d.trend.pm = scaleArray(d.trend.pm, sc);
      d.region_matrix = d.region_matrix.map(r => ({ ...r, co2_reduction: scaleValue(r.co2_reduction, sc), nox_reduction: scaleValue(r.nox_reduction, sc), vehicle_count: scaleValue(r.vehicle_count, sc) }));
      return d;
    },
    [region, sub, yearRange]
  );

  if (!data) return <LoadingPlaceholder />;

  return (
    <div className="space-y-4 h-full overflow-y-auto pb-4">
      <KPICards kpi={data.kpi} />
      <div className="grid grid-cols-2 gap-4" style={{ minHeight: '320px' }}>
        <div className="bg-white rounded-lg shadow-sm p-3 h-80">
          <DualAxisTrend title="碳排放与污染物排放协同趋势" data={data.trend} />
        </div>
        <div className="bg-white rounded-lg shadow-sm p-3 h-80">
          <RegionBubbleChart title="区域碳污协同减排矩阵" data={data.region_matrix} />
        </div>
      </div>
      <div className="bg-white rounded-lg shadow-sm p-3" style={{ height: '300px' }}>
        <ContributionBar title="各排放标准碳/污贡献分解" data={data.contribution} />
      </div>
    </div>
  );
}

// ============ 子页面：碳排放分析 ============

function CarbonAnalysisPage({ region, sub, yearRange, compareRegion }) {
  const sc = getScale(sub);
  const [dimension, setDimension] = useState('emission_standard');
  const { data } = useApiData(
    () => fetchCarbonAnalysis(dimension, region),
    () => {
      const d = mockCarbonAnalysis();
      d.trend.series = d.trend.series.map(s => ({ ...s, data: scaleArray(s.data, sc) }));
      d.intensity.heatData = d.intensity.heatData.map(([x, y, v]) => [x, y, scaleValue(v, sc)]);
      d.factor_comparison.standards = d.factor_comparison.standards.map(s => ({ ...s, values: scaleArray(s.values, sc) }));
      return d;
    },
    [dimension, region, sub, yearRange]
  );
  const { data: cmpData } = useApiData(
    () => compareRegion ? fetchCarbonAnalysis(dimension, compareRegion) : Promise.resolve(null),
    () => {
      if (!compareRegion) return null;
      const d = mockCarbonAnalysis();
      d.trend.series = d.trend.series.map(s => ({ ...s, data: scaleArray(s.data, sc * 0.85) }));
      return d;
    },
    [dimension, compareRegion, sub, yearRange]
  );

  const mergedTrend = useMemo(() => {
    if (!data || !cmpData || !compareRegion) return data?.trend;
    return {
      ...data.trend,
      series: [
        ...data.trend.series.map(s => ({ ...s, name: `${region} ${s.name}` })),
        ...cmpData.trend.series.map(s => ({ ...s, name: `${compareRegion} ${s.name}`, lineStyle: { type: 'dashed' } })),
      ],
    };
  }, [data, cmpData, compareRegion, region]);

  if (!data) return <LoadingPlaceholder />;

  return (
    <div className="space-y-4 h-full overflow-y-auto pb-4">
      {/* 维度切换 */}
      <div className="flex items-center gap-1 bg-white rounded-lg shadow-sm px-3 py-2">
        <span className="text-xs text-gray-500 mr-2">统计维度：</span>
        {carbonDimensions.map(d => (
          <button key={d.id} onClick={() => setDimension(d.id)}
            className={`px-3 py-1 rounded text-xs font-medium transition-colors ${dimension === d.id ? 'text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            style={{ background: dimension === d.id ? 'var(--theme-btn-bg, #0077B6)' : '' }}
          >{d.name}</button>
        ))}
        {compareRegion && <span className="ml-auto text-xs text-blue-500 font-medium">对比: {region} vs {compareRegion}</span>}
      </div>

      <div className="bg-white rounded-lg shadow-sm p-3 h-80">
        <CarbonLineChart title={compareRegion ? `碳排放趋势对比 (${region} vs ${compareRegion})` : '碳排放趋势'} data={mergedTrend} showAsArea={!compareRegion} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-lg shadow-sm p-3 h-80">
          <IntensityHeatmap title="碳排放强度矩阵 (吨CO₂/车·年)" data={data.intensity} />
        </div>
        <div className="bg-white rounded-lg shadow-sm p-3 h-80">
          <FactorComparisonBar title="品牌碳排放因子对比 (g/km)" data={data.factor_comparison} />
        </div>
      </div>
    </div>
  );
}

// ============ 子页面：污染物排放分析 ============

function PollutionAnalysisPage({ region, sub, yearRange, compareRegion }) {
  const sc = getScale(sub);
  const [dimension, setDimension] = useState('emission_standard');
  const { data } = useApiData(
    () => fetchPollutionAnalysis(dimension, region),
    () => {
      const d = mockPollutionAnalysis();
      d.nox_trend.series = d.nox_trend.series.map(s => ({ ...s, data: scaleArray(s.data, sc) }));
      d.pm_trend.series = d.pm_trend.series.map(s => ({ ...s, data: scaleArray(s.data, sc) }));
      d.exceed_table.data = d.exceed_table.data.map(row => [row[0], Math.round(row[1] * sc), Math.round(row[2] * sc), row[3], row[4], row[5]]);
      return d;
    },
    [dimension, region, sub, yearRange]
  );
  const { data: cmpData } = useApiData(
    () => compareRegion ? fetchPollutionAnalysis(dimension, compareRegion) : Promise.resolve(null),
    () => {
      if (!compareRegion) return null;
      const d = mockPollutionAnalysis();
      d.nox_trend.series = d.nox_trend.series.map(s => ({ ...s, data: scaleArray(s.data, sc * 0.85) }));
      d.pm_trend.series = d.pm_trend.series.map(s => ({ ...s, data: scaleArray(s.data, sc * 0.85) }));
      return d;
    },
    [dimension, compareRegion, sub, yearRange]
  );

  const mergeTrend = (primary, compare, label) => {
    if (!compare || !compareRegion) return primary;
    return { ...primary, series: [
      ...primary.series.map(s => ({ ...s, name: `${region} ${s.name}` })),
      ...compare.series.map(s => ({ ...s, name: `${compareRegion} ${s.name}`, lineStyle: { type: 'dashed' } })),
    ]};
  };

  if (!data) return <LoadingPlaceholder />;

  return (
    <div className="space-y-4 h-full overflow-y-auto pb-4">
      {/* 维度切换 */}
      <div className="flex items-center gap-1 bg-white rounded-lg shadow-sm px-3 py-2">
        <span className="text-xs text-gray-500 mr-2">统计维度：</span>
        {carbonDimensions.map(d => (
          <button key={d.id} onClick={() => setDimension(d.id)}
            className={`px-3 py-1 rounded text-xs font-medium transition-colors ${dimension === d.id ? 'text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            style={{ background: dimension === d.id ? 'var(--theme-btn-bg, #0077B6)' : '' }}
          >{d.name}</button>
        ))}
        {compareRegion && <span className="ml-auto text-xs text-blue-500 font-medium">对比: {region} vs {compareRegion}</span>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-lg shadow-sm p-3 h-80">
          <CarbonLineChart title={compareRegion ? `NOx排放趋势对比` : 'NOx排放趋势'} data={mergeTrend(data.nox_trend, cmpData?.nox_trend)} />
        </div>
        <div className="bg-white rounded-lg shadow-sm p-3 h-80">
          <CarbonLineChart title={compareRegion ? `PM排放趋势对比` : 'PM排放趋势'} data={mergeTrend(data.pm_trend, cmpData?.pm_trend)} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-lg shadow-sm p-3 h-72">
          <PieChart title="NOx排放标准贡献" data={data.nox_pie} />
        </div>
        <div className="bg-white rounded-lg shadow-sm p-3 h-72">
          <PieChart title="PM排放标准贡献" data={data.pm_pie} />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-3" style={{ minHeight: '300px' }}>
        <DataTable
          title="NOx超标排放企业分析"
          columns={data.exceed_table?.columns}
          data={data.exceed_table?.data}
        />
      </div>
    </div>
  );
}

// ============ 子页面：协同分析 ============

function SynergyAnalysisPage({ region, sub, yearRange }) {
  const sc = getScale(sub);
  const { data } = useApiData(
    () => fetchSynergyAnalysis(region),
    () => {
      const d = mockSynergyAnalysis();
      d.scatter = d.scatter.map(p => ({ ...p, co2_factor: scaleValue(p.co2_factor, sc), nox_factor: scaleValue(p.nox_factor, sc), sample_size: Math.round(p.sample_size * sc) }));
      d.scenario_base.base_co2 = scaleValue(d.scenario_base.base_co2, sc);
      d.scenario_base.base_nox = scaleValue(d.scenario_base.base_nox, sc);
      d.scenario_base.base_pm = scaleValue(d.scenario_base.base_pm, sc);
      d.sankey.links = d.sankey.links.map(l => ({ ...l, value: scaleValue(l.value, sc) }));
      return d;
    },
    [region, sub, yearRange]
  );

  if (!data) return <LoadingPlaceholder />;

  return (
    <div className="space-y-4 h-full overflow-y-auto pb-4">
      <div className="bg-white rounded-lg shadow-sm p-3 h-96">
        <SynergyScatter title="碳-污关联散点图（按排放标准×车型）" data={data.scatter} />
      </div>

      <div className="bg-white rounded-lg shadow-sm" style={{ minHeight: '420px' }}>
        <ScenarioSimulator data={data.scenario_base} />
      </div>
      <div className="bg-white rounded-lg shadow-sm p-3" style={{ height: '420px' }}>
        <SankeyChart title="协同减排路径" data={data.sankey} />
      </div>
    </div>
  );
}

// ============ 加载占位 ============

function LoadingPlaceholder() {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="text-center">
        <div className="w-8 h-8 border-3 border-t-transparent rounded-full animate-spin mx-auto mb-3" style={{ borderColor: 'var(--theme-primary, #0077B6)', borderTopColor: 'transparent' }} />
        <p className="text-sm text-gray-500">数据加载中...</p>
      </div>
    </div>
  );
}

// ============ 主页面 ============

export default function CarbonPollutionPage() {
  const { activeSubModule } = useOutletContext() || {};
  const currentLabel = { 'motor-vehicle': '机动车', 'non-road': '非道机械', 'ship': '船舶', 'aircraft': '飞机', 'railway': '铁路机车' }[activeSubModule || 'motor-vehicle'] || '机动车';
  const [activeMenu, setActiveMenu] = useState('carbon-overview');
  const [compareMode, setCompareMode] = useState(false);
  const [compareRegion, setCompareRegion] = useState('江苏');
  const [filters, setFilters] = useState({ region: '长三角', province: '', city: '', district: '', yearRange: '近5年' });
  const [openTabs, setOpenTabs] = useState([
    { id: 'carbon-overview', name: '碳污总览', menuId: 'carbon-overview', active: true },
  ]);

  const getIconComponent = () => null; // 碳污表征菜单无独立图标，用默认

  const handleMenuSelect = (parentId) => {
    setActiveMenu(parentId);
    const menuItem = carbonPollutionMenu.find(m => m.id === parentId);
    const tabName = menuItem?.name || '';
    if (!openTabs.find(t => t.id === parentId)) {
      setOpenTabs(prev => [
        ...prev.map(t => ({ ...t, active: false })),
        { id: parentId, name: tabName, menuId: parentId, active: true },
      ]);
    } else {
      setOpenTabs(prev => prev.map(t => ({ ...t, active: t.id === parentId })));
    }
  };

  const closeTab = (tabId, e) => {
    e.stopPropagation();
    setOpenTabs(prev => {
      const newTabs = prev.filter(t => t.id !== tabId);
      if (newTabs.length > 0 && prev.find(t => t.id === tabId)?.active) {
        newTabs[newTabs.length - 1].active = true;
        setActiveMenu(newTabs[newTabs.length - 1].menuId);
      }
      return newTabs;
    });
  };

  const switchTab = (tabId) => {
    setOpenTabs(prev => prev.map(t => ({ ...t, active: t.id === tabId })));
    setActiveMenu(tabId);
  };

  const renderContent = () => {
    const region = filters.province || filters.region || '长三角';
    const sub = activeSubModule || 'motor-vehicle';
    const yr = filters.yearRange;
    const cmpR = compareMode ? compareRegion : null;
    switch (activeMenu) {
      case 'carbon-overview': return <OverviewPage region={region} sub={sub} yearRange={yr} />;
      case 'carbon-analysis': return <CarbonAnalysisPage region={region} sub={sub} yearRange={yr} compareRegion={cmpR} />;
      case 'pollution-analysis': return <PollutionAnalysisPage region={region} sub={sub} yearRange={yr} compareRegion={cmpR} />;
      case 'synergy-analysis': return <SynergyAnalysisPage region={region} sub={sub} yearRange={yr} />;
      default: return <OverviewPage region={region} sub={sub} yearRange={yr} />;
    }
  };

  return (
    <div className="flex h-full bg-gray-100 overflow-hidden">
      <Sidebar
        menuItems={carbonPollutionMenu}
        getIcon={getIconComponent}
        activeMenu={activeMenu}
        onMenuSelect={handleMenuSelect}
      />

      <div className="flex-1 flex flex-col overflow-hidden" style={{ fontFamily: 'Noto Serif SC, SimSun, serif' }}>
        {/* 标签页栏 */}
        <div className="px-4 py-1 flex items-end gap-1 flex-shrink-0 overflow-x-auto" style={{ background: 'var(--theme-nav2-bg)', borderBottom: '1px solid #e5e7eb' }}>
          {openTabs.map(tab => (
            <div key={tab.id} className={`browser-tab ${tab.active ? 'active' : ''}`} onClick={() => switchTab(tab.id)}>
              <span className="truncate max-w-[180px]">{tab.name}</span>
              <span className="browser-tab-close" onClick={(e) => closeTab(tab.id, e)}>
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </span>
            </div>
          ))}
        </div>

        {/* 筛选器 */}
        <div className="bg-white border-b px-4 py-3 flex-shrink-0">
          <div className="flex items-center gap-2 flex-wrap">
            <RegionFilter filters={filters} onFilterChange={setFilters} />
            <SourceTypeBadge activeSubModule={activeSubModule} />
            <span className="text-xs text-gray-500 ml-2">时间范围：</span>
            <YearRangeDropdown value={filters.yearRange} onChange={(val) => setFilters(f => ({ ...f, yearRange: val }))} />
            <span className="mx-1 text-gray-300">|</span>
            <button className={`px-2 py-1 rounded text-xs font-medium ${compareMode?'text-white':'bg-gray-100 text-gray-600'}`} style={{background:compareMode?'var(--theme-btn-bg)':''}} onClick={()=>setCompareMode(m=>!m)}>对比模式</button>
            {compareMode && <select className="border rounded px-2 py-1 text-xs" value={compareRegion} onChange={e=>setCompareRegion(e.target.value)}>
              {['上海','江苏','浙江','安徽','南京','杭州','苏州','宁波','合肥'].filter(r=>r!==(filters.province||filters.region||'长三角')).map(r=><option key={r}>{r}</option>)}
            </select>}
            <div className="ml-auto flex items-center gap-2">
              <span className="text-[10px] text-gray-400">数据更新：{new Date().toLocaleDateString('zh-CN')} {new Date().getHours().toString().padStart(2,'0')}:00</span>
              <button className="px-4 py-1 text-white rounded text-sm font-medium" style={{ background: 'var(--theme-btn-bg)' }}>查询</button>
            </div>
          </div>
        </div>

        {/* 内容区 */}
        <div className="flex-1 p-4 bg-gray-50 overflow-auto">
          <div className="h-full animate-fadeIn">{renderContent()}</div>
        </div>
      </div>
    </div>
  );
}
