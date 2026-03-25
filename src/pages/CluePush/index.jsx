import { useState, useEffect, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import Sidebar from '@/components/common/Sidebar';
import SourceTypeBadge from '@/components/common/SourceTypeBadge';
import { cluePushMenu } from '@/data/modules';
import {
  ClueKPICards, ClueTrendChart, ClueTypePie, RegionHeatBar,
  StatusBadge, SeverityDot, EvidenceChart, ProcessTimeline,
  EnforcementTrendChart, TypeHitRateChart, EnforcementKPI,
} from '@/components/charts/ClueCharts';
import {
  fetchClueOverview, fetchClueList, fetchClueDetail,
  fetchClueRules, fetchEnforcementStats,
} from '@/api/client';
import {
  mockClueOverview, mockClueList, mockClueDetail,
  mockClueRules, mockEnforcementStats,
} from '@/data/mockCluePush';
import { getScale, scaleValue } from '@/utils/subModuleData';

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

// ============ 子页面：线索总览 ============
function OverviewPage({ sub }) {
  const sc = getScale(sub);
  const { data } = useApiData(fetchClueOverview, () => {
    const d = mockClueOverview();
    d.kpi.today_new = Math.round(d.kpi.today_new * sc);
    d.kpi.pending = Math.round(d.kpi.pending * sc);
    d.kpi.week_done = Math.round(d.kpi.week_done * sc);
    d.kpi.nox_saved = scaleValue(d.kpi.nox_saved, sc);
    d.trend.new = d.trend.new.map(v => Math.round(v * sc));
    d.trend.done = d.trend.done.map(v => Math.round(v * sc));
    d.region_heat = d.region_heat.map(r => ({ ...r, count: Math.round(r.count * sc), high_count: Math.round(r.high_count * sc) }));
    return d;
  }, [sub]);
  if (!data) return <LoadingPlaceholder />;
  return (
    <div className="space-y-4 h-full overflow-y-auto pb-4">
      <ClueKPICards kpi={data.kpi} />
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-lg shadow-sm p-3 h-80">
          <ClueTrendChart title="近30天线索趋势" data={data.trend} />
        </div>
        <div className="bg-white rounded-lg shadow-sm p-3 h-80">
          <ClueTypePie title="线索类型分布" data={data.type_distribution} />
        </div>
      </div>
      <div className="bg-white rounded-lg shadow-sm p-3" style={{ height: '320px' }}>
        <RegionHeatBar title="区域线索分布" data={data.region_heat} />
      </div>
    </div>
  );
}

// ============ 子页面：线索列表 ============
function ClueListPage({ onViewDetail }) {
  const [filters, setFilters] = useState({ clueType: null, severity: null, status: null, region: null });
  const [plateSearch, setPlateSearch] = useState('');
  const [page, setPage] = useState(1);
  const { data } = useApiData(
    () => fetchClueList({ ...filters, page }),
    mockClueList,
    [filters.clueType, filters.severity, filters.status, filters.region, page]
  );

  if (!data) return <LoadingPlaceholder />;

  const filteredData = plateSearch
    ? data.data?.filter(c => c.plate_no.includes(plateSearch.toUpperCase()))
    : data.data;
  const totalPages = Math.ceil((plateSearch ? filteredData?.length : data.total) || 0 / (data.page_size || 20));

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* 筛选栏 */}
      <div className="bg-white rounded-lg shadow-sm p-3 mb-3 flex items-center gap-3 flex-wrap flex-shrink-0">
        <input type="text" placeholder="搜索车牌号..." className="text-xs border rounded px-2 py-1.5 w-36"
          value={plateSearch} onChange={e => { setPlateSearch(e.target.value); setPage(1); }} />
        <select className="text-xs border rounded px-2 py-1.5 bg-white" value={filters.clueType || ''}
          onChange={e => { setFilters(f => ({ ...f, clueType: e.target.value || null })); setPage(1); }}>
          <option value="">全部类型</option>
          {data.filters?.types?.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <select className="text-xs border rounded px-2 py-1.5 bg-white" value={filters.severity || ''}
          onChange={e => { setFilters(f => ({ ...f, severity: e.target.value || null })); setPage(1); }}>
          <option value="">全部等级</option>
          {data.filters?.severities?.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select className="text-xs border rounded px-2 py-1.5 bg-white" value={filters.status || ''}
          onChange={e => { setFilters(f => ({ ...f, status: e.target.value || null })); setPage(1); }}>
          <option value="">全部状态</option>
          {data.filters?.statuses?.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select className="text-xs border rounded px-2 py-1.5 bg-white" value={filters.region || ''}
          onChange={e => { setFilters(f => ({ ...f, region: e.target.value || null })); setPage(1); }}>
          <option value="">全部区域</option>
          {data.filters?.regions?.map(r => <option key={r} value={r}>{r}</option>)}
        </select>
        <div className="ml-auto text-xs text-gray-400">共 {plateSearch ? filteredData?.length : data.total} 条线索</div>
      </div>

      {/* 表格 */}
      <div className="flex-1 bg-white rounded-lg shadow-sm overflow-auto">
        <table className="w-full text-xs">
          <thead className="bg-gray-50 sticky top-0 z-10">
            <tr>
              <th className="px-3 py-2.5 text-left font-medium text-gray-600 whitespace-nowrap">线索编号</th>
              <th className="px-3 py-2.5 text-left font-medium text-gray-600 whitespace-nowrap">车牌号</th>
              <th className="px-3 py-2.5 text-left font-medium text-gray-600 whitespace-nowrap">异常类型</th>
              <th className="px-3 py-2.5 text-left font-medium text-gray-600 whitespace-nowrap">等级</th>
              <th className="px-3 py-2.5 text-left font-medium text-gray-600 whitespace-nowrap">所属企业</th>
              <th className="px-3 py-2.5 text-left font-medium text-gray-600 whitespace-nowrap">区域</th>
              <th className="px-3 py-2.5 text-left font-medium text-gray-600 whitespace-nowrap">生成时间</th>
              <th className="px-3 py-2.5 text-left font-medium text-gray-600 whitespace-nowrap">状态</th>
              <th className="px-3 py-2.5 text-left font-medium text-gray-600 whitespace-nowrap">处理人</th>
              <th className="px-3 py-2.5 text-center font-medium text-gray-600 whitespace-nowrap">操作</th>
            </tr>
          </thead>
          <tbody>
            {filteredData?.map((clue, i) => (
              <tr key={clue.id} className="border-t hover:bg-blue-50 cursor-pointer transition-colors" onClick={() => onViewDetail(clue.id)}>
                <td className="px-3 py-2 text-blue-600 font-mono">{clue.id}</td>
                <td className="px-3 py-2 font-medium">{clue.plate_no}</td>
                <td className="px-3 py-2">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full" style={{ background: clue.clue_type_color }} />
                    {clue.clue_type}
                  </span>
                </td>
                <td className="px-3 py-2"><SeverityDot severity={clue.severity} color={clue.severity_color} /></td>
                <td className="px-3 py-2 text-gray-600">{clue.enterprise}</td>
                <td className="px-3 py-2 text-gray-500">{clue.region}</td>
                <td className="px-3 py-2 text-gray-400">{clue.created_at}</td>
                <td className="px-3 py-2"><StatusBadge text={clue.status} color={clue.status_color} /></td>
                <td className="px-3 py-2 text-gray-500">{clue.assignee || '-'}</td>
                <td className="px-3 py-2 text-center">
                  <button className="text-blue-500 hover:text-blue-700 text-xs" onClick={(e) => { e.stopPropagation(); onViewDetail(clue.id); }}>查看</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 分页 */}
      <div className="flex items-center justify-between mt-3 flex-shrink-0">
        <div className="text-xs text-gray-400">第 {page}/{totalPages} 页</div>
        <div className="flex gap-1">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1}
            className="px-3 py-1 text-xs border rounded disabled:opacity-40 hover:bg-gray-50">上一页</button>
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages}
            className="px-3 py-1 text-xs border rounded disabled:opacity-40 hover:bg-gray-50">下一页</button>
        </div>
      </div>
    </div>
  );
}

// ============ 子页面：线索详情 ============
function ClueDetailPage({ clueId, onBack }) {
  const { data } = useApiData(
    () => fetchClueDetail(clueId),
    () => mockClueDetail(clueId),
    [clueId]
  );

  if (!data) return <LoadingPlaceholder />;

  const evidence = data.evidence;

  return (
    <div className="h-full overflow-y-auto pb-4 space-y-4">
      {/* 返回 + 标题 */}
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          返回列表
        </button>
        <span className="text-lg font-bold" style={{ fontFamily: 'Noto Serif SC' }}>线索详情：{data.clue_id}</span>
        <StatusBadge text={data.status} color={data.status_color} />
        <SeverityDot severity={data.severity} color={data.severity_color} />
        <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded" style={{ background: data.clue_type_color + '20', color: data.clue_type_color }}>{data.clue_type}</span>
      </div>

      {/* 车辆信息卡 */}
      <div className="bg-white rounded-lg shadow-sm p-4">
        <h4 className="text-sm font-bold text-gray-700 mb-3 border-b pb-2">车辆信息</h4>
        <div className="grid grid-cols-5 gap-3 text-xs">
          {Object.entries({
            '车牌号': data.vehicle?.plate_no, 'VIN码': data.vehicle?.vin,
            '品牌': data.vehicle?.brand, '发动机': data.vehicle?.engine_brand,
            '排放标准': data.vehicle?.emission_standard, '能源类型': data.vehicle?.fuel_type,
            '车辆类型': data.vehicle?.vehicle_type, '所属企业': data.vehicle?.enterprise,
            '登记区域': data.vehicle?.region, '注册日期': data.vehicle?.register_date,
          }).map(([k, v]) => (
            <div key={k}>
              <div className="text-gray-400 mb-0.5">{k}</div>
              <div className="font-medium text-gray-700">{v}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 异常证据 */}
      <div className="bg-white rounded-lg shadow-sm p-4">
        <h4 className="text-sm font-bold text-gray-700 mb-3 border-b pb-2">异常证据</h4>
        <div className="grid grid-cols-2 gap-4">
          {evidence?.nox_factor_series && (
            <div className="h-64">
              <EvidenceChart title="NOx排放因子时序" series={evidence.nox_factor_series} threshold={evidence.nox_factor_series.threshold} />
            </div>
          )}
          {evidence?.urea_series && (
            <div className="h-64">
              <EvidenceChart title="尿素消耗时序" series={evidence.urea_series} threshold={evidence.urea_series.threshold} />
            </div>
          )}
          {evidence?.pressure_series && (
            <div className="h-64">
              <EvidenceChart title="DPF压差时序" series={evidence.pressure_series} threshold={evidence.pressure_series.threshold} />
            </div>
          )}
          {evidence?.conversion_series && (
            <div className="h-64">
              <EvidenceChart title="NOx转化率时序" series={evidence.conversion_series} threshold={evidence.conversion_series.threshold} />
            </div>
          )}
          {evidence?.upload_rate_series && (
            <div className="h-64">
              <EvidenceChart title="数据上传率时序" series={evidence.upload_rate_series} threshold={evidence.upload_rate_series.threshold} />
            </div>
          )}
          {evidence?.score_series && (
            <div className="h-64">
              <EvidenceChart title="综合评分时序" series={evidence.score_series} threshold={evidence.score_series.threshold} />
            </div>
          )}
        </div>
        {/* 对比指标 */}
        {(evidence?.peer_avg_nox || evidence?.peer_avg_urea) && (
          <div className="mt-3 pt-3 border-t flex gap-6 text-xs">
            {evidence.peer_avg_nox && (
              <div>同类车辆平均NOx排放因子: <span className="font-bold text-green-600">{evidence.peer_avg_nox} g/kWh</span></div>
            )}
            {evidence.peer_avg_urea && (
              <div>同类车辆平均尿素消耗: <span className="font-bold text-green-600">{evidence.peer_avg_urea} L/100km</span></div>
            )}
            {evidence?.missing_params && (
              <div>缺失数据流: <span className="font-bold text-red-500">{evidence.missing_params.join('、')}</span></div>
            )}
          </div>
        )}
      </div>

      {/* 处置时间轴 */}
      <div className="bg-white rounded-lg shadow-sm p-4">
        <h4 className="text-sm font-bold text-gray-700 mb-3 border-b pb-2">处置记录</h4>
        <ProcessTimeline timeline={data.timeline} />
      </div>
    </div>
  );
}

// ============ 子页面：预警规则 ============
function RulesPage() {
  const { data } = useApiData(fetchClueRules, mockClueRules, []);
  if (!data) return <LoadingPlaceholder />;

  const severityColors = { '高': '#D62828', '中': '#F77F00', '低': '#FCBF49' };

  return (
    <div className="h-full overflow-y-auto pb-4 space-y-3">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-base font-bold" style={{ fontFamily: 'Noto Serif SC' }}>预警规则管理</h3>
        <span className="text-xs text-gray-400">共 {data.total} 条规则</span>
      </div>
      {data.rules?.map(rule => (
        <div key={rule.id} className="bg-white rounded-lg shadow-sm p-4 border-l-4 transition-shadow hover:shadow-md"
          style={{ borderLeftColor: severityColors[rule.severity] || '#999' }}>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold text-gray-800">{rule.name}</span>
              <StatusBadge text={`${rule.severity}级`} color={severityColors[rule.severity] || '#999'} />
              <span className={`text-xs px-2 py-0.5 rounded-full ${rule.enabled ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                {rule.enabled ? '已启用' : '已停用'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400">近期触发: <span className="font-bold text-gray-600">{rule.recent_triggers}</span> 次</span>
              <button className="w-10 h-5 rounded-full transition-colors relative"
                style={{ background: rule.enabled ? '#10B981' : '#D1D5DB' }}>
                <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${rule.enabled ? 'translate-x-5' : 'translate-x-0.5'}`} />
              </button>
            </div>
          </div>
          <div className="text-xs text-gray-500 mb-2">
            <span className="text-gray-400 mr-2">触发条件:</span>{rule.trigger}
          </div>
          <div className="text-xs text-gray-400">
            <span className="mr-4">适用范围: <span className="text-gray-600">{rule.scope}</span></span>
          </div>
        </div>
      ))}
    </div>
  );
}

// ============ 子页面：执法效果统计 ============
function EnforcementPage({ sub }) {
  const sc = getScale(sub);
  const { data } = useApiData(fetchEnforcementStats, () => {
    const d = mockEnforcementStats();
    d.kpi.total_clues = Math.round(d.kpi.total_clues * sc);
    d.kpi.total_confirmed = Math.round(d.kpi.total_confirmed * sc);
    d.kpi.nox_saved = scaleValue(d.kpi.nox_saved, sc);
    d.kpi.co2_saved = Math.round(d.kpi.co2_saved * sc);
    d.kpi.total_fine = scaleValue(d.kpi.total_fine, sc);
    d.monthly.clues = d.monthly.clues.map(v => Math.round(v * sc));
    d.monthly.confirmed = d.monthly.confirmed.map(v => Math.round(v * sc));
    d.monthly.fines = d.monthly.fines.map(v => Math.round(v * sc));
    d.enforcer_perf = d.enforcer_perf.map(p => ({ ...p, handled: Math.round(p.handled * sc), confirmed: Math.round(p.confirmed * sc) }));
    return d;
  }, [sub]);
  if (!data) return <LoadingPlaceholder />;
  return (
    <div className="space-y-4 h-full overflow-y-auto pb-4">
      <EnforcementKPI kpi={data.kpi} />
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-lg shadow-sm p-3 h-80">
          <EnforcementTrendChart title="月度执法效果趋势" data={data.monthly} />
        </div>
        <div className="bg-white rounded-lg shadow-sm p-3 h-80">
          <TypeHitRateChart title="线索类型查实率对比" data={data.type_hit_rates} />
        </div>
      </div>

      {/* 执法人员绩效 */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <h4 className="text-sm font-bold text-gray-700 p-3 border-b" style={{ fontFamily: 'Noto Serif SC' }}>执法人员绩效排名</h4>
        <table className="w-full text-xs">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-3 py-2.5 text-left font-medium text-gray-600">排名</th>
              <th className="px-3 py-2.5 text-left font-medium text-gray-600">姓名</th>
              <th className="px-3 py-2.5 text-right font-medium text-gray-600">处理线索</th>
              <th className="px-3 py-2.5 text-right font-medium text-gray-600">查实违规</th>
              <th className="px-3 py-2.5 text-right font-medium text-gray-600">查实率</th>
              <th className="px-3 py-2.5 text-right font-medium text-gray-600">平均处理时长</th>
            </tr>
          </thead>
          <tbody>
            {data.enforcer_perf?.map((p, i) => (
              <tr key={p.name} className="border-t hover:bg-gray-50">
                <td className="px-3 py-2">
                  <span className={`w-5 h-5 rounded-full inline-flex items-center justify-center text-white text-xs font-bold ${i < 3 ? 'bg-yellow-500' : 'bg-gray-300'}`}>
                    {i + 1}
                  </span>
                </td>
                <td className="px-3 py-2 font-medium">{p.name}</td>
                <td className="px-3 py-2 text-right">{p.handled}</td>
                <td className="px-3 py-2 text-right">{p.confirmed}</td>
                <td className="px-3 py-2 text-right">
                  <span className={p.hit_rate >= 70 ? 'text-green-600 font-bold' : p.hit_rate >= 50 ? 'text-yellow-600' : 'text-red-500'}>
                    {p.hit_rate}%
                  </span>
                </td>
                <td className="px-3 py-2 text-right text-gray-500">{p.avg_process_hours}h</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ============ 主页面 ============
export default function CluePushPage() {
  const { activeSubModule } = useOutletContext() || {};
  const [activeMenu, setActiveMenu] = useState('clue-overview');
  const [detailClueId, setDetailClueId] = useState(null);
  const [openTabs, setOpenTabs] = useState([
    { id: 'clue-overview', name: '线索总览', menuId: 'clue-overview', active: true },
  ]);

  const handleMenuSelect = (parentId) => {
    setActiveMenu(parentId);
    setDetailClueId(null);
    const menuItem = cluePushMenu.find(m => m.id === parentId);
    if (!openTabs.find(t => t.id === parentId)) {
      setOpenTabs(prev => [...prev.map(t => ({ ...t, active: false })), { id: parentId, name: menuItem?.name || '', menuId: parentId, active: true }]);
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
    setDetailClueId(null);
  };

  const handleViewDetail = (clueId) => {
    setDetailClueId(clueId);
  };

  const sub = activeSubModule || 'motor-vehicle';
  const renderContent = () => {
    if (detailClueId && activeMenu === 'clue-list') {
      return <ClueDetailPage clueId={detailClueId} onBack={() => setDetailClueId(null)} />;
    }
    switch (activeMenu) {
      case 'clue-overview': return <OverviewPage sub={sub} />;
      case 'clue-list': return <ClueListPage onViewDetail={handleViewDetail} />;
      case 'clue-rules': return <RulesPage />;
      case 'enforcement-stats': return <EnforcementPage sub={sub} />;
      default: return <OverviewPage sub={sub} />;
    }
  };

  return (
    <div className="flex h-full bg-gray-100 overflow-hidden">
      <Sidebar menuItems={cluePushMenu} getIcon={() => null} activeMenu={activeMenu} onMenuSelect={handleMenuSelect} />

      <div className="flex-1 flex flex-col overflow-hidden" style={{ fontFamily: 'Noto Serif SC, SimSun, serif' }}>
        {/* 标签页栏 */}
        <div className="px-4 py-1 flex items-end gap-1 flex-shrink-0 overflow-x-auto" style={{ background: 'var(--theme-nav2-bg)', borderBottom: '1px solid #e5e7eb' }}>
          {openTabs.map(tab => (
            <div key={tab.id} className={`browser-tab ${tab.active ? 'active' : ''}`} onClick={() => switchTab(tab.id)}>
              <span className="truncate max-w-[180px]">{tab.name}</span>
              <span className="browser-tab-close" onClick={(e) => closeTab(tab.id, e)}>
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </span>
            </div>
          ))}
        </div>

        {/* 当前源类型指示 */}
        <div className="bg-white border-b px-4 py-2 flex-shrink-0 flex items-center gap-2">
          <span className="text-xs text-gray-500">当前数据源：</span>
          <SourceTypeBadge activeSubModule={activeSubModule} />
        </div>

        {/* 内容区 */}
        <div className="flex-1 p-4 bg-gray-50 overflow-auto">
          <div className="h-full animate-fadeIn">{renderContent()}</div>
        </div>
      </div>
    </div>
  );
}
