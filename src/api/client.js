/**
 * API 客户端
 * 所有后端接口调用统一走这里
 * 开发阶段：如果后端未启动，自动降级到前端模拟数据
 */

const BASE_URL = '/api';

async function request(path, params = {}) {
  const url = new URL(path, window.location.origin);
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '') {
      url.searchParams.set(key, val);
    }
  });

  try {
    const res = await fetch(url.toString());
    if (!res.ok) throw new Error(`API ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn(`[API] ${path} 请求失败，降级到前端模拟数据:`, err.message);
    return null; // 返回null，调用方检测到null后使用本地数据
  }
}

// ============ 数字交通 API ============

/** 车队结构柱状图 */
export async function fetchFleetStructure({ dimension, fuelCategory, region, yearRange }) {
  return request(`${BASE_URL}/fleet/structure`, {
    dimension, fuel_category: fuelCategory, region, year_range: yearRange,
  });
}

/** 活动水平折线图 */
export async function fetchFleetActivity({ dimension, fuelCategory, granularity, dataMode, region }) {
  return request(`${BASE_URL}/fleet/activity`, {
    dimension, fuel_category: fuelCategory, granularity, data_mode: dataMode, region,
  });
}

/** 企业排名 */
export async function fetchEnterpriseRanking(top = 20) {
  return request(`${BASE_URL}/enterprise/ranking`, { top });
}

/** 区域级联数据 */
export async function fetchRegionCascade() {
  return request(`${BASE_URL}/regions/cascade`);
}

// ============ 智慧场景 API ============

/** NOx排放因子箱线图 */
export async function fetchNoxFactorBoxplot(axisType = 'vehicle') {
  return request(`${BASE_URL}/scene/scr/nox-factor/boxplot`, { axis_type: axisType });
}

/** NOx排放因子趋势 */
export async function fetchNoxFactorTrend(axisType = 'vehicle') {
  return request(`${BASE_URL}/scene/scr/nox-factor/trend`, { axis_type: axisType });
}

/** NOx转化率箱线图 */
export async function fetchNoxConversionBoxplot(axisType = 'vehicle') {
  return request(`${BASE_URL}/scene/scr/nox-conversion/boxplot`, { axis_type: axisType });
}

/** NOx转化率趋势 */
export async function fetchNoxConversionTrend(axisType = 'vehicle') {
  return request(`${BASE_URL}/scene/scr/nox-conversion/trend`, { axis_type: axisType });
}

/** NOx MAP热力图 */
export async function fetchNoxMap(subTab = '车辆品牌') {
  return request(`${BASE_URL}/scene/scr/nox-map`, { sub_tab: subTab });
}

/** NOx分布 */
export async function fetchNoxDistribution(subTab, mode = 'feature') {
  return request(`${BASE_URL}/scene/scr/nox-distribution`, { sub_tab: subTab, mode });
}

/** 尿素消耗 */
export async function fetchUreaConsumption(subTab, mode = 'feature') {
  return request(`${BASE_URL}/scene/scr/urea-consumption`, { sub_tab: subTab, mode });
}

/** DPF特征 */
export async function fetchDpfFeature(subTab = '车辆品牌') {
  return request(`${BASE_URL}/scene/dpf/feature`, { sub_tab: subTab });
}

/** DPF问题 */
export async function fetchDpfProblem() {
  return request(`${BASE_URL}/scene/dpf/problem`);
}

// ============ 碳污表征 API ============

/** 碳污总览 */
export async function fetchCarbonOverview(region = '长三角') {
  return request(`${BASE_URL}/carbon/overview`, { region });
}

/** 碳排放分析 */
export async function fetchCarbonAnalysis(dimension = 'emission_standard', region = '长三角') {
  return request(`${BASE_URL}/carbon/analysis`, { dimension, region });
}

/** 污染物排放分析 */
export async function fetchPollutionAnalysis(dimension = 'emission_standard', region = '长三角') {
  return request(`${BASE_URL}/carbon/pollution`, { dimension, region });
}

/** 协同分析 */
export async function fetchSynergyAnalysis(region = '长三角') {
  return request(`${BASE_URL}/carbon/synergy`, { region });
}

// ============ 线索推送 API ============

/** 线索总览 */
export async function fetchClueOverview() {
  return request(`${BASE_URL}/clue/overview`);
}

/** 线索列表 */
export async function fetchClueList({ clueType, severity, status, region, page = 1, pageSize = 20 } = {}) {
  return request(`${BASE_URL}/clue/list`, {
    clue_type: clueType, severity, status, region, page, page_size: pageSize,
  });
}

/** 线索详情 */
export async function fetchClueDetail(clueId) {
  return request(`${BASE_URL}/clue/detail/${clueId}`);
}

/** 预警规则 */
export async function fetchClueRules() {
  return request(`${BASE_URL}/clue/rules`);
}

/** 执法效果统计 */
export async function fetchEnforcementStats() {
  return request(`${BASE_URL}/clue/enforcement`);
}

// ============ 环境评估 API ============
export async function fetchEnvOverview(region = '长三角') { return request(`${BASE_URL}/environment/overview`, { region }); }
export async function fetchSourceContribution(region = '长三角') { return request(`${BASE_URL}/environment/source-contribution`, { region }); }
export async function fetchScenarioAssessment(params = {}) { return request(`${BASE_URL}/environment/scenario`, params); }
export async function fetchCompliance(region = '长三角') { return request(`${BASE_URL}/environment/compliance`, { region }); }

// ============ 智能办公 API ============
export async function fetchWorkbench(user = '张伟') { return request(`${BASE_URL}/office/workbench`, { user }); }
export async function fetchTaskList(status) { return request(`${BASE_URL}/office/tasks`, { status: status || undefined }); }
export async function fetchDataManagement() { return request(`${BASE_URL}/office/data`); }
export async function fetchNotifications() { return request(`${BASE_URL}/office/notifications`); }
export async function fetchSystemLogs(page = 1) { return request(`${BASE_URL}/office/logs`, { page }); }
