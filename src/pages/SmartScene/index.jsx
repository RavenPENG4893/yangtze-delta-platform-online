import { useState, useMemo, useEffect, useRef } from 'react';
import { useOutletContext } from 'react-router-dom';
import Sidebar from '@/components/common/Sidebar';
import RegionFilter from '@/components/common/RegionFilter';
import YearRangeDropdown from '@/components/common/YearRangeDropdown';
import SourceTypeBadge from '@/components/common/SourceTypeBadge';
import { SmartSceneIcons } from '@/components/common/Icons';
import { smartSceneMenu, scrAnalysisTabs, dpfConfig, vehicleBrands, engineBrands } from '@/data/modules';
import { getSmartSceneMenu, subModuleLabels, smartSceneTechLabels } from '@/data/subModuleMenus';
import * as echarts from 'echarts';
import { BoxPlotChart, SmartLineChart, HeatmapChart, DensityChart, StackedBarChart, DataTable } from '@/components/charts/SmartSceneCharts';
import {
  fetchNoxFactorBoxplot, fetchNoxFactorTrend, fetchNoxConversionBoxplot, fetchNoxConversionTrend,
  fetchNoxMap, fetchNoxDistribution, fetchUreaConsumption, fetchDpfFeature, fetchDpfProblem,
} from '@/api/client';
import { createRng, getScale } from '@/utils/subModuleData';

// ============ 本地模拟数据降级函数 ============

function mockBoxPlot(type, yLabel) {
  const brands = type === 'vehicle' ? vehicleBrands.slice(1) : engineBrands.slice(1);
  return { categories: brands, boxData: brands.map((_, i) => { const b = 3 - i * 0.15; return [i, (b-1).toFixed(2), (b-0.5).toFixed(2), b.toFixed(2), (b+0.4).toFixed(2), (b+0.9).toFixed(2)]; }), yAxisLabel: yLabel };
}
function mockTrend(type, yLabel) {
  const rng = createRng(`trend-${type}-${yLabel}`);
  const years = ['2018','2019','2020','2021','2022','2023','2024'];
  const brands = (type === 'vehicle' ? vehicleBrands : engineBrands).slice(1, 6);
  return { xData: years, series: brands.map((n, i) => ({ name: n, data: years.map(() => (3 - i * 0.3 + rng() * 0.8).toFixed(2)) })), yAxisLabel: yLabel };
}
function mockHeatmap() {
  const rng = createRng('heatmap');
  const x = ['600','800','1000','1200','1400','1600','1800','2000','2200'];
  const y = ['100','200','300','400','500','600','700','800'];
  const h = []; x.forEach((_, i) => y.forEach((_, j) => h.push([i, j, Math.floor(200 + i * 60 + j * 40 + rng() * 100)]))); return { xData: x, yData: y, heatData: h };
}
function mockDensity() {
  const brands = ['东风','解放','陕汽','重汽','福田'];
  return { series: brands.map((n, i) => { const pk = 5 + i * 2; const d = []; for (let x = 0; x <= 20; x += 0.5) d.push([x, Math.max(0, Math.exp(-((x-pk)**2)/(2*(2+i*0.3)**2)) * (0.3 - i * 0.03)).toFixed(4)]); return { name: n, data: d }; }) };
}
function mockTable(cols) {
  const rng = createRng(`table-${cols.join(',')}`);
  const ents = ['顺丰物流','德邦快递','京东物流','中通快运','圆通速递','韵达快运','申通快递','百世快递','安能物流','壹米滴答'];
  return { columns: cols, data: ents.map(n => [n, ...cols.slice(1).map(() => Math.floor(rng() * 25))]) };
}

// ============ 通用 API 数据加载 Hook ============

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

// ============ 标签工具函数 ============

function getTabDisplayName_static(labels, tabId, fallback) {
  return labels?.tabOverrides?.[tabId] || fallback;
}

// ============ SCR 子页面组件 ============

function NoxEmissionFactorPage({ labels = {} }) {
  const yLabel = labels.boxplotYLabel || 'NOx排放因子 (g/kWh)';
  const axisLabels = labels.axisBrands || { vehicle: '车辆品牌', engine: '发动机品牌' };
  const [axisType, setAxisType] = useState('vehicle');
  const { data: boxData } = useApiData(() => fetchNoxFactorBoxplot(axisType), () => mockBoxPlot(axisType, yLabel), [axisType]);
  const { data: lineData } = useApiData(() => fetchNoxFactorTrend(axisType), () => mockTrend(axisType, yLabel), [axisType]);
  return (
    <div className="grid grid-cols-2 gap-4 h-full">
      <div className="bg-white rounded-lg shadow-sm p-4">
        <BoxPlotChart title={`${getTabDisplayName_static(labels, 'nox-emission-factor', 'NOx排放因子')} - ${axisType === 'vehicle' ? axisLabels.vehicle : axisLabels.engine}分布`} data={boxData} xAxisType={axisType} onXAxisChange={setAxisType} showAxisSwitch />
      </div>
      <div className="bg-white rounded-lg shadow-sm p-4">
        <SmartLineChart title={`${getTabDisplayName_static(labels, 'nox-emission-factor', 'NOx排放因子')} - 型式认证年份趋势`} data={lineData} xAxisLabel="型式认证年份" />
      </div>
    </div>
  );
}

function NoxConversionPage({ mode, labels = {} }) {
  const yLabel = labels.conversionYLabel || 'NOx转化率 (%)';
  const tabName = getTabDisplayName_static(labels, 'nox-conversion', 'NOx转化率');
  const axisLabels = labels.axisBrands || { vehicle: '车辆品牌', engine: '发动机品牌' };
  const [axisType, setAxisType] = useState('vehicle');
  const { data: boxData } = useApiData(() => fetchNoxConversionBoxplot(axisType), () => mockBoxPlot(axisType, yLabel), [axisType, mode]);
  const { data: lineData } = useApiData(() => fetchNoxConversionTrend(axisType), () => mockTrend(axisType, yLabel), [axisType, mode]);

  if (mode === 'problem') {
    return (
      <div className="grid grid-cols-2 gap-4 h-full">
        <div className="bg-white rounded-lg shadow-sm p-4">
          <BoxPlotChart title={`${tabName} - 业态分布（问题识别）`} data={boxData} xAxisType={axisType} onXAxisChange={setAxisType} showAxisSwitch />
        </div>
        <div className="bg-white rounded-lg shadow-sm p-4">
          <SmartLineChart title={`${tabName}异常趋势`} data={lineData} xAxisLabel="型式认证年份" />
        </div>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-4 h-full">
      <div className="bg-white rounded-lg shadow-sm p-4">
        <BoxPlotChart title={`${tabName} - ${axisType === 'vehicle' ? axisLabels.vehicle : axisLabels.engine}分布`} data={boxData} xAxisType={axisType} onXAxisChange={setAxisType} showAxisSwitch />
      </div>
      <div className="bg-white rounded-lg shadow-sm p-4">
        <SmartLineChart title={`${tabName} - 型式认证年份趋势`} data={lineData} xAxisLabel="型式认证年份" />
      </div>
    </div>
  );
}

function NoxMapPage({ activeSubTab, labels = {} }) {
  const mapTitle = labels.heatmapTitle || 'NOx MAP';
  const { data } = useApiData(() => fetchNoxMap(activeSubTab), mockHeatmap, [activeSubTab]);
  return (
    <div className="bg-white rounded-lg shadow-sm p-4 h-full">
      <HeatmapChart title={`${mapTitle} - ${activeSubTab}`} data={data} />
    </div>
  );
}

function NoxDistributionPage({ mode, activeSubTab, labels = {} }) {
  const tabName = getTabDisplayName_static(labels, 'nox-distribution', 'NOx分布');
  const { data: boxData } = useApiData(
    () => fetchNoxDistribution(activeSubTab, mode),
    () => mode === 'problem' ? null : mockBoxPlot(activeSubTab === (labels.axisBrands?.vehicle || '车辆品牌') ? 'vehicle' : 'engine', 'NOx超标倍数'),
    [mode, activeSubTab]
  );
  const tableData = useMemo(() =>
    mockTable(['企业名称', '轻度(1-15x)', '中度(15-30x)', '重度(>30x)', '超标总数']),
    [mode]
  );

  if (mode === 'problem') {
    return (
      <div className="h-full">
        <DataTable title={`${tabName}超标企业分布`} columns={tableData.columns} data={tableData.data} />
      </div>
    );
  }
  return (
    <div className="bg-white rounded-lg shadow-sm p-4 h-full">
      <BoxPlotChart title={`${tabName} - ${activeSubTab}`} data={boxData} />
    </div>
  );
}

function UreaConsumptionPage({ mode, activeSubTab, labels = {} }) {
  const tabName = getTabDisplayName_static(labels, 'urea-consumption', '尿素消耗特征');
  const { data } = useApiData(
    () => fetchUreaConsumption(activeSubTab, mode),
    () => mockBoxPlot(activeSubTab === (labels.axisBrands?.vehicle || '车辆品牌') ? 'vehicle' : 'engine', tabName),
    [mode, activeSubTab]
  );
  if (mode === 'problem') {
    const tbl = mockTable(['企业名称', `${tabName}异常低`, `${tabName}异常高`, '数据缺失', '问题总数']);
    return <div className="h-full"><DataTable title={`${tabName}问题企业分布`} columns={tbl.columns} data={tbl.data} /></div>;
  }
  return (
    <div className="bg-white rounded-lg shadow-sm p-4 h-full">
      <BoxPlotChart title={`${tabName} - ${activeSubTab}`} data={data} />
    </div>
  );
}

function DTCPage({ labels = {} }) {
  const tabName = getTabDisplayName_static(labels, 'dtc', 'DTC');
  const tbl = useMemo(() => mockTable(['企业名称', 'P0420', 'P0421', 'P0430', 'P2002', '故障总数']), []);
  return (
    <div className="grid grid-cols-2 gap-4 h-full">
      <div className="h-full"><DataTable title={`${tabName}企业分布`} columns={tbl.columns} data={tbl.data} /></div>
      <div className="bg-white rounded-lg shadow-sm p-4">
        <SmartLineChart title={`${tabName}发生趋势`} data={mockTrend('vehicle', '故障次数')} xAxisLabel="月份" />
      </div>
    </div>
  );
}

// ============ DPF 子页面 ============

function DPFFeaturePage({ activeSubTab, labels = {} }) {
  const densityTitle = labels.densityTitle || 'DPF压差核密度分布';
  const { data } = useApiData(() => fetchDpfFeature(activeSubTab), mockDensity, [activeSubTab]);
  return (
    <div className="bg-white rounded-lg shadow-sm p-4 h-full">
      <DensityChart title={`${densityTitle} - ${activeSubTab}`} data={data} />
    </div>
  );
}

function DPFProblemPage({ labels = {} }) {
  const densityTitle = labels.densityTitle || 'DPF压差核密度分布';
  const shortName = densityTitle.split('分布')[0] || 'DPF';
  const { data } = useApiData(fetchDpfProblem, () => mockTable(['企业名称', `${shortName}数据缺失`, `${shortName}均值过高`, '异常频率低', '异常频率高']), []);
  return (
    <div className="h-full">
      <DataTable title={`${shortName}问题企业分布`} columns={data?.columns} data={data?.data} />
    </div>
  );
}

// ============ ECharts Hook ============
function useChart(ref, optFn, deps) {
  const inst = useRef(null);
  useEffect(() => {
    if (!ref.current) return;
    if (inst.current) inst.current.dispose();
    inst.current = echarts.init(ref.current);
    const o = optFn(); if (o) inst.current.setOption(o);
    const r = () => inst.current?.resize();
    window.addEventListener('resize', r);
    return () => { window.removeEventListener('resize', r); inst.current?.dispose(); };
  }, deps);
}

// ============ 故障综合分析 ============
function FaultAnalysisPage({ sub }) {
  const sc = getScale(sub || 'motor-vehicle');
  const rng = createRng(`fault-${sub}`);
  const dtcCodes = ['P0420','P0421','P0430','P2002','P2003','P244A','P2463','P20EE','P229F','P2BAD'];
  const months = ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'];
  const topRef = useRef(null); const trendRef = useRef(null); const pieRef = useRef(null);
  useChart(topRef, () => ({
    title:{text:'DTC故障码TOP10',left:'center',top:5,textStyle:{fontSize:14,fontWeight:600,fontFamily:'Noto Serif SC'}},
    tooltip:{trigger:'axis'},grid:{left:'22%',right:'8%',bottom:'8%',top:'18%'},
    yAxis:{type:'category',data:dtcCodes.slice().reverse(),axisLabel:{fontSize:10}},
    xAxis:{type:'value',name:'出现次数',splitLine:{lineStyle:{type:'dashed'}}},
    series:[{type:'bar',data:dtcCodes.map((_,i)=>Math.floor((800-i*65+rng()*40)*sc)).reverse(),
      itemStyle:{color:new echarts.graphic.LinearGradient(0,0,1,0,[{offset:0,color:'#3b82f6'},{offset:1,color:'#60a5fa'}]),borderRadius:[0,4,4,0]},barWidth:'55%',
      label:{show:true,position:'right',formatter:'{c}',fontSize:10}}],
  }), [sub]);
  useChart(trendRef, () => ({
    title:{text:'月度故障发生趋势',left:'center',top:5,textStyle:{fontSize:14,fontWeight:600,fontFamily:'Noto Serif SC'}},
    tooltip:{trigger:'axis'},legend:{bottom:5,textStyle:{fontSize:10}},grid:{left:'10%',right:'5%',bottom:'18%',top:'18%'},
    xAxis:{type:'category',data:months},yAxis:{type:'value',name:'故障次数',splitLine:{lineStyle:{type:'dashed'}}},
    series:['SCR相关','DPF相关','传感器','其他'].map((n,i)=>({name:n,type:'line',smooth:true,data:months.map(()=>Math.floor((150-i*30+rng()*50)*sc)),
      lineStyle:{width:2},itemStyle:{color:['#D62828','#F77F00','#3B82F6','#9CA3AF'][i]}})),
  }), [sub]);
  useChart(pieRef, () => ({
    title:{text:'故障类型分布',left:'center',top:5,textStyle:{fontSize:14,fontWeight:600,fontFamily:'Noto Serif SC'}},
    tooltip:{trigger:'item',formatter:'{b}: {c} ({d}%)'},
    series:[{type:'pie',radius:['35%','60%'],center:['50%','55%'],itemStyle:{borderRadius:6,borderColor:'#fff',borderWidth:2},
      label:{show:true,formatter:'{b}\n{d}%',fontSize:10},
      data:[{name:'SCR后处理',value:35,itemStyle:{color:'#D62828'}},{name:'DPF颗粒捕集',value:28,itemStyle:{color:'#F77F00'}},{name:'传感器故障',value:18,itemStyle:{color:'#3B82F6'}},{name:'OBD通讯',value:12,itemStyle:{color:'#8B5CF6'}},{name:'其他',value:7,itemStyle:{color:'#9CA3AF'}}]}],
  }), [sub]);
  const enterprises = ['百世快递','韵达快运','安能物流','申通快递','壹米滴答','圆通速递','中通快运','德邦快递','京东物流','顺丰物流'];
  return (
    <div className="space-y-4 h-full overflow-y-auto pb-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-lg shadow-sm p-3 h-80"><div ref={topRef} style={{width:'100%',height:'100%'}}/></div>
        <div className="bg-white rounded-lg shadow-sm p-3 h-80"><div ref={trendRef} style={{width:'100%',height:'100%'}}/></div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-lg shadow-sm p-3 h-72"><div ref={pieRef} style={{width:'100%',height:'100%'}}/></div>
        <div className="bg-white rounded-lg shadow-sm">
          <DataTable title="企业故障率排名" columns={['企业名称','总车辆','故障车辆','故障率(%)','主要故障']}
            data={enterprises.map(e=>[e,Math.floor((300+rng()*1200)*sc),Math.floor((15+rng()*80)*sc),(rng()*12+3).toFixed(1),['SCR','DPF','传感器'][Math.floor(rng()*3)]])} />
        </div>
      </div>
    </div>
  );
}

// ============ 高排放车辆综合分析 ============
function HighEmissionPage({ sub }) {
  const sc = getScale(sub || 'motor-vehicle');
  const distRef = useRef(null); const entRef = useRef(null);
  const totalHigh = Math.round(4280 * sc); const guosanPct = 62.3; const avgExceed = 2.8; const monthDecline = -5.2;
  useChart(distRef, () => ({
    title:{text:'排放超标倍数分布',left:'center',top:5,textStyle:{fontSize:14,fontWeight:600,fontFamily:'Noto Serif SC'}},
    tooltip:{trigger:'axis',axisPointer:{type:'shadow'}},grid:{left:'10%',right:'5%',bottom:'12%',top:'18%'},
    xAxis:{type:'category',data:['1-2倍','2-5倍','5-10倍','10-20倍','20-50倍','>50倍']},
    yAxis:{type:'value',name:'车辆数',splitLine:{lineStyle:{type:'dashed'}}},
    series:[{type:'bar',data:[1850,1200,680,350,150,50].map(v=>Math.round(v*sc)),itemStyle:{color:(p)=>['#FBBF24','#F97316','#EF4444','#DC2626','#991B1B','#450A0A'][p.dataIndex],borderRadius:[4,4,0,0]},
      barWidth:'50%',label:{show:true,position:'top',fontSize:10}}],
  }), [sub]);
  useChart(entRef, () => ({
    title:{text:'高排放车辆企业TOP10',left:'center',top:5,textStyle:{fontSize:14,fontWeight:600,fontFamily:'Noto Serif SC'}},
    tooltip:{trigger:'axis'},grid:{left:'20%',right:'8%',bottom:'8%',top:'18%'},
    yAxis:{type:'category',data:['顺丰物流','京东物流','德邦快递','中通快运','圆通速递','韵达快运','申通快递','安能物流','壹米滴答','百世快递'].reverse()},
    xAxis:{type:'value',name:'高排放车辆数'},
    series:[{name:'国三',type:'bar',stack:'t',data:[120,95,88,82,75,68,60,55,48,42].map(v=>Math.round(v*sc)).reverse(),itemStyle:{color:'#D62828'}},
            {name:'国四',type:'bar',stack:'t',data:[85,72,65,58,52,45,40,35,30,25].map(v=>Math.round(v*sc)).reverse(),itemStyle:{color:'#F77F00'}},
            {name:'国五',type:'bar',stack:'t',data:[25,20,18,15,12,10,8,6,5,3].map(v=>Math.round(v*sc)).reverse(),itemStyle:{color:'#FBBF24',borderRadius:[0,4,4,0]}}],
    legend:{bottom:5,textStyle:{fontSize:10}},
  }), [sub]);
  return (
    <div className="space-y-4 h-full overflow-y-auto pb-4">
      <div className="grid grid-cols-4 gap-3">
        {[{label:'高排放车辆总数',val:totalHigh.toLocaleString(),unit:'辆',color:'#D62828'},
          {label:'国三车占比',val:guosanPct,unit:'%',color:'#F77F00'},
          {label:'平均超标倍数',val:avgExceed,unit:'倍',color:'#EF4444'},
          {label:'月度环比',val:monthDecline,unit:'%',color:'#10B981'}].map((k,i)=>(
          <div key={i} className="bg-white rounded-lg shadow-sm p-4 border-l-4" style={{borderLeftColor:k.color}}>
            <div className="text-xs text-gray-500 mb-1">{k.label}</div>
            <span className="text-2xl font-bold" style={{color:k.color}}>{k.val}</span>
            <span className="text-xs text-gray-400 ml-1">{k.unit}</span>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-lg shadow-sm p-3 h-80"><div ref={distRef} style={{width:'100%',height:'100%'}}/></div>
        <div className="bg-white rounded-lg shadow-sm p-3 h-80"><div ref={entRef} style={{width:'100%',height:'100%'}}/></div>
      </div>
    </div>
  );
}

// ============ 清洁车辆分析 ============
function CleanVehiclePage({ sub }) {
  const sc = getScale(sub || 'motor-vehicle');
  const rng = createRng(`clean-${sub}`);
  const trendRef = useRef(null); const regionRef = useRef(null);
  const cleanPct = +(23.5 * (sc > 0.5 ? 1 : 0.6) + (sc < 0.2 ? 8 : 0)).toFixed(1);
  const nePct = +(19.2 * (sc > 0.5 ? 1 : 0.5) + (sc < 0.2 ? 5 : 0)).toFixed(1);
  const hybridPct = +(4.3 * (sc > 0.3 ? 1 : 1.5)).toFixed(1);
  const yoyGrowth = +(38.5 + (1 - sc) * 15).toFixed(1);
  const years = ['2018','2019','2020','2021','2022','2023','2024','2025'];
  useChart(trendRef, () => ({
    title:{text:'新能源/清洁能源渗透率趋势',left:'center',top:5,textStyle:{fontSize:14,fontWeight:600,fontFamily:'Noto Serif SC'}},
    tooltip:{trigger:'axis'},legend:{bottom:5,textStyle:{fontSize:10}},grid:{left:'10%',right:'5%',bottom:'18%',top:'18%'},
    xAxis:{type:'category',data:years},yAxis:{type:'value',name:'占比(%)',splitLine:{lineStyle:{type:'dashed'}}},
    series:[
      {name:'纯电动',type:'line',data:years.map((_,i)=>(0.5+i*2.8+rng()).toFixed(1)),smooth:true,lineStyle:{width:3},itemStyle:{color:'#10B981'},
        areaStyle:{color:new echarts.graphic.LinearGradient(0,0,0,1,[{offset:0,color:'rgba(16,185,129,0.25)'},{offset:1,color:'rgba(16,185,129,0)'}])}},
      {name:'混合动力',type:'line',data:years.map((_,i)=>(0.2+i*0.6+rng()*0.3).toFixed(1)),smooth:true,lineStyle:{width:2},itemStyle:{color:'#3B82F6'}},
      {name:'LNG',type:'line',data:years.map((_,i)=>(0.8+i*0.4+rng()*0.2).toFixed(1)),smooth:true,lineStyle:{width:2,type:'dashed'},itemStyle:{color:'#F59E0B'}},
    ],
  }), [sub]);
  useChart(regionRef, () => ({
    title:{text:'清洁车辆区域分布',left:'center',top:5,textStyle:{fontSize:14,fontWeight:600,fontFamily:'Noto Serif SC'}},
    tooltip:{trigger:'axis',axisPointer:{type:'shadow'}},legend:{bottom:5},grid:{left:'12%',right:'5%',bottom:'18%',top:'18%'},
    xAxis:{type:'category',data:['上海','杭州','南京','苏州','宁波','合肥','无锡','常州']},
    yAxis:{type:'value',name:'清洁车辆占比(%)',splitLine:{lineStyle:{type:'dashed'}}},
    series:[{name:'清洁占比',type:'bar',data:[32.5,28.3,24.8,22.1,20.5,18.2,17.8,15.6],itemStyle:{color:new echarts.graphic.LinearGradient(0,0,0,1,[{offset:0,color:'#10B981'},{offset:1,color:'#6EE7B7'}]),borderRadius:[4,4,0,0]},
      barWidth:'45%',label:{show:true,position:'top',formatter:'{c}%',fontSize:10}}],
  }), [sub]);
  return (
    <div className="space-y-4 h-full overflow-y-auto pb-4">
      <div className="grid grid-cols-4 gap-3">
        {[{label:'清洁车辆占比',val:cleanPct,unit:'%',color:'#10B981'},
          {label:'纯电动占比',val:nePct,unit:'%',color:'#06D6A0'},
          {label:'混合动力占比',val:hybridPct,unit:'%',color:'#3B82F6'},
          {label:'同比增长',val:`+${yoyGrowth}`,unit:'%',color:'#F59E0B'}].map((k,i)=>(
          <div key={i} className="bg-white rounded-lg shadow-sm p-4 border-l-4" style={{borderLeftColor:k.color}}>
            <div className="text-xs text-gray-500 mb-1">{k.label}</div>
            <span className="text-2xl font-bold" style={{color:k.color}}>{k.val}</span>
            <span className="text-xs text-gray-400 ml-1">{k.unit}</span>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-lg shadow-sm p-3 h-80"><div ref={trendRef} style={{width:'100%',height:'100%'}}/></div>
        <div className="bg-white rounded-lg shadow-sm p-3 h-80"><div ref={regionRef} style={{width:'100%',height:'100%'}}/></div>
      </div>
    </div>
  );
}

// ============ 车辆使用场景 ============
function UsageScenePage({ sub }) {
  const sc = getScale(sub || 'motor-vehicle');
  const pieRef = useRef(null); const barRef = useRef(null);
  const scenes = ['干线物流','城际配送','城市配送','港口短倒','渣土运输','冷链运输','危化品运输','其他'];
  const sceneColors = ['#0077B6','#00B4D8','#90E0EF','#F77F00','#D62828','#06D6A0','#8B5CF6','#9CA3AF'];
  useChart(pieRef, () => ({
    title:{text:'使用场景分布',left:'center',top:5,textStyle:{fontSize:14,fontWeight:600,fontFamily:'Noto Serif SC'}},
    tooltip:{trigger:'item',formatter:'{b}: {d}%'},
    series:[{type:'pie',radius:['30%','58%'],center:['50%','55%'],roseType:'radius',
      itemStyle:{borderRadius:6,borderColor:'#fff',borderWidth:2},label:{fontSize:10},
      data:scenes.map((s,i)=>({name:s,value:[28,20,18,10,8,7,5,4][i],itemStyle:{color:sceneColors[i]}}))}],
  }), [sub]);
  useChart(barRef, () => ({
    title:{text:'各场景行驶特征对比',left:'center',top:5,textStyle:{fontSize:14,fontWeight:600,fontFamily:'Noto Serif SC'}},
    tooltip:{trigger:'axis'},legend:{bottom:5,textStyle:{fontSize:10}},grid:{left:'12%',right:'5%',bottom:'18%',top:'18%'},
    xAxis:{type:'category',data:scenes.slice(0,6),axisLabel:{fontSize:10,rotate:20}},
    yAxis:[{type:'value',name:'公里/天',splitLine:{lineStyle:{type:'dashed'}}},{type:'value',name:'小时/天',position:'right',splitLine:{show:false}}],
    series:[
      {name:'日均里程',type:'bar',data:[320,180,85,45,65,210].map(v=>Math.round(v*(0.5+sc*0.5))),itemStyle:{color:'#0077B6',borderRadius:[3,3,0,0]},barWidth:'30%'},
      {name:'日均运行时长',type:'line',yAxisIndex:1,data:[8.5,6.2,5.8,4.5,5.0,7.2].map(v=>+(v*(0.6+sc*0.4)).toFixed(1)),smooth:true,lineStyle:{width:2,color:'#F77F00'},itemStyle:{color:'#F77F00'}},
    ],
  }), [sub]);
  const sceneEmission = [
    ['干线物流',320,8.5,12.8,'国四/国五为主','长距离高速行驶，排放相对稳定'],
    ['城际配送',180,6.2,9.5,'国三/国四混合','中等距离，频繁停靠'],
    ['城市配送',85,5.8,15.2,'国三为主','低速频繁启停，冷启动排放高'],
    ['港口短倒',45,4.5,18.5,'国三为主','怠速占比高，排放强度大'],
    ['渣土运输',65,5.0,16.8,'国三/国四','重载爬坡多，DPF再生不充分'],
    ['冷链运输',210,7.2,11.2,'国五/国六','制冷机组额外排放'],
  ];
  return (
    <div className="space-y-4 h-full overflow-y-auto pb-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-lg shadow-sm p-3 h-80"><div ref={pieRef} style={{width:'100%',height:'100%'}}/></div>
        <div className="bg-white rounded-lg shadow-sm p-3 h-80"><div ref={barRef} style={{width:'100%',height:'100%'}}/></div>
      </div>
      <div className="bg-white rounded-lg shadow-sm">
        <DataTable title="各场景排放特征分析" columns={['使用场景','日均里程(km)','日均运行(h)','NOx因子(g/kWh)','主要排放标准','排放特征']} data={sceneEmission} />
      </div>
    </div>
  );
}

// ============ 车辆OD分析 ============
function ODAnalysisPage({ sub }) {
  const sc = getScale(sub || 'motor-vehicle');
  const flowRef = useRef(null); const distRef = useRef(null);
  const odPairs = [
    ['上海→苏州',Math.round(8520*sc)],['上海→杭州',Math.round(7230*sc)],['南京→合肥',Math.round(5860*sc)],['苏州→无锡',Math.round(5120*sc)],['杭州→宁波',Math.round(4850*sc)],
    ['上海→南京',Math.round(4520*sc)],['常州→无锡',Math.round(3680*sc)],['合肥→南京',Math.round(3250*sc)],['温州→杭州',Math.round(2980*sc)],['嘉兴→上海',Math.round(2750*sc)],
  ];
  useChart(flowRef, () => ({
    title:{text:'OD流量TOP10',left:'center',top:5,textStyle:{fontSize:14,fontWeight:600,fontFamily:'Noto Serif SC'}},
    tooltip:{trigger:'axis'},grid:{left:'22%',right:'10%',bottom:'8%',top:'18%'},
    yAxis:{type:'category',data:odPairs.map(p=>p[0]).reverse(),axisLabel:{fontSize:10}},
    xAxis:{type:'value',name:'日均车次',splitLine:{lineStyle:{type:'dashed'}}},
    series:[{type:'bar',data:odPairs.map(p=>p[1]).reverse(),
      itemStyle:{color:new echarts.graphic.LinearGradient(0,0,1,0,[{offset:0,color:'#0077B6'},{offset:1,color:'#00B4D8'}]),borderRadius:[0,4,4,0]},
      barWidth:'50%',label:{show:true,position:'right',formatter:'{c}',fontSize:10}}],
  }), [sub]);
  useChart(distRef, () => ({
    title:{text:'OD运输距离分布',left:'center',top:5,textStyle:{fontSize:14,fontWeight:600,fontFamily:'Noto Serif SC'}},
    tooltip:{trigger:'axis',axisPointer:{type:'shadow'}},grid:{left:'10%',right:'5%',bottom:'12%',top:'18%'},
    xAxis:{type:'category',data:['<50km','50-100','100-200','200-500','500-1000','>1000km']},
    yAxis:{type:'value',name:'占比(%)',splitLine:{lineStyle:{type:'dashed'}}},
    series:[{type:'bar',data:[15,22,28,20,10,5],
      itemStyle:{color:(p)=>['#90E0EF','#00B4D8','#0077B6','#023E8A','#03045E','#1B263B'][p.dataIndex],borderRadius:[4,4,0,0]},
      barWidth:'50%',label:{show:true,position:'top',formatter:'{c}%',fontSize:10}}],
  }), [sub]);
  const crossRegion = [
    ['沪苏','上海','江苏',Math.round(12350*sc),'+3.2%'],['沪浙','上海','浙江',Math.round(8720*sc),'+5.1%'],['苏浙','江苏','浙江',Math.round(6580*sc),'-1.8%'],
    ['沪皖','上海','安徽',Math.round(4230*sc),'+8.5%'],['苏皖','江苏','安徽',Math.round(3850*sc),'+2.1%'],['浙皖','浙江','安徽',Math.round(2180*sc),'+4.3%'],
  ];
  return (
    <div className="space-y-4 h-full overflow-y-auto pb-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-lg shadow-sm p-3 h-80"><div ref={flowRef} style={{width:'100%',height:'100%'}}/></div>
        <div className="bg-white rounded-lg shadow-sm p-3 h-80"><div ref={distRef} style={{width:'100%',height:'100%'}}/></div>
      </div>
      <div className="bg-white rounded-lg shadow-sm">
        <DataTable title="跨区域流量统计" columns={['通道名称','起点区域','终点区域','日均车次','同比变化']} data={crossRegion} />
      </div>
    </div>
  );
}

// ============ 车辆运行网格分析 ============
function GridAnalysisPage({ sub }) {
  const sc = getScale(sub || 'motor-vehicle');
  const rng = createRng(`grid-${sub}`);
  const heatRef = useRef(null); const rankRef = useRef(null);
  const hours = Array.from({length:24},(_,i)=>`${i}:00`);
  const areas = ['浦东新区','闵行区','宝山区','嘉定区','松江区','青浦区','奉贤区','金山区'];
  const heatData = [];
  areas.forEach((_,ai) => hours.forEach((_,hi) => {
    let base = 30; if (hi>=7&&hi<=9||hi>=17&&hi<=19) base=80; if (hi>=11&&hi<=13) base=55;
    base *= (1-ai*0.08); heatData.push([hi,ai,Math.floor(base*sc+rng()*20*sc)]);
  }));
  useChart(heatRef, () => ({
    title:{text:'网格活跃度热力图 (小时×区域)',left:'center',top:5,textStyle:{fontSize:14,fontWeight:600,fontFamily:'Noto Serif SC'}},
    tooltip:{formatter:(p)=>`${areas[p.data[1]]} ${hours[p.data[0]]}<br/>活跃车辆: ${p.data[2]}辆`},
    grid:{left:'15%',right:'12%',bottom:'12%',top:'15%'},
    xAxis:{type:'category',data:hours,splitArea:{show:true},axisLabel:{fontSize:9}},
    yAxis:{type:'category',data:areas,splitArea:{show:true},axisLabel:{fontSize:10}},
    visualMap:{min:0,max:100,calculable:true,orient:'vertical',right:'2%',top:'center',
      inRange:{color:['#eef2ff','#c7d2fe','#818cf8','#4f46e5','#312e81']}},
    series:[{type:'heatmap',data:heatData,label:{show:false},emphasis:{itemStyle:{shadowBlur:10,shadowColor:'rgba(0,0,0,0.5)'}}}],
  }), [sub]);
  useChart(rankRef, () => ({
    title:{text:'热点网格排名(日均活跃车辆)',left:'center',top:5,textStyle:{fontSize:14,fontWeight:600,fontFamily:'Noto Serif SC'}},
    tooltip:{trigger:'axis'},grid:{left:'20%',right:'10%',bottom:'8%',top:'18%'},
    yAxis:{type:'category',data:['外高桥保税区','洋山港区','浦东机场','虹桥枢纽','嘉定汽车城','松江工业区','宝山钢铁区','青浦物流园'].reverse()},
    xAxis:{type:'value',name:'日均活跃车辆',splitLine:{lineStyle:{type:'dashed'}}},
    series:[{type:'bar',data:[1850,1620,1480,1350,1120,980,860,750].map(v=>Math.round(v*sc)).reverse(),
      itemStyle:{color:new echarts.graphic.LinearGradient(0,0,1,0,[{offset:0,color:'#4f46e5'},{offset:1,color:'#818cf8'}]),borderRadius:[0,4,4,0]},
      barWidth:'50%',label:{show:true,position:'right',formatter:'{c}',fontSize:10}}],
  }), [sub]);
  const gridStats = [
    ['外高桥保税区','浦东新区',Math.round(1850*sc),+(12.5*sc).toFixed(1),+(8.2*sc).toFixed(1),'集卡运输为主'],
    ['洋山港区','浦东新区',Math.round(1620*sc),+(15.8*sc).toFixed(1),+(9.1*sc).toFixed(1),'港口短倒+集卡'],
    ['浦东机场','浦东新区',Math.round(1480*sc),+(8.3*sc).toFixed(1),+(6.5*sc).toFixed(1),'地面保障+货运'],
    ['虹桥枢纽','闵行区',Math.round(1350*sc),+(6.2*sc).toFixed(1),+(5.8*sc).toFixed(1),'快递物流集散'],
    ['嘉定汽车城','嘉定区',Math.round(1120*sc),+(9.5*sc).toFixed(1),+(7.2*sc).toFixed(1),'汽车物流'],
    ['松江工业区','松江区',Math.round(980*sc),+(11.2*sc).toFixed(1),+(8.8*sc).toFixed(1),'渣土+建材运输'],
  ];
  return (
    <div className="space-y-4 h-full overflow-y-auto pb-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-lg shadow-sm p-3 h-80"><div ref={heatRef} style={{width:'100%',height:'100%'}}/></div>
        <div className="bg-white rounded-lg shadow-sm p-3 h-80"><div ref={rankRef} style={{width:'100%',height:'100%'}}/></div>
      </div>
      <div className="bg-white rounded-lg shadow-sm">
        <DataTable title="热点网格详细信息" columns={['网格名称','所属区域','日均活跃(辆)','NOx排放(kg/d)','PM排放(kg/d)','主要业态']} data={gridStats} />
      </div>
    </div>
  );
}

// ============ 主页面 ============

export default function SmartScenePage() {
  const { activeSubModule } = useOutletContext() || {};
  const currentSub = activeSubModule || 'motor-vehicle';
  const currentSceneMenu = getSmartSceneMenu(currentSub);
  const techLabels = smartSceneTechLabels[currentSub] || smartSceneTechLabels['motor-vehicle'];
  const [activeMenu, setActiveMenu] = useState('emission-management');
  const [activeChild, setActiveChild] = useState('scr-analysis');
  const [activeAnalysisTab, setActiveAnalysisTab] = useState('nox-emission-factor');
  const [featureProblemMode, setFeatureProblemMode] = useState('feature');
  const [activeSubTab, setActiveSubTab] = useState(techLabels.subTabsShort[0] || '车辆品牌');
  const [filters, setFilters] = useState({ region: '全国', province: '', city: '', district: '', yearRange: '近5年' });

  // 获取当前 Tab 的显示名称
  const getTabDisplayName = (tabId, originalName) => techLabels.tabOverrides[tabId] || originalName;

  // 初始 Tab 名称
  const initMenuName = currentSceneMenu[0]?.name || '排放管理';
  const initChildName = currentSceneMenu[0]?.children?.[0]?.name || 'SCR异常运行分析';
  const [openTabs, setOpenTabs] = useState([
    { id: 'emission-management-scr-analysis', name: `${initMenuName} - ${initChildName}`, menuId: 'emission-management', childId: 'scr-analysis', active: true },
  ]);

  const getIconComponent = (iconName) => SmartSceneIcons[iconName];

  // 判断当前是否显示特征/问题切换
  const shouldShowFeatureProblem = () => {
    if (activeChild === 'scr-analysis') {
      return scrAnalysisTabs.find(t => t.id === activeAnalysisTab)?.hasFeatureProblem || false;
    }
    if (activeChild === 'dpf-analysis') return dpfConfig.hasFeatureProblem;
    return false;
  };

  // 判断是否显示子页签 — 使用交通源适配的标签
  const getSubTabs = () => {
    if (activeChild === 'scr-analysis') {
      const tab = scrAnalysisTabs.find(t => t.id === activeAnalysisTab);
      if (tab?.hasSubTabs) {
        if (tab.hasFeatureProblem && featureProblemMode === 'problem') return [];
        // 用当前交通源的 subTabs 替换默认的
        return tab.id === 'nox-map' ? techLabels.subTabs : techLabels.subTabsShort;
      }
    }
    if (activeChild === 'dpf-analysis' && featureProblemMode === 'feature') {
      return techLabels.subTabsShort;
    }
    return [];
  };

  const showFeatureProblem = shouldShowFeatureProblem();
  const subTabs = getSubTabs();

  // 菜单选择
  const handleMenuSelect = (parentId, childId) => {
    setActiveMenu(parentId);
    if (childId) {
      setActiveChild(childId);
      if (childId === 'scr-analysis') setActiveAnalysisTab('nox-emission-factor');
      setFeatureProblemMode('feature');
      setActiveSubTab(techLabels.subTabsShort[0] || '车辆品牌');
    } else {
      setActiveChild(null);
    }
    const menuItem = currentSceneMenu.find(m => m.id === parentId);
    const childItem = menuItem?.children?.find(c => c.id === childId);
    const tabId = childId ? `${parentId}-${childId}` : parentId;
    const tabName = childItem ? `${menuItem.name} - ${childItem.name}` : menuItem?.name || '';
    if (!openTabs.find(t => t.id === tabId)) {
      setOpenTabs(prev => [...prev.map(t => ({ ...t, active: false })), { id: tabId, name: tabName, menuId: parentId, childId, active: true }]);
    } else {
      setOpenTabs(prev => prev.map(t => ({ ...t, active: t.id === tabId })));
    }
  };

  const closeTab = (tabId, e) => {
    e.stopPropagation();
    setOpenTabs(prev => {
      const newTabs = prev.filter(t => t.id !== tabId);
      if (newTabs.length > 0 && prev.find(t => t.id === tabId)?.active) {
        newTabs[newTabs.length - 1].active = true;
        const last = newTabs[newTabs.length - 1];
        setActiveMenu(last.menuId);
        setActiveChild(last.childId || null);
      }
      return newTabs;
    });
  };

  const switchTab = (tabId) => {
    setOpenTabs(prev => prev.map(t => ({ ...t, active: t.id === tabId })));
    const tab = openTabs.find(t => t.id === tabId);
    if (tab) { setActiveMenu(tab.menuId); setActiveChild(tab.childId || null); }
  };

  // 内容渲染
  const entityLabel = subModuleLabels[currentSub] || '车辆';
  const renderContent = () => {
    if (activeChild === 'scr-analysis') {
      switch (activeAnalysisTab) {
        case 'nox-emission-factor': return <NoxEmissionFactorPage labels={techLabels} />;
        case 'nox-conversion': return <NoxConversionPage mode={featureProblemMode} labels={techLabels} />;
        case 'nox-map': return <NoxMapPage activeSubTab={activeSubTab} labels={techLabels} />;
        case 'nox-distribution': return <NoxDistributionPage mode={featureProblemMode} activeSubTab={activeSubTab} labels={techLabels} />;
        case 'urea-consumption': return <UreaConsumptionPage mode={featureProblemMode} activeSubTab={activeSubTab} labels={techLabels} />;
        case 'dtc': return <DTCPage labels={techLabels} />;
      }
    }
    if (activeChild === 'dpf-analysis') {
      return featureProblemMode === 'feature'
        ? <DPFFeaturePage activeSubTab={activeSubTab} labels={techLabels} />
        : <DPFProblemPage labels={techLabels} />;
    }
    if (activeChild === 'fault-analysis') return <FaultAnalysisPage sub={currentSub} />;
    if (activeChild === 'high-emission') return <HighEmissionPage sub={currentSub} />;
    if (activeChild === 'clean-vehicle') return <CleanVehiclePage sub={currentSub} />;
    if (activeMenu === 'usage-scene') return <UsageScenePage sub={currentSub} />;
    if (activeMenu === 'od-analysis') return <ODAnalysisPage sub={currentSub} />;
    if (activeMenu === 'grid-analysis') return <GridAnalysisPage sub={currentSub} />;
    return null;
  };

  const handleAnalysisTabChange = (tabId) => {
    setActiveAnalysisTab(tabId);
    setFeatureProblemMode('feature');
    const tab = scrAnalysisTabs.find(t => t.id === tabId);
    if (tab?.hasSubTabs) {
      const subs = tab.id === 'nox-map' ? techLabels.subTabs : techLabels.subTabsShort;
      setActiveSubTab(subs[0] || techLabels.subTabsShort[0]);
    }
  };

  return (
    <div className="flex h-full bg-gray-100 overflow-hidden">
      <Sidebar menuItems={currentSceneMenu} getIcon={getIconComponent} activeMenu={activeChild || activeMenu} onMenuSelect={handleMenuSelect} />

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

        {/* 筛选器 + Tab 切换 */}
        <div className="bg-white border-b px-4 py-3 flex-shrink-0">
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <RegionFilter filters={filters} onFilterChange={setFilters} />
            <SourceTypeBadge activeSubModule={activeSubModule} />
            <span className="text-xs text-gray-500 ml-2">时间范围：</span>
            <YearRangeDropdown value={filters.yearRange} onChange={(val) => setFilters(f => ({ ...f, yearRange: val }))} />
            <div className="ml-auto flex items-center gap-2">
              <span className="text-[10px] text-gray-400">数据更新：{new Date().toLocaleDateString('zh-CN')} {new Date().getHours().toString().padStart(2,'0')}:00</span>
              <button className="px-4 py-1 text-white rounded text-sm font-medium" style={{ background: 'var(--theme-btn-bg)' }}>查询</button>
            </div>
          </div>

          {/* SCR/排放治理技术 分析 Tab */}
          {activeChild === 'scr-analysis' && (
            <div className="flex items-center gap-1 border-t pt-3">
              {scrAnalysisTabs.map(tab => (
                <button key={tab.id} onClick={() => handleAnalysisTabChange(tab.id)}
                  className={`px-4 py-1.5 rounded text-sm font-medium transition-colors ${activeAnalysisTab === tab.id ? 'text-white' : 'bg-gray-100 text-black hover:bg-gray-200'}`}
                  style={{ background: activeAnalysisTab === tab.id ? 'var(--theme-btn-bg)' : '' }}
                >{getTabDisplayName(tab.id, tab.name)}</button>
              ))}
            </div>
          )}

          {/* 子页签 */}
          {subTabs.length > 0 && (
            <div className="flex items-center gap-1 mt-3 pt-3 border-t">
              {subTabs.map(st => (
                <button key={st} onClick={() => setActiveSubTab(st)}
                  className={`sub-page-btn ${activeSubTab === st ? 'active' : ''}`}
                >{st}</button>
              ))}
            </div>
          )}
        </div>

        {/* 内容区 */}
        <div className="flex-1 overflow-hidden flex">
          {showFeatureProblem && (
            <div className="feature-problem-container">
              <button className={`feature-problem-btn ${featureProblemMode === 'feature' ? 'active' : ''}`} onClick={() => setFeatureProblemMode('feature')}>特征</button>
              <button className={`feature-problem-btn ${featureProblemMode === 'problem' ? 'active' : ''}`} onClick={() => setFeatureProblemMode('problem')}>问题</button>
            </div>
          )}
          <div className="flex-1 p-4 bg-gray-50 overflow-auto">
            <div className="h-full animate-fadeIn">{renderContent()}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
