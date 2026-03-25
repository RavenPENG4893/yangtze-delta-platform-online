import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import Sidebar from '@/components/common/Sidebar';
import { smartOfficeMenu } from '@/data/modules';
import { fetchWorkbench, fetchTaskList, fetchDataManagement, fetchNotifications, fetchSystemLogs } from '@/api/client';
import { mockWorkbench, mockTaskList, mockDataManagement, mockNotifications, mockSystemLogs } from '@/data/mockSmartOffice';
import { getScale } from '@/utils/subModuleData';

function useApiData(apiFn, mockFn, deps) {
  const [data, setData] = useState(null);
  useEffect(() => { let c=false;
    apiFn().then(r=>{if(!c) setData(r||mockFn());}).catch(()=>{if(!c) setData(mockFn());});
    return ()=>{c=true;};
  }, deps); return { data };
}
function Loading() { return <div className="flex items-center justify-center h-full"><div className="w-8 h-8 border-3 border-t-transparent rounded-full animate-spin" style={{borderColor:'var(--theme-primary)',borderTopColor:'transparent'}}/></div>; }

// ============ 工作台 ============
function WorkbenchPage({ sub }) {
  const sc = getScale(sub);
  const { data } = useApiData(fetchWorkbench, () => {
    const d = mockWorkbench();
    d.pending.clues = Math.round(d.pending.clues * sc);
    d.pending.tasks = Math.round(d.pending.tasks * sc);
    return d;
  }, [sub]);
  if (!data) return <Loading />;
  const cards = [
    { label: '待处理线索', value: data.pending.clues, color: '#D62828', bg: '#FEF2F2' },
    { label: '待审批', value: data.pending.approvals, color: '#F59E0B', bg: '#FFFBEB' },
    { label: '待完成任务', value: data.pending.tasks, color: '#3B82F6', bg: '#EFF6FF' },
    { label: '即将到期里程碑', value: data.pending.milestones, color: '#8B5CF6', bg: '#F5F3FF' },
  ];
  return (
    <div className="space-y-4 h-full overflow-y-auto pb-4">
      <div className="bg-white rounded-lg shadow-sm p-4">
        <h3 className="text-base font-bold mb-1" style={{fontFamily:'Noto Serif SC'}}>{(() => { const h = new Date().getHours(); return h < 12 ? '早上好' : h < 18 ? '下午好' : '晚上好'; })()}，{data.user}</h3>
        <p className="text-xs text-gray-400">今天有 {data.pending.clues + data.pending.tasks} 项待办事项需要处理</p>
      </div>
      <div className="grid grid-cols-4 gap-3">
        {cards.map((c,i) => (
          <div key={i} className="rounded-lg shadow-sm p-4 border" style={{background:c.bg, borderColor:c.color+'30'}}>
            <div className="text-xs text-gray-500 mb-1">{c.label}</div>
            <div className="text-2xl font-bold" style={{color:c.color}}>{c.value}</div>
          </div>
        ))}
      </div>
      <div className="bg-white rounded-lg shadow-sm p-4">
        <h4 className="text-sm font-bold mb-3 border-b pb-2" style={{fontFamily:'Noto Serif SC'}}>最近活动</h4>
        <div className="space-y-3">
          {data.activities?.map((a,i) => (
            <div key={i} className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-xs font-bold text-blue-600 flex-shrink-0">{a.user[0]}</div>
              <div><div className="text-sm"><span className="font-medium">{a.user}</span> <span className="text-gray-500">{a.action}</span></div>
                <div className="text-xs text-gray-400">{a.time}</div></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============ 任务管理 ============
function TaskManagementPage() {
  const [statusFilter, setStatusFilter] = useState(null);
  const [viewMode, setViewMode] = useState('kanban');
  const { data } = useApiData(() => fetchTaskList(statusFilter), () => mockTaskList(), [statusFilter]);
  if (!data) return <Loading />;
  const statuses = ['待分配','进行中','待审核','已完成'];
  const statusColors = {'待分配':'#6B7280','进行中':'#3B82F6','待审核':'#F59E0B','已完成':'#10B981'};
  const prioColors = {'紧急':'#D62828','高':'#F77F00','中':'#3B82F6','低':'#9CA3AF'};
  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="bg-white rounded-lg shadow-sm p-3 mb-3 flex items-center gap-3 flex-shrink-0">
        {viewMode === 'table' && <>
          <button className={`px-3 py-1 rounded text-xs font-medium ${!statusFilter?'text-white':'bg-gray-100 text-gray-600'}`} style={{background:!statusFilter?'var(--theme-btn-bg)':''}} onClick={()=>setStatusFilter(null)}>全部 ({data.total})</button>
          {statuses.map(s => (
            <button key={s} className={`px-3 py-1 rounded text-xs font-medium ${statusFilter===s?'text-white':'bg-gray-100 text-gray-600'}`}
              style={{background:statusFilter===s?statusColors[s]:''}} onClick={()=>setStatusFilter(s)}>{s} ({data.by_status?.[s]||0})</button>
          ))}
        </>}
        {viewMode === 'kanban' && <span className="text-xs text-gray-500">共 {data.total} 个任务</span>}
        <div className="ml-auto flex items-center gap-1">
          <button className={`px-2 py-1 rounded text-xs ${viewMode==='kanban'?'text-white':'bg-gray-100 text-gray-600'}`} style={{background:viewMode==='kanban'?'var(--theme-btn-bg)':''}} onClick={()=>setViewMode('kanban')}>看板</button>
          <button className={`px-2 py-1 rounded text-xs ${viewMode==='table'?'text-white':'bg-gray-100 text-gray-600'}`} style={{background:viewMode==='table'?'var(--theme-btn-bg)':''}} onClick={()=>setViewMode('table')}>列表</button>
        </div>
      </div>

      {viewMode === 'kanban' ? (
        <div className="flex-1 flex gap-3 overflow-x-auto pb-2">
          {statuses.map(status => {
            const tasks = data.tasks?.filter(t => t.status === status) || [];
            return (
              <div key={status} className="flex-1 min-w-[220px] flex flex-col">
                <div className="flex items-center gap-2 mb-2 px-2">
                  <span className="w-2 h-2 rounded-full" style={{background:statusColors[status]}}/>
                  <span className="text-xs font-bold">{status}</span>
                  <span className="text-xs text-gray-400 ml-auto">{tasks.length}</span>
                </div>
                <div className="flex-1 space-y-2 overflow-y-auto bg-gray-50 rounded-lg p-2">
                  {tasks.map(t => (
                    <div key={t.id} className={`bg-white rounded-lg shadow-sm p-3 border-l-3 ${t.overdue?'border-l-red-500':'border-l-transparent'}`} style={{borderLeftColor:t.overdue?'#D62828':statusColors[status]}}>
                      <div className="text-xs font-medium mb-1 line-clamp-2">{t.title}</div>
                      <div className="flex items-center gap-2 text-[10px] text-gray-400">
                        <span className="px-1.5 py-0.5 rounded-full text-white" style={{background:prioColors[t.priority]}}>{t.priority}</span>
                        <span>{t.assignee}</span>
                      </div>
                      <div className="flex items-center justify-between mt-2 text-[10px] text-gray-400">
                        <span>{t.module}</span>
                        <span className={t.overdue?'text-red-500 font-bold':''}>{t.due_date}{t.overdue?' ⚠':''}</span>
                      </div>
                    </div>
                  ))}
                  {tasks.length === 0 && <div className="text-xs text-gray-300 text-center py-4">暂无任务</div>}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex-1 bg-white rounded-lg shadow-sm overflow-auto">
          <table className="w-full text-xs">
            <thead className="bg-gray-50 sticky top-0"><tr>
              <th className="px-3 py-2.5 text-left font-medium text-gray-600">任务</th>
              <th className="px-3 py-2.5 text-left font-medium text-gray-600">负责人</th>
              <th className="px-3 py-2.5 text-left font-medium text-gray-600">优先级</th>
              <th className="px-3 py-2.5 text-left font-medium text-gray-600">状态</th>
              <th className="px-3 py-2.5 text-left font-medium text-gray-600">关联模块</th>
              <th className="px-3 py-2.5 text-left font-medium text-gray-600">截止日期</th>
            </tr></thead>
            <tbody>{data.tasks?.map(t => (
              <tr key={t.id} className={`border-t hover:bg-gray-50 ${t.overdue?'bg-red-50':''}`}>
                <td className="px-3 py-2"><span className="font-medium">{t.title}</span>{t.comments>0&&<span className="ml-2 text-gray-400">({t.comments}条评论)</span>}</td>
                <td className="px-3 py-2">{t.assignee}</td>
                <td className="px-3 py-2"><span className="px-2 py-0.5 rounded-full text-white text-[10px]" style={{background:prioColors[t.priority]}}>{t.priority}</span></td>
                <td className="px-3 py-2"><span className="px-2 py-0.5 rounded-full text-white text-[10px]" style={{background:statusColors[t.status]}}>{t.status}</span></td>
                <td className="px-3 py-2 text-gray-500">{t.module}</td>
                <td className="px-3 py-2"><span className={t.overdue?'text-red-500 font-bold':'text-gray-500'}>{t.due_date}{t.overdue&&' (已逾期)'}</span></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ============ 数据管理 ============
function DataManagementPage({ sub }) {
  const sc = getScale(sub);
  const { data } = useApiData(fetchDataManagement, () => {
    const d = mockDataManagement();
    d.overview = d.overview.map(o => ({ ...o, count: Math.round(o.count * sc) }));
    d.import_logs = d.import_logs.map(l => ({ ...l, count: Math.round(l.count * sc) }));
    d.quality_issues = d.quality_issues.map(q => ({ ...q, count: Math.max(1, Math.round(q.count * sc)) }));
    return d;
  }, [sub]);
  if (!data) return <Loading />;
  return (
    <div className="space-y-4 h-full overflow-y-auto pb-4">
      <div className="grid grid-cols-4 gap-3">
        {data.overview?.map((d,i) => (
          <div key={i} className="bg-white rounded-lg shadow-sm p-4">
            <div className="text-xs text-gray-500 mb-1">{d.name}</div>
            <div className="text-xl font-bold text-gray-800">{d.count?.toLocaleString()} <span className="text-xs text-gray-400">条</span></div>
            <div className="text-[10px] text-gray-400 mt-1">更新: {d.updated}</div>
          </div>
        ))}
        <div className="bg-white rounded-lg shadow-sm p-4">
          <div className="text-xs text-gray-500 mb-1">数据完整率</div>
          <div className="text-xl font-bold text-green-600">{data.completeness}%</div>
          <div className="mt-1 h-1.5 bg-gray-100 rounded-full"><div className="h-full bg-green-500 rounded-full" style={{width:`${data.completeness}%`}}/></div>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow-sm p-4">
        <h4 className="text-sm font-bold mb-3 border-b pb-2" style={{fontFamily:'Noto Serif SC'}}>数据导入日志</h4>
        <table className="w-full text-xs"><thead className="bg-gray-50"><tr><th className="px-3 py-2 text-left">时间</th><th className="px-3 py-2 text-left">操作人</th><th className="px-3 py-2 text-left">数据表</th><th className="px-3 py-2 text-right">数据量</th><th className="px-3 py-2 text-left">状态</th></tr></thead>
          <tbody>{data.import_logs?.map((l,i) => (
            <tr key={i} className="border-t"><td className="px-3 py-2 text-gray-400">{l.time}</td><td className="px-3 py-2">{l.operator}</td><td className="px-3 py-2">{l.table}</td>
              <td className="px-3 py-2 text-right">{l.count?.toLocaleString()}</td>
              <td className="px-3 py-2"><span className={`px-2 py-0.5 rounded-full text-[10px] text-white ${l.status==='成功'?'bg-green-500':'bg-orange-500'}`}>{l.status}</span></td></tr>
          ))}</tbody></table>
      </div>
      <div className="bg-white rounded-lg shadow-sm p-4">
        <h4 className="text-sm font-bold mb-3 border-b pb-2" style={{fontFamily:'Noto Serif SC'}}>数据质量问题</h4>
        <div className="grid grid-cols-2 gap-3">
          {data.quality_issues?.map((q,i) => (
            <div key={i} className="border rounded-lg p-3 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center"><span className="text-red-500 font-bold text-sm">{q.count}</span></div>
              <div><div className="text-sm font-medium">{q.issue}</div><div className="text-xs text-gray-400">{q.table}</div></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============ 通知中心 ============
function NotificationPage() {
  const { data } = useApiData(fetchNotifications, mockNotifications, []);
  const [tab, setTab] = useState('all');
  if (!data) return <Loading />;
  const cats = [{id:'all',name:`全部(${data.notifications?.length})`},{id:'system',name:'系统通知'},{id:'clue',name:'线索通知'},{id:'task',name:'任务通知'},{id:'approval',name:'审批通知'}];
  const filtered = tab === 'all' ? data.notifications : data.notifications?.filter(n => n.category === tab);
  const catColors = {'system':'#3B82F6','clue':'#D62828','task':'#F59E0B','approval':'#8B5CF6'};
  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="flex items-center gap-2 mb-3 flex-shrink-0">
        {cats.map(c => (
          <button key={c.id} className={`px-3 py-1 rounded text-xs font-medium ${tab===c.id?'text-white':'bg-white text-gray-600 shadow-sm'}`}
            style={{background:tab===c.id?'var(--theme-btn-bg)':''}} onClick={()=>setTab(c.id)}>{c.name}</button>
        ))}
        <span className="ml-auto text-xs text-gray-400">{data.unread_count} 条未读</span>
      </div>
      <div className="flex-1 overflow-auto space-y-2">
        {filtered?.map(n => (
          <div key={n.id} className={`bg-white rounded-lg shadow-sm p-3 flex items-start gap-3 border-l-3 ${n.read?'opacity-60':''}`} style={{borderLeftColor:catColors[n.category]||'#ccc',borderLeftWidth:3}}>
            {!n.read && <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 flex-shrink-0"/>}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-[10px] px-1.5 py-0.5 rounded text-white" style={{background:catColors[n.category]}}>{n.category_name}</span>
                {n.pinned && <span className="text-[10px] text-orange-500 font-bold">置顶</span>}
              </div>
              <div className="text-sm text-gray-700">{n.message}</div>
              <div className="text-xs text-gray-400 mt-1">{n.time}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============ 系统日志 ============
function SystemLogPage() {
  const [page, setPage] = useState(1);
  const { data } = useApiData(() => fetchSystemLogs(page), mockSystemLogs, [page]);
  if (!data) return <Loading />;
  const total = Math.ceil((data.total||100)/20);
  return (
    <div className="h-full flex flex-col overflow-hidden">
      <div className="flex-1 bg-white rounded-lg shadow-sm overflow-auto">
        <table className="w-full text-xs">
          <thead className="bg-gray-50 sticky top-0"><tr>
            <th className="px-3 py-2.5 text-left font-medium text-gray-600">时间</th>
            <th className="px-3 py-2.5 text-left font-medium text-gray-600">用户</th>
            <th className="px-3 py-2.5 text-left font-medium text-gray-600">操作</th>
            <th className="px-3 py-2.5 text-left font-medium text-gray-600">IP地址</th>
          </tr></thead>
          <tbody>{data.logs?.map(l => (
            <tr key={l.id} className="border-t hover:bg-gray-50">
              <td className="px-3 py-2 text-gray-400 font-mono">{l.time}</td>
              <td className="px-3 py-2">{l.user}</td><td className="px-3 py-2">{l.action}</td>
              <td className="px-3 py-2 text-gray-400 font-mono">{l.ip}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <div className="flex items-center justify-between mt-3 flex-shrink-0">
        <span className="text-xs text-gray-400">共 {data.total} 条日志</span>
        <div className="flex gap-1">
          <button onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page<=1} className="px-3 py-1 text-xs border rounded disabled:opacity-40">上一页</button>
          <span className="px-3 py-1 text-xs text-gray-500">{page}/{total}</span>
          <button onClick={()=>setPage(p=>Math.min(total,p+1))} disabled={page>=total} className="px-3 py-1 text-xs border rounded disabled:opacity-40">下一页</button>
        </div>
      </div>
    </div>
  );
}

// ============ 主页面 ============
export default function SmartOfficePage() {
  const { activeSubModule } = useOutletContext() || {};
  const [activeMenu, setActiveMenu] = useState('workbench');
  const [openTabs, setOpenTabs] = useState([{ id: 'workbench', name: '工作台', menuId: 'workbench', active: true }]);
  const handleMenuSelect = (pid) => { setActiveMenu(pid); const mi=smartOfficeMenu.find(m=>m.id===pid);
    if(!openTabs.find(t=>t.id===pid)){setOpenTabs(p=>[...p.map(t=>({...t,active:false})),{id:pid,name:mi?.name||'',menuId:pid,active:true}]);}else{setOpenTabs(p=>p.map(t=>({...t,active:t.id===pid})));}};
  const closeTab=(tid,e)=>{e.stopPropagation();setOpenTabs(p=>{const n=p.filter(t=>t.id!==tid);if(n.length>0&&p.find(t=>t.id===tid)?.active){n[n.length-1].active=true;setActiveMenu(n[n.length-1].menuId);}return n;});};
  const switchTab=(tid)=>{setOpenTabs(p=>p.map(t=>({...t,active:t.id===tid})));setActiveMenu(tid);};
  const sub = activeSubModule || 'motor-vehicle';
  const renderContent = () => { switch(activeMenu){case 'workbench':return<WorkbenchPage sub={sub}/>;case 'task-management':return<TaskManagementPage/>;case 'data-management':return<DataManagementPage sub={sub}/>;case 'notification-center':return<NotificationPage/>;case 'system-log':return<SystemLogPage/>;default:return<WorkbenchPage sub={sub}/>;} };
  return (
    <div className="flex h-full bg-gray-100 overflow-hidden">
      <Sidebar menuItems={smartOfficeMenu} getIcon={()=>null} activeMenu={activeMenu} onMenuSelect={handleMenuSelect} />
      <div className="flex-1 flex flex-col overflow-hidden" style={{fontFamily:'Noto Serif SC, SimSun, serif'}}>
        <div className="px-4 py-1 flex items-end gap-1 flex-shrink-0 overflow-x-auto" style={{background:'var(--theme-nav2-bg)',borderBottom:'1px solid #e5e7eb'}}>
          {openTabs.map(tab=>(<div key={tab.id} className={`browser-tab ${tab.active?'active':''}`} onClick={()=>switchTab(tab.id)}><span className="truncate max-w-[180px]">{tab.name}</span>
            <span className="browser-tab-close" onClick={e=>closeTab(tab.id,e)}><svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg></span></div>))}
        </div>
        <div className="flex-1 p-4 bg-gray-50 overflow-auto"><div className="h-full animate-fadeIn">{renderContent()}</div></div>
      </div>
    </div>
  );
}
