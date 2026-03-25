import { useState, useEffect, useRef, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import Sidebar from '@/components/common/Sidebar';
import RegionFilter from '@/components/common/RegionFilter';
import { environmentMenu } from '@/data/modules';
import YearRangeDropdown from '@/components/common/YearRangeDropdown';
import { CarbonLineChart, PieChart, IntensityHeatmap, ScenarioSimulator } from '@/components/charts/CarbonCharts';
import { DataTable } from '@/components/charts/SmartSceneCharts';
import * as echarts from 'echarts';
import { fetchEnvOverview, fetchSourceContribution, fetchScenarioAssessment, fetchCompliance } from '@/api/client';
import { mockEnvOverview, mockSourceContribution, mockScenarioAssessment, mockCompliance } from '@/data/mockEnvironment';
import { getScale, scaleValue, scaleArray } from '@/utils/subModuleData';

function useApiData(apiFn, mockFn, deps) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { let c=false; setLoading(true);
    apiFn().then(r=>{if(!c){setData(r||mockFn());setLoading(false);}}).catch(()=>{if(!c){setData(mockFn());setLoading(false);}});
    return ()=>{c=true;};
  }, deps); return { data, loading };
}
function Loading() { return <div className="flex items-center justify-center h-full"><div className="w-8 h-8 border-3 border-t-transparent rounded-full animate-spin" style={{borderColor:'var(--theme-primary)',borderTopColor:'transparent'}}/></div>; }
function useChart(ref, optFn, deps) { const i=useRef(null); useEffect(()=>{if(!ref.current)return;if(i.current)i.current.dispose();i.current=echarts.init(ref.current);const o=optFn();if(o)i.current.setOption(o);const r=()=>i.current?.resize();window.addEventListener('resize',r);return()=>{window.removeEventListener('resize',r);i.current?.dispose();};},deps); }

// ============ 总览 ============
function OverviewPage({ region, sub, yearRange }) {
  const sc = getScale(sub);
  const { data } = useApiData(() => fetchEnvOverview(region), () => {
    const d = mockEnvOverview();
    d.kpi.mobile_pm25_ratio = scaleValue(d.kpi.mobile_pm25_ratio, sc);
    d.kpi.mobile_nox_ratio = scaleValue(d.kpi.mobile_nox_ratio, sc);
    d.trend.mobile_emission = scaleArray(d.trend.mobile_emission, sc);
    d.source_pie = d.source_pie.map(p => p.name === '移动源' ? { ...p, value: scaleValue(p.value, sc) } : p);
    d.city_ranking = d.city_ranking.map(c => ({ ...c, mobile_ratio: scaleValue(c.mobile_ratio, sc) }));
    return d;
  }, [region, sub, yearRange]);
  if (!data) return <Loading />;
  const kpis = [
    { label: '区域年均PM2.5', value: data.kpi.pm25, unit: 'μg/m³', color: '#D62828' },
    { label: '区域年均O₃', value: data.kpi.o3, unit: 'μg/m³', color: '#F77F00' },
    { label: '移动源PM2.5贡献率', value: data.kpi.mobile_pm25_ratio, unit: '%', color: '#0077B6' },
    { label: '移动源NOx贡献率', value: data.kpi.mobile_nox_ratio, unit: '%', color: '#06D6A0' },
  ];
  return (
    <div className="space-y-4 h-full overflow-y-auto pb-4">
      <div className="grid grid-cols-4 gap-3">
        {kpis.map((k,i) => (
          <div key={i} className="bg-white rounded-lg shadow-sm p-4 border-l-4" style={{borderLeftColor:k.color}}>
            <div className="text-xs text-gray-500 mb-1">{k.label}</div>
            <span className="text-2xl font-bold" style={{color:k.color}}>{k.value}</span>
            <span className="text-xs text-gray-400 ml-1">{k.unit}</span>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-lg shadow-sm p-3 h-80">
          <DualTrendChart data={data.trend} />
        </div>
        <div className="bg-white rounded-lg shadow-sm p-3 h-80">
          <PieChart title="PM2.5来源构成" data={data.source_pie} />
        </div>
      </div>
      <div className="bg-white rounded-lg shadow-sm p-3" style={{minHeight:'260px'}}>
        <h4 className="text-sm font-bold text-center mb-2" style={{fontFamily:'Noto Serif SC'}}>城市空气质量排名</h4>
        <table className="w-full text-xs"><thead className="bg-gray-50"><tr><th className="px-3 py-2 text-left">城市</th><th className="px-3 py-2 text-right">PM2.5(μg/m³)</th><th className="px-3 py-2 text-right">优良天数比例(%)</th><th className="px-3 py-2 text-right">移动源贡献率(%)</th></tr></thead>
          <tbody>{data.city_ranking?.map((c,i)=>(
            <tr key={i} className="border-t hover:bg-gray-50"><td className="px-3 py-2 font-medium">{c.city}</td>
              <td className="px-3 py-2 text-right"><span className={c.pm25>30?'text-red-500':'text-green-600'}>{c.pm25}</span></td>
              <td className="px-3 py-2 text-right">{c.good_day_pct}</td><td className="px-3 py-2 text-right">{c.mobile_ratio}</td></tr>
          ))}</tbody></table>
      </div>
    </div>
  );
}

function DualTrendChart({ data }) {
  const ref = useRef(null);
  useChart(ref, () => !data ? null : ({
    title:{text:'空气质量与移动源排放趋势',left:'center',top:5,textStyle:{fontSize:14,fontWeight:600,fontFamily:'Noto Serif SC'}},
    tooltip:{trigger:'axis',axisPointer:{type:'cross'}},legend:{bottom:5},grid:{left:'10%',right:'10%',bottom:'18%',top:'18%'},
    xAxis:{type:'category',data:data.years},
    yAxis:[{type:'value',name:'PM2.5 (μg/m³)',axisLine:{lineStyle:{color:'#D62828'}},splitLine:{lineStyle:{type:'dashed',color:'#e5e7eb'}}},
           {type:'value',name:'移动源排放(吨)',position:'right',axisLine:{lineStyle:{color:'#0077B6'}},splitLine:{show:false}}],
    series:[
      {name:'PM2.5',type:'line',data:data.pm25,smooth:true,lineStyle:{width:2},itemStyle:{color:'#D62828'}},
      {name:'O₃',type:'line',data:data.o3,smooth:true,lineStyle:{width:2,type:'dashed'},itemStyle:{color:'#F77F00'}},
      {name:'移动源排放',type:'bar',data:data.mobile_emission,yAxisIndex:1,itemStyle:{color:'rgba(0,119,182,0.3)',borderRadius:[3,3,0,0]},barWidth:'30%'},
    ],
  }), [data]);
  return <div ref={ref} style={{width:'100%',height:'100%'}} />;
}

// ============ 源贡献分析 ============
function SourceContributionPage({ region, sub, yearRange }) {
  const sc = getScale(sub);
  const { data } = useApiData(() => fetchSourceContribution(region), () => {
    const d = mockSourceContribution();
    d.sub_source.series = d.sub_source.series.map(s => ({ ...s, data: scaleArray(s.data, sc) }));
    d.waterfall = d.waterfall.map(w => ({ ...w, value: Math.round(w.value * sc) }));
    d.time_space.data = d.time_space.data.map(([h, m, v]) => [h, m, Math.round(v * sc)]);
    return d;
  }, [region, sub, yearRange]);
  if (!data) return <Loading />;
  return (
    <div className="space-y-4 h-full overflow-y-auto pb-4">
      <div className="bg-white rounded-lg shadow-sm p-3 h-80">
        <CarbonLineChart title="移动源内部NOx贡献趋势" data={data.sub_source} showAsArea />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-lg shadow-sm p-3 h-80"><WaterfallChart data={data.waterfall} /></div>
        <div className="bg-white rounded-lg shadow-sm p-3 h-80"><IntensityHeatmap title="排放时空分布 (小时×月份)" data={{ xData: data.time_space.xData, yData: data.time_space.yData, heatData: data.time_space.data }} /></div>
      </div>
    </div>
  );
}

function WaterfallChart({ data }) {
  const ref = useRef(null);
  useChart(ref, () => {
    if (!data) return null;
    // Build assist (transparent) + value series for floating waterfall bars
    const assist = []; const values = [];
    let running = 0;
    data.forEach((d, i) => {
      if (i === 0) { // first bar: starts from 0
        assist.push(0);
        values.push({ value: d.value, itemStyle: { color: '#0077B6', borderRadius: [4,4,0,0] } });
        running = d.value;
      } else if (i === data.length - 1) { // last bar (total): starts from 0
        assist.push(0);
        values.push({ value: d.value, itemStyle: { color: '#06D6A0', borderRadius: [4,4,0,0] } });
      } else { // middle bars: negative contributions float downward
        const absVal = Math.abs(d.value);
        assist.push(running - absVal);
        values.push({ value: absVal, itemStyle: { color: '#D62828', borderRadius: [4,4,0,0] } });
        running -= absVal;
      }
    });
    return {
      title:{text:'排放标准贡献瀑布图',left:'center',top:5,textStyle:{fontSize:14,fontWeight:600,fontFamily:'Noto Serif SC'}},
      tooltip:{trigger:'axis',axisPointer:{type:'shadow'},formatter:ps=>{const idx=ps[0].dataIndex;const v=data[idx].value;return `${data[idx].name}<br/>${v>0?'+':''}${v.toLocaleString()} 吨`;}},
      grid:{left:'12%',right:'8%',bottom:'12%',top:'18%'},
      xAxis:{type:'category',data:data.map(d=>d.name)},
      yAxis:{type:'value',name:'NOx (吨)',splitLine:{lineStyle:{type:'dashed'}}},
      series:[
        {name:'assist',type:'bar',stack:'waterfall',data:assist,barWidth:'40%',itemStyle:{color:'transparent'},emphasis:{itemStyle:{color:'transparent'}}},
        {name:'value',type:'bar',stack:'waterfall',data:values,barWidth:'40%',label:{show:true,position:'top',formatter:p=>{const v=data[p.dataIndex].value;return v>0?v.toLocaleString():`-${Math.abs(v).toLocaleString()}`;},fontSize:10}},
      ],
    };
  }, [data]);
  return <div ref={ref} style={{width:'100%',height:'100%'}} />;
}

// ============ 情景评估 ============
function ScenarioPage({ region, sub, yearRange }) {
  const sc = getScale(sub);
  const [params, setParams] = useState({ retire_guosan: 0, retire_guosi: 0, ne_rate: 0, oil_upgrade: false });
  const mockData = useMemo(() => {
    const d = mockScenarioAssessment();
    d.base.nox = Math.round(d.base.nox * sc);
    d.base.pm = Math.round(d.base.pm * sc);
    d.cost_benefit = d.cost_benefit.map(c => ({ ...c, cost_per_ton_nox: scaleValue(c.cost_per_ton_nox, 1 / sc) }));
    return d;
  }, [sub]);
  const scenarioData = useMemo(() => {
    const base = mockData.base;
    const nox_cut = Math.min(params.retire_guosan*0.25+params.retire_guosi*0.15+params.ne_rate*0.10+(params.oil_upgrade?8:0), 95);
    const pm_cut = Math.min(params.retire_guosan*0.30+params.retire_guosi*0.12+params.ne_rate*0.08+(params.oil_upgrade?12:0), 95);
    return { base_co2: base.nox/10, base_nox: base.nox, base_pm: base.pm,
      measures: [
        {id:'retire_guosan',name:'淘汰国三车',unit:'%',min:0,max:100,step:5,default:params.retire_guosan,co2_factor:0.08,nox_factor:0.25,pm_factor:0.30},
        {id:'retire_guosi',name:'淘汰国四车',unit:'%',min:0,max:100,step:5,default:params.retire_guosi,co2_factor:0.05,nox_factor:0.15,pm_factor:0.12},
        {id:'ne_rate',name:'新能源渗透率提升',unit:'%',min:0,max:50,step:5,default:params.ne_rate,co2_factor:0.12,nox_factor:0.10,pm_factor:0.08},
        {id:'oil_upgrade',name:'油品升级国六b',unit:'bool',co2_reduction_pct:3.5,nox_reduction_pct:8.0,pm_reduction_pct:12.0},
      ],
    };
  }, [params, mockData]);

  return (
    <div className="space-y-4 h-full overflow-y-auto pb-4">
      <div className="bg-white rounded-lg shadow-sm" style={{minHeight:'440px'}}>
        <ScenarioSimulator data={scenarioData} />
      </div>
      <div className="bg-white rounded-lg shadow-sm p-4">
        <h4 className="text-sm font-bold mb-3" style={{fontFamily:'Noto Serif SC'}}>成本效益分析</h4>
        <table className="w-full text-xs"><thead className="bg-gray-50"><tr><th className="px-3 py-2 text-left">措施</th><th className="px-3 py-2 text-right">每减排1吨NOx成本(万元)</th><th className="px-3 py-2 text-right">性价比排名</th></tr></thead>
          <tbody>{mockData.cost_benefit?.sort((a,b)=>a.cost_per_ton_nox-b.cost_per_ton_nox).map((c,i)=>(
            <tr key={i} className="border-t"><td className="px-3 py-2">{c.measure}</td>
              <td className="px-3 py-2 text-right font-medium">{c.cost_per_ton_nox}</td>
              <td className="px-3 py-2 text-right"><span className={`w-5 h-5 rounded-full inline-flex items-center justify-center text-white text-xs font-bold ${i<2?'bg-green-500':'bg-gray-400'}`}>{i+1}</span></td></tr>
          ))}</tbody></table>
      </div>
    </div>
  );
}

// ============ 达标分析 ============
function CompliancePage({ region, sub, yearRange }) {
  const sc = getScale(sub);
  const { data } = useApiData(() => fetchCompliance(region), () => {
    const d = mockCompliance();
    d.gap_table.data = d.gap_table.data.map(r => ({ ...r, gap: scaleValue(r.gap, sc), if_managed: scaleValue(r.if_managed, sc) }));
    return d;
  }, [region, sub, yearRange]);
  if (!data) return <Loading />;
  return (
    <div className="space-y-4 h-full overflow-y-auto pb-4">
      <div className="bg-white rounded-lg shadow-sm p-3 h-72"><GoodRateChart data={data.good_rate} /></div>
      <div className="bg-white rounded-lg shadow-sm p-4">
        <h4 className="text-sm font-bold mb-3" style={{fontFamily:'Noto Serif SC'}}>AQI日历 (2025年)</h4>
        <div className="grid grid-cols-12 gap-1">
          {Array.from({length:12},(_,m)=>(
            <div key={m} className="text-center">
              <div className="text-[10px] text-gray-400 mb-1">{m+1}月</div>
              <div className="grid grid-cols-7 gap-px">
                {data.calendar?.filter(c=>c.month===m+1).slice(0,28).map((c,i)=>(
                  <div key={i} className="w-2.5 h-2.5 rounded-sm" style={{background:c.color}} title={`${c.month}/${c.day} AQI:${c.aqi} ${c.level}`} />
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="flex gap-3 mt-2 justify-center text-[10px]">
          {[['优','#10B981'],['良','#84CC16'],['轻度','#FBBF24'],['中度','#F97316'],['重度','#DC2626']].map(([l,c])=>(
            <span key={l} className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm" style={{background:c}}/>{l}</span>
          ))}
        </div>
      </div>
      <div className="bg-white rounded-lg shadow-sm p-4">
        <h4 className="text-sm font-bold mb-3" style={{fontFamily:'Noto Serif SC'}}>达标差距分析</h4>
        <table className="w-full text-xs"><thead className="bg-gray-50"><tr>{data.gap_table?.columns?.map((c,i)=><th key={i} className="px-3 py-2 text-left">{c}</th>)}</tr></thead>
          <tbody>{data.gap_table?.data?.map((r,i)=>(
            <tr key={i} className="border-t hover:bg-gray-50">
              <td className="px-3 py-2 font-medium">{r.city}</td><td className="px-3 py-2">{r.current_pm25}</td>
              <td className="px-3 py-2">{r.target}</td>
              <td className="px-3 py-2"><span className={r.gap>0?'text-red-500 font-bold':'text-green-600'}>{r.gap>0?`+${r.gap}`:'达标'}</span></td>
              <td className="px-3 py-2"><span className={r.if_managed>0?'text-orange-500':'text-green-600 font-bold'}>{r.if_managed>0?`+${r.if_managed}`:'可达标'}</span></td>
            </tr>
          ))}</tbody></table>
      </div>
    </div>
  );
}
function GoodRateChart({ data }) {
  const ref = useRef(null);
  useChart(ref, () => !data ? null : ({
    title:{text:'月度优良天数比例',left:'center',top:5,textStyle:{fontSize:14,fontWeight:600,fontFamily:'Noto Serif SC'}},
    tooltip:{trigger:'axis'},grid:{left:'10%',right:'5%',bottom:'12%',top:'18%'},
    xAxis:{type:'category',data:data.months},yAxis:{type:'value',name:'优良率(%)',min:50,max:100,splitLine:{lineStyle:{type:'dashed'}}},
    series:[{type:'line',data:data.data,smooth:true,lineStyle:{width:3,color:'#10B981'},areaStyle:{color:new echarts.graphic.LinearGradient(0,0,0,1,[{offset:0,color:'rgba(16,185,129,0.3)'},{offset:1,color:'rgba(16,185,129,0)'}])},
      itemStyle:{color:'#10B981'},markLine:{silent:true,symbol:'none',lineStyle:{color:'#F59E0B',type:'dashed',width:2},data:[{yAxis:80,label:{formatter:'目标80%',position:'insideEndTop',fontSize:11}}]}}],
  }), [data]);
  return <div ref={ref} style={{width:'100%',height:'100%'}} />;
}

// ============ 评估报告 ============
function ReportPage() {
  const [config, setConfig] = useState({
    region: '长三角', period: '2024年度',
    modules: ['排放清单','源贡献分析','空气质量关联','情景模拟','达标分析'],
    format: 'PDF'
  });
  const [generating, setGenerating] = useState(false);
  const [done, setDone] = useState(false);

  const handleGenerate = () => {
    setGenerating(true);
    setDone(false);
    setTimeout(() => { setGenerating(false); setDone(true); }, 3000);
  };

  const moduleInfo = {
    '排放清单':     { desc: '统计区域内各类移动源的排放总量与构成', icon: 'M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
    '源贡献分析':   { desc: '解析各交通源对大气污染物的贡献比例', icon: 'M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z' },
    '空气质量关联': { desc: '分析移动源排放与区域空气质量相关性', icon: 'M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064' },
    '情景模拟':     { desc: '模拟不同减排措施下的环境改善效果', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
    '达标分析':     { desc: '评估区域空气质量达标进展与差距', icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
  };

  return (
    <div className="h-full overflow-y-auto p-4 space-y-4">
      {/* 顶部标题条 */}
      <div className="rounded-xl p-5 text-white" style={{background:'linear-gradient(135deg, #0077B6 0%, #023E8A 100%)'}}>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center flex-shrink-0">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
          </div>
          <div>
            <h3 className="text-lg font-bold" style={{fontFamily:'Noto Serif SC'}}>生成环境影响评估报告</h3>
            <p className="text-xs text-white/60 mt-0.5">系统将自动拉取数据，按模板生成结构化评估报告</p>
          </div>
        </div>
      </div>

      {/* 配置区 - 三栏 */}
      <div className="grid grid-cols-3 gap-4">
        {/* 左栏：基本设置 */}
        <div className="bg-white rounded-xl shadow-sm border p-5 space-y-4">
          <h4 className="text-sm font-bold text-gray-800 border-b pb-2">基本设置</h4>
          <div>
            <label className="block text-[11px] text-gray-500 mb-1.5 font-medium">评估区域</label>
            <select className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-gray-50 focus:bg-white focus:border-blue-400 outline-none"
              value={config.region} onChange={e => setConfig(c => ({...c, region: e.target.value}))}>
              {['长三角','上海','江苏','浙江','安徽','京津冀','珠三角'].map(r => <option key={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-gray-500 mb-1.5 font-medium">评估时段</label>
            <select className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm bg-gray-50 focus:bg-white focus:border-blue-400 outline-none"
              value={config.period} onChange={e => setConfig(c => ({...c, period: e.target.value}))}>
              {['2024年度','2024Q3','2024Q4','2025Q1','自定义'].map(p => <option key={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-gray-500 mb-2 font-medium">报告格式</label>
            <div className="grid grid-cols-2 gap-2">
              {['PDF','Word'].map(f => (
                <button key={f} onClick={() => setConfig(c => ({...c, format: f}))}
                  className={`p-3 rounded-xl border-2 text-center transition-all ${config.format === f ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}>
                  <div className={`text-sm font-bold ${config.format === f ? 'text-blue-700' : 'text-gray-600'}`}>{f}</div>
                  <div className="text-[10px] text-gray-400">{f === 'PDF' ? '分享归档' : '编辑修改'}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 中栏：报告模块选择 */}
        <div className="bg-white rounded-xl shadow-sm border p-5">
          <h4 className="text-sm font-bold text-gray-800 border-b pb-2 mb-3">报告内容模块 <span className="text-xs text-gray-400 font-normal ml-2">{config.modules.length}/5</span></h4>
          <div className="space-y-2">
            {Object.entries(moduleInfo).map(([m, info]) => {
              const checked = config.modules.includes(m);
              return (
                <label key={m} className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${checked ? 'border-blue-300 bg-blue-50/60' : 'border-gray-100 bg-gray-50/50 hover:border-gray-200'}`}>
                  <input type="checkbox" checked={checked}
                    onChange={e => setConfig(c => ({...c, modules: e.target.checked ? [...c.modules, m] : c.modules.filter(x => x !== m)}))}
                    className="mt-0.5 rounded" />
                  <div className="flex items-start gap-2 flex-1">
                    <svg className={`w-4 h-4 mt-0.5 flex-shrink-0 ${checked ? 'text-blue-500' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={info.icon}/>
                    </svg>
                    <div>
                      <div className={`text-xs font-bold ${checked ? 'text-blue-700' : 'text-gray-700'}`}>{m}</div>
                      <div className="text-[10px] text-gray-400 mt-0.5 leading-relaxed">{info.desc}</div>
                    </div>
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        {/* 右栏：生成操作 + 结果 */}
        <div className="bg-white rounded-xl shadow-sm border p-5 flex flex-col">
          <h4 className="text-sm font-bold text-gray-800 border-b pb-2 mb-3">生成报告</h4>
          <div className="flex-1 space-y-4">
            {/* 配置摘要 */}
            <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-gray-500">区域</span><span className="font-medium text-gray-800">{config.region}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">时段</span><span className="font-medium text-gray-800">{config.period}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">格式</span><span className="font-medium text-gray-800">{config.format}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">模块</span><span className="font-medium text-gray-800">{config.modules.length} 个</span></div>
            </div>

            {/* 已选模块标签 */}
            <div className="flex flex-wrap gap-1.5">
              {config.modules.map(m => (
                <span key={m} className="text-[10px] px-2 py-1 rounded-full bg-blue-50 text-blue-600 border border-blue-200">{m}</span>
              ))}
            </div>

            {done && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                  </svg>
                  <span className="text-xs font-bold text-green-800">报告已生成</span>
                </div>
                <div className="text-[10px] text-green-600 mb-2 break-all">{config.region}_{config.period}_环境影响评估报告.{config.format.toLowerCase()}</div>
                <button className="w-full text-xs text-green-700 font-medium py-1.5 bg-green-100 rounded-lg hover:bg-green-200 transition-colors">下载报告</button>
              </div>
            )}
          </div>

          <button onClick={handleGenerate} disabled={generating || config.modules.length === 0}
            className="w-full py-3 text-white rounded-xl text-sm font-medium transition-all disabled:opacity-50 flex items-center justify-center gap-2 mt-4"
            style={{background: generating ? '#6B7280' : 'linear-gradient(135deg, #0077B6, #023E8A)'}}>
            {generating ? (
              <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/> 生成中...</>
            ) : done ? (
              <><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg> 重新生成</>
            ) : (
              <><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg> 生成报告</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ============ 主页面 ============
export default function EnvironmentPage() {
  const { activeSubModule } = useOutletContext() || {};
  const [activeMenu, setActiveMenu] = useState('env-overview');
  const [filters, setFilters] = useState({ region: '长三角', province: '', city: '', district: '', yearRange: '近5年' });
  const [openTabs, setOpenTabs] = useState([{ id: 'env-overview', name: '环境质量总览', menuId: 'env-overview', active: true }]);
  const handleMenuSelect = (pid) => { setActiveMenu(pid); const mi=environmentMenu.find(m=>m.id===pid);
    if(!openTabs.find(t=>t.id===pid)){setOpenTabs(p=>[...p.map(t=>({...t,active:false})),{id:pid,name:mi?.name||'',menuId:pid,active:true}]);}else{setOpenTabs(p=>p.map(t=>({...t,active:t.id===pid})));}};
  const closeTab=(tid,e)=>{e.stopPropagation();setOpenTabs(p=>{const n=p.filter(t=>t.id!==tid);if(n.length>0&&p.find(t=>t.id===tid)?.active){n[n.length-1].active=true;setActiveMenu(n[n.length-1].menuId);}return n;});};
  const switchTab=(tid)=>{setOpenTabs(p=>p.map(t=>({...t,active:t.id===tid})));setActiveMenu(tid);};
  const region = filters.province || filters.region || '长三角';
  const sub = activeSubModule || 'motor-vehicle';
  const yr = filters.yearRange;
  const renderContent = () => { switch(activeMenu){case 'env-overview':return<OverviewPage region={region} sub={sub} yearRange={yr}/>;case 'source-contribution':return<SourceContributionPage region={region} sub={sub} yearRange={yr}/>;case 'scenario-assessment':return<ScenarioPage region={region} sub={sub} yearRange={yr}/>;case 'compliance-analysis':return<CompliancePage region={region} sub={sub} yearRange={yr}/>;case 'report-generator':return<ReportPage/>;default:return<OverviewPage region={region} sub={sub} yearRange={yr}/>;} };
  return (
    <div className="flex h-full bg-gray-100 overflow-hidden">
      <Sidebar menuItems={environmentMenu} getIcon={()=>null} activeMenu={activeMenu} onMenuSelect={handleMenuSelect} />
      <div className="flex-1 flex flex-col overflow-hidden" style={{fontFamily:'Noto Serif SC, SimSun, serif'}}>
        <div className="px-4 py-1 flex items-end gap-1 flex-shrink-0 overflow-x-auto" style={{background:'var(--theme-nav2-bg)',borderBottom:'1px solid #e5e7eb'}}>
          {openTabs.map(tab=>(<div key={tab.id} className={`browser-tab ${tab.active?'active':''}`} onClick={()=>switchTab(tab.id)}><span className="truncate max-w-[180px]">{tab.name}</span>
            <span className="browser-tab-close" onClick={e=>closeTab(tab.id,e)}><svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg></span></div>))}
        </div>
        <div className="bg-white border-b px-4 py-3 flex-shrink-0"><div className="flex items-center gap-2 flex-wrap"><RegionFilter filters={filters} onFilterChange={setFilters}/><span className="text-xs text-gray-500 ml-2">时间范围：</span><YearRangeDropdown value={filters.yearRange} onChange={val=>setFilters(f=>({...f,yearRange:val}))}/><div className="ml-auto flex items-center gap-2"><span className="text-[10px] text-gray-400">数据更新：{new Date().toLocaleDateString('zh-CN')} {new Date().getHours().toString().padStart(2,'0')}:00</span><button className="px-4 py-1 text-white rounded text-sm font-medium" style={{background:'var(--theme-btn-bg)'}}>查询</button></div></div></div>
        <div className="flex-1 p-4 bg-gray-50 overflow-auto"><div className="h-full animate-fadeIn">{renderContent()}</div></div>
      </div>
    </div>
  );
}
