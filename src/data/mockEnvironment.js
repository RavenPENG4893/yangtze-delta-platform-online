import { createRng } from '@/utils/subModuleData';

const Y = ['2018','2019','2020','2021','2022','2023','2024','2025'];
let _rng = createRng('environment');
const r = (b, p=0.08) => +(b*(1+(_rng()-0.5)*2*p)).toFixed(1);
export function mockEnvOverview() {
  _rng = createRng('envOverview');
  return {
    kpi: { pm25: r(25), o3: r(152), mobile_pm25_ratio: r(27), mobile_nox_ratio: r(58) },
    trend: { years: Y, pm25: Y.map((_,i) => r(38-i*1.8)), o3: Y.map((_,i) => r(145+i*2.5)), mobile_emission: Y.map((_,i) => Math.round(r(12000-i*450))) },
    source_pie: [{name:'移动源',value:28},{name:'工业源',value:32},{name:'扬尘源',value:18},{name:'生活源',value:12},{name:'其他',value:10}],
    city_ranking: [['上海',25,88,30],['杭州',26,86,28],['苏州',27,85,27],['南京',28,83,26],['宁波',29,82,25],['合肥',33,78,22]].map(([c,pm,gd,mr]) => ({city:c,pm25:r(pm),good_day_pct:r(gd),mobile_ratio:r(mr)})).sort((a,b)=>a.pm25-b.pm25),
  };
}
export function mockSourceContribution() {
  _rng = createRng('sourceContribution');
  return {
    sub_source: { years: Y, series: ['重型柴油车','轻型汽油车','非道路机械','船舶','其他移动源'].map((n,j)=>({name:n,data:Y.map((_,i)=>Math.round(r((60-j*12)*(1-i*0.02))))})), yAxisLabel:'NOx排放量(吨)' },
    waterfall: [{name:'总排放',value:12800},{name:'淘汰国三',value:-3200},{name:'淘汰国四',value:-1800},{name:'新能源替代',value:-1500},{name:'油品升级',value:-800},{name:'理想状态',value:5500}],
    time_space: { xData: Array.from({length:24},(_,i)=>String(i)), yData: Array.from({length:12},(_,i)=>`${i+1}月`),
      data: Array.from({length:12},(_, m)=>Array.from({length:24},(_,h)=>[h,m,Math.round(r(50*((h>=7&&h<=9||h>=17&&h<=19)?1.8:1)*(m>=5&&m<=8?1.3:1),0.15))])).flat() },
  };
}
export function mockScenarioAssessment() {
  _rng = createRng('scenarioAssessment');
  return { base:{pm25:30.2,o3:152,nox:12800,pm:680}, scenario:{nox:12800,pm:680,pm25_improve:0,o3_improve:0,nox_cut_pct:0,pm_cut_pct:0},
    cost_benefit:[{measure:'淘汰国三',cost_per_ton_nox:2.5},{measure:'淘汰国四',cost_per_ton_nox:4.2},{measure:'新能源替代',cost_per_ton_nox:6.8},{measure:'油品升级',cost_per_ton_nox:3.5}] };
}
export function mockCompliance() {
  _rng = createRng('compliance');
  const levels = ['优','良','轻度','中度','重度'];
  const colors = ['#10B981','#84CC16','#FBBF24','#F97316','#DC2626'];
  const cal = [];
  for(let m=1;m<=12;m++) for(let d=1;d<=28;d++){const li=_rng()<0.25?0:_rng()<0.65?1:_rng()<0.85?2:_rng()<0.95?3:4;cal.push({month:m,day:d,aqi:[35,75,125,175,250][li]+Math.floor(_rng()*20),level:levels[li],color:colors[li]});}
  return {
    good_rate: { months: Array.from({length:12},(_,i)=>`${i+1}月`), data: Array.from({length:12},(_,i)=>r(75+i*1.5+(i>5?5:0),0.05)) },
    calendar: cal,
    gap_table: { columns:['城市','当前PM2.5','目标值','差距','管控后差距'],
      data: [['上海',28,25],['南京',32,30],['苏州',30,30],['杭州',29,25],['宁波',33,30],['合肥',36,30]].map(([c,base,tgt])=>{const cur=r(base);return{city:c,current_pm25:cur,target:tgt,gap:Math.max(+(cur-tgt).toFixed(1),0),if_managed:Math.max(+(cur-tgt-r(3)).toFixed(1),0)};}) },
  };
}
