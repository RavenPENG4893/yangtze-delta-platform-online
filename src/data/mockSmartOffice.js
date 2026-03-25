import { createRng } from '@/utils/subModuleData';

const USERS = ['张伟','李明','王芳','赵刚','刘洋','陈静','杨磊','周华'];
const MODULES = ['数字交通','碳污表征','环境评估','智慧场景','线索推送'];
let _rng = createRng('smartOffice');
const pick = a => a[Math.floor(_rng()*a.length)];
const rand = (a,b) => Math.floor(_rng()*(b-a+1))+a;
const _now = new Date();
const _fmtDay = (daysAgo) => { const d = new Date(Date.now() - daysAgo * 86400000); return d.toISOString().slice(0, 10); };
const _fmtDateTime = (daysAgo, h, m) => `${_fmtDay(daysAgo)} ${h}:${m}`;

export function mockWorkbench() {
  _rng = createRng('workbench');
  return {
    user: '张伟',
    pending: { clues: rand(3,12), approvals: rand(0,5), tasks: rand(2,8), milestones: rand(0,3) },
    activities: Array.from({length:10},(_,i)=>({
      time: _fmtDateTime(i, rand(8,22), rand(10,59)),
      user: pick(USERS), action: pick([`提交了${pick(MODULES)}分析报告`,`处理了线索CLU-${rand(1000,9999)}`,`完成了数据导出审批`,`更新了排放数据表`,`创建了新任务`]),
    })),
  };
}
export function mockTaskList() {
  _rng = createRng('taskList');
  const titles = ['完成2024Q3长三角柴油车排放清单','上海地区国三车淘汰效果评估','更新非道路机械排放因子数据库','编制2024年度移动源排放报告','船舶排放监测数据清洗','碳污协同分析模型优化','线索推送规则调优','新能源车渗透率预测模型','DPF检测数据质量审核','环境评估情景模拟器功能测试','京津冀地区数据对接','重点企业排放画像报告'];
  const statuses = ['待分配','进行中','待审核','已完成'];
  const tasks = titles.map((t,i)=>{const s=pick(statuses);return{id:i+1,title:t,assignee:pick(USERS),priority:pick(['紧急','高','中','低']),status:s,module:pick(MODULES),due_date:_fmtDay(-rand(3,20)),overdue:_rng()>0.8&&s!=='已完成',comments:rand(0,8),created_at:_fmtDay(rand(10,40))};});
  return { tasks, total: tasks.length, by_status: statuses.reduce((o,s)=>{o[s]=tasks.filter(t=>t.status===s).length;return o;},{}) };
}
export function mockDataManagement() {
  _rng = createRng('dataManagement');
  return {
    overview: [{name:'车辆数据',count:rand(850000,1200000),updated:`${_fmtDay(0)} 08:30`},{name:'排放数据',count:rand(5000000,8000000),updated:`${_fmtDay(0)} 06:15`},{name:'活动数据',count:rand(12000000,20000000),updated:`${_fmtDay(0)} 02:00`}],
    completeness: +(92+_rng()*6).toFixed(1),
    import_logs: Array.from({length:10},(_,i)=>({time:_fmtDateTime(i, rand(6,18), rand(10,59)),operator:pick(USERS),table:pick(['车辆信息表','排放数据表','活动水平表','企业信息表']),count:rand(1000,50000),status:_rng()>0.1?'成功':'部分失败',note:''})),
    quality_issues: [{table:'车辆信息表',issue:'VIN码缺失',count:rand(10,80)},{table:'排放数据表',issue:'NOx浓度异常值',count:rand(5,40)},{table:'活动水平表',issue:'里程为负数',count:rand(2,20)},{table:'企业信息表',issue:'行业类型为空',count:rand(3,15)}],
  };
}
export function mockNotifications() {
  _rng = createRng('notifications');
  const msgs = [
    {category:'system',category_name:'系统通知',message:'数据更新完成：排放数据表新增52,000条记录'},
    {category:'system',category_name:'系统通知',message:'系统将于今晚22:00进行维护升级'},
    {category:'clue',category_name:'线索通知',message:'新增12条高危线索待分配'},
    {category:'clue',category_name:'线索通知',message:`线索CLU-${_fmtDay(3).replace(/-/g,'')}-0023处理超时提醒`},
    {category:'task',category_name:'任务通知',message:'任务「编制年度报告」已分配给您'},
    {category:'task',category_name:'任务通知',message:'任务「数据清洗」截止日期还剩2天'},
    {category:'approval',category_name:'审批通知',message:'张伟提交了数据导出申请待审批'},
    {category:'approval',category_name:'审批通知',message:'环境评估报告已通过最终审批'},
  ].map((m,i)=>({...m,id:1000+i,time:_fmtDateTime(rand(0,5), rand(8,22), rand(10,59)),read:_rng()>0.4,pinned:_rng()>0.85}));
  return { notifications: msgs.sort((a,b)=>b.time.localeCompare(a.time)), unread_count: msgs.filter(n=>!n.read).length };
}
export function mockSystemLogs() {
  _rng = createRng('systemLogs');
  const actions = ['登录系统','查看数字交通模块','导出排放数据','修改预警规则','处理线索','生成评估报告','查看碳污表征','登出系统'];
  return { logs: Array.from({length:20},(_,i)=>({id:1000+i,time:`${_fmtDay(Math.floor(i/5))} ${rand(8,22)}:${rand(10,59)}:${rand(10,59)}`,user:pick(USERS),action:pick(actions),ip:`10.${rand(0,255)}.${rand(0,255)}.${rand(1,254)}`,detail:''})), total:100, page:1 };
}
