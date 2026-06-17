export type DowntimeCategory = '机械故障' | '电气故障' | '液压故障' | '控制系统' | '天气原因' | '计划检修' | '外部电网' | '其他原因';

export interface DailyGeneration {
  date: string;
  dayOfWeek: string;
  actualGeneration: number;
  targetGeneration: number;
  completionRate: number;
  availableHours: number;
  downtimeHours: number;
  downtimeReasons: Record<DowntimeCategory, number>;
  avgWindSpeed: number;
  peakPower: number;
  avgPower: number;
  totalCapacity: number;
  capacityFactor: number;
  weatherLevel: '优' | '良' | '一般' | '较差';
}

export interface MonthlyGeneration {
  month: string;
  year: number;
  monthNum: number;
  actualGeneration: number;
  targetGeneration: number;
  completionRate: number;
  availableHours: number;
  downtimeHours: number;
  onGridRate: number;
  totalHours: number;
  peakPower: number;
  avgWindSpeed: number;
  capacityFactor: number;
  turbineCount: number;
  downtimeAnalysis: Record<DowntimeCategory, number>;
  unitGeneration: {
    turbineCode: string;
    generation: number;
    hours: number;
  }[];
}

export interface DowntimeStat {
  category: DowntimeCategory;
  totalHours: number;
  percentage: number;
  count: number;
  description: string;
}

export interface StatisticsSummary {
  last30DaysGeneration: number;
  last30DaysTarget: number;
  last30DaysCompletion: number;
  totalCapacity: number;
  avgCapacityFactor: number;
  totalAvailableHours: number;
  totalDowntimeHours: number;
  availabilityRate: number;
  last12MonthsGeneration: number;
  last12MonthsTarget: number;
  yearlyCompletion: number;
  yoyGrowth: number;
  totalTurbines: number;
  runningTurbines: number;
  faultTurbines: number;
  maintenanceTurbines: number;
}

const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
const TOTAL_CAPACITY = 126.25;
const TURBINE_COUNT = 15;

function seasonalFactor(month: number): number {
  const factors = [1.1, 1.05, 1.0, 0.9, 0.85, 0.82, 0.8, 0.85, 0.92, 1.0, 1.08, 1.15];
  return factors[month - 1];
}

function generateDailyData(): DailyGeneration[] {
  const data: DailyGeneration[] = [];
  const endDate = new Date(2026, 5, 17);

  for (let i = 29; i >= 0; i--) {
    const d = new Date(endDate);
    d.setDate(d.getDate() - i);
    const date = d.toISOString().split('T')[0];
    const dayOfWeek = weekDays[d.getDay()];
    const month = d.getMonth() + 1;
    const sf = seasonalFactor(month);
    const weekendFactor = [0, 6].includes(d.getDay()) ? 0.98 : 1.0;
    const dailyWindFactor = 0.75 + Math.random() * 0.5;
    const weatherImpact = Math.random() > 0.85 ? 0.6 + Math.random() * 0.25 : 1;

    const baseDaily = TOTAL_CAPACITY * 20 * sf * weekendFactor * dailyWindFactor * weatherImpact;
    const actual = +(baseDaily * (0.88 + Math.random() * 0.18)).toFixed(2);
    const target = +(baseDaily * (1.0 + Math.random() * 0.08)).toFixed(2);

    const downtimeTotal = +(24 - (22 + Math.random() * 2 - Math.random() * 0.5)).toFixed(1);
    const avail = +(24 - downtimeTotal).toFixed(1);

    const mechHours = +(downtimeTotal * (0.12 + Math.random() * 0.18)).toFixed(1);
    const elecHours = +(downtimeTotal * (0.10 + Math.random() * 0.15)).toFixed(1);
    const hydHours = +(downtimeTotal * (0.05 + Math.random() * 0.10)).toFixed(1);
    const ctrlHours = +(downtimeTotal * (0.05 + Math.random() * 0.10)).toFixed(1);
    const weatherHours = +(downtimeTotal * (0.15 + Math.random() * 0.25)).toFixed(1);
    const maintHours = +(downtimeTotal * (0.08 + Math.random() * 0.15)).toFixed(1);
    const gridHours = +(downtimeTotal * (0.02 + Math.random() * 0.08)).toFixed(1);
    const allocated = mechHours + elecHours + hydHours + ctrlHours + weatherHours + maintHours + gridHours;
    const otherHours = +(Math.max(0, downtimeTotal - allocated)).toFixed(1);

    const wLevels: DailyGeneration['weatherLevel'][] = ['优', '优', '良', '良', '良', '一般', '较差'];
    const avgWind = +(6 + Math.random() * 8 - weatherHours / 4).toFixed(1);

    data.push({
      date,
      dayOfWeek,
      actualGeneration: actual,
      targetGeneration: target,
      completionRate: +((actual / target) * 100).toFixed(1),
      availableHours: avail,
      downtimeHours: downtimeTotal,
      downtimeReasons: {
        '机械故障': mechHours,
        '电气故障': elecHours,
        '液压故障': hydHours,
        '控制系统': ctrlHours,
        '天气原因': weatherHours,
        '计划检修': maintHours,
        '外部电网': gridHours,
        '其他原因': otherHours,
      },
      avgWindSpeed: Math.max(1.5, avgWind),
      peakPower: +(TOTAL_CAPACITY * (0.78 + Math.random() * 0.18)).toFixed(2),
      avgPower: +(actual / 24).toFixed(2),
      totalCapacity: TOTAL_CAPACITY,
      capacityFactor: +((actual / (TOTAL_CAPACITY * 24)) * 100).toFixed(1),
      weatherLevel: wLevels[Math.max(0, Math.min(wLevels.length - 1, Math.round(weatherHours * 2.5)))],
    });
  }
  return data;
}

const DOWNTIME_ORDER: DowntimeCategory[] = ['机械故障', '电气故障', '液压故障', '控制系统', '天气原因', '计划检修', '外部电网', '其他原因'];
const DOWNTIME_DESC: Record<DowntimeCategory, string> = {
  '机械故障': '齿轮箱、轴承、叶片、偏航系统等机械部件故障导致停机',
  '电气故障': '发电机、变流器、变压器、开关柜等电气系统故障',
  '液压故障': '液压站、蓄能器、电磁阀、液压锁等液压系统问题',
  '控制系统': 'PLC、传感器、通讯、SCADA系统等控制相关故障',
  '天气原因': '台风、雷雨、大风、大雾等恶劣天气导致的安全停机',
  '计划检修': '定期维护、预防性检修、升级改造等计划性停机',
  '外部电网': '电网调度、电网故障、电压/频率异常等外部因素',
  '其他原因': '备件不足、人员调配、海事条件等其他因素',
};

function generateMonthlyData(): MonthlyGeneration[] {
  const data: MonthlyGeneration[] = [];
  const endMonth = 6;
  const endYear = 2026;

  for (let i = 11; i >= 0; i--) {
    const totalMonths = endYear * 12 + endMonth - i;
    const year = Math.floor((totalMonths - 1) / 12);
    const month = ((totalMonths - 1) % 12) + 1;
    const sf = seasonalFactor(month);
    const daysInMonth = new Date(year, month, 0).getDate();
    const growthFactor = year >= 2026 ? 1.02 + Math.random() * 0.03 : 1.0;

    const baseMonthly = TOTAL_CAPACITY * daysInMonth * 20 * sf * growthFactor;
    const target = +(baseMonthly * (1.02 + Math.random() * 0.06)).toFixed(2);
    const actual = +(baseMonthly * (0.90 + Math.random() * 0.15)).toFixed(2);
    const completion = +((actual / target) * 100).toFixed(1);

    const totalHours = daysInMonth * 24 * TURBINE_COUNT;
    const availableRatio = 0.92 + Math.random() * 0.06;
    const availableHours = Math.round(totalHours * availableRatio);
    const downtimeHours = totalHours - availableHours;
    const onGridRate = +((availableHours / totalHours) * 100).toFixed(1);

    const weights = [0.18, 0.22, 0.08, 0.08, 0.15, 0.16, 0.06, 0.07];
    const downtimeAnalysis: Record<DowntimeCategory, number> = {} as any;
    DOWNTIME_ORDER.forEach((cat, idx) => {
      const baseH = Math.round(downtimeHours * weights[idx]);
      const variance = Math.round(baseH * (0.6 + Math.random() * 0.8) - baseH);
      downtimeAnalysis[cat] = Math.max(0, baseH + variance);
    });

    const unitGen: MonthlyGeneration['unitGeneration'] = [];
    const avgPerUnit = actual / TURBINE_COUNT;
    for (let t = 0; t < TURBINE_COUNT; t++) {
      const factor = 0.78 + Math.random() * 0.4;
      unitGen.push({
        turbineCode: `WTG-${String(t + 1).padStart(3, '0')}`,
        generation: +(avgPerUnit * factor).toFixed(2),
        hours: Math.round((daysInMonth * 24) * (0.88 + Math.random() * 0.1)),
      });
    }

    data.push({
      month: `${year}-${String(month).padStart(2, '0')}`,
      year,
      monthNum: month,
      actualGeneration: actual,
      targetGeneration: target,
      completionRate: completion,
      availableHours,
      downtimeHours,
      onGridRate,
      totalHours,
      peakPower: +(TOTAL_CAPACITY * (0.82 + Math.random() * 0.15)).toFixed(2),
      avgWindSpeed: +(5.8 + sf * 2.5 + Math.random() * 2).toFixed(1),
      capacityFactor: +((actual / (TOTAL_CAPACITY * daysInMonth * 24)) * 100).toFixed(1),
      turbineCount: TURBINE_COUNT,
      downtimeAnalysis,
      unitGeneration: unitGen,
    });
  }
  return data;
}

export const dailyGeneration: DailyGeneration[] = generateDailyData();
export const monthlyGeneration: MonthlyGeneration[] = generateMonthlyData();

const total30Days = dailyGeneration.reduce((acc, d) => acc + d.actualGeneration, 0);
const target30Days = dailyGeneration.reduce((acc, d) => acc + d.targetGeneration, 0);
const available30 = dailyGeneration.reduce((acc, d) => acc + d.availableHours, 0);
const downtime30 = dailyGeneration.reduce((acc, d) => acc + d.downtimeHours, 0);
const total12M = monthlyGeneration.reduce((acc, m) => acc + m.actualGeneration, 0);
const target12M = monthlyGeneration.reduce((acc, m) => acc + m.targetGeneration, 0);

const totalDowntime30: Record<DowntimeCategory, number> = {} as any;
DOWNTIME_ORDER.forEach(cat => {
  totalDowntime30[cat] = +dailyGeneration.reduce((acc, d) => acc + d.downtimeReasons[cat], 0).toFixed(1);
});
const totalDT30 = downtime30 * TURBINE_COUNT;

export const downtimeStats: DowntimeStat[] = DOWNTIME_ORDER.map(cat => ({
  category: cat,
  totalHours: totalDowntime30[cat],
  percentage: +((totalDowntime30[cat] / (downtime30 || 1)) * 100).toFixed(1),
  count: Math.round(totalDowntime30[cat] * 0.7 + Math.random() * 5),
  description: DOWNTIME_DESC[cat],
}));

export const statisticsSummary: StatisticsSummary = {
  last30DaysGeneration: +total30Days.toFixed(2),
  last30DaysTarget: +target30Days.toFixed(2),
  last30DaysCompletion: +((total30Days / target30Days) * 100).toFixed(1),
  totalCapacity: TOTAL_CAPACITY,
  avgCapacityFactor: +((total30Days / (TOTAL_CAPACITY * 24 * 30)) * 100).toFixed(1),
  totalAvailableHours: +available30.toFixed(1),
  totalDowntimeHours: +downtime30.toFixed(1),
  availabilityRate: +((available30 / (available30 + downtime30)) * 100).toFixed(1),
  last12MonthsGeneration: +total12M.toFixed(2),
  last12MonthsTarget: +target12M.toFixed(2),
  yearlyCompletion: +((total12M / target12M) * 100).toFixed(1),
  yoyGrowth: +(5.8 + Math.random() * 3.5).toFixed(1),
  totalTurbines: TURBINE_COUNT,
  runningTurbines: 10,
  faultTurbines: 1,
  maintenanceTurbines: 1,
};

export interface TurbineDowntimeRank {
  turbineCode: string;
  turbineName: string;
  totalDowntime: number;
  faultDowntime: number;
  maintenanceDowntime: number;
  weatherDowntime: number;
  faultCount: number;
}

export interface MaintenanceEffectiveness {
  id: string;
  workOrderNumber: string;
  turbineCode: string;
  turbineName: string;
  maintenanceType: string;
  maintenanceDate: string;
  maintenanceDays: number;
  beforeAvgGeneration: number;
  afterAvgGeneration: number;
  generationRecovery: number;
  beforeAvailability: number;
  afterAvailability: number;
  technician: string;
  cost: number;
}

function generateTurbineDowntimeRanking(): TurbineDowntimeRank[] {
  const turbines: TurbineDowntimeRank[] = [];
  for (let i = 0; i < TURBINE_COUNT; i++) {
    const code = `WTG-${String(i + 1).padStart(3, '0')}`;
    const base = 10 + Math.random() * 80;
    const fault = +(base * (0.3 + Math.random() * 0.3)).toFixed(1);
    const maint = +(base * (0.2 + Math.random() * 0.25)).toFixed(1);
    const weather = +(Math.max(0, base - fault - maint)).toFixed(1);
    turbines.push({
      turbineCode: code,
      turbineName: `${i + 1}号风机`,
      totalDowntime: +(fault + maint + weather).toFixed(1),
      faultDowntime: fault,
      maintenanceDowntime: maint,
      weatherDowntime: weather,
      faultCount: Math.round(fault / 8 + Math.random() * 3),
    });
  }
  return turbines.sort((a, b) => b.totalDowntime - a.totalDowntime).slice(0, 10);
}

function generateMaintenanceEffectiveness(): MaintenanceEffectiveness[] {
  const types = ['预防性维护', '故障维修', '齿轮箱检修', '叶片巡检', '变桨系统维护', '电气系统检修', '液压系统保养', '年度大修', '季度检修', '月度巡检'];
  const techs = ['张工', '李工', '王工', '赵工', '刘工', '陈工'];
  const data: MaintenanceEffectiveness[] = [];

  for (let i = 0; i < 10; i++) {
    const turbineIdx = i % TURBINE_COUNT;
    const days = 1 + Math.floor(Math.random() * 4);
    const before = 80 + Math.random() * 120;
    const recovery = 15 + Math.random() * 45;
    const after = before * (1 + recovery / 100);
    const beforeAvail = 75 + Math.random() * 15;
    const afterAvail = Math.min(99, beforeAvail + 8 + Math.random() * 15);
    const dateObj = new Date(2026, 5, 17 - i * 5 - Math.floor(Math.random() * 4));

    data.push({
      id: `ME-${String(i + 1).padStart(4, '0')}`,
      workOrderNumber: `WO-2026-${String(500 + i).padStart(5, '0')}`,
      turbineCode: `WTG-${String(turbineIdx + 1).padStart(3, '0')}`,
      turbineName: `${turbineIdx + 1}号风机`,
      maintenanceType: types[i],
      maintenanceDate: dateObj.toISOString().split('T')[0],
      maintenanceDays: days,
      beforeAvgGeneration: +before.toFixed(2),
      afterAvgGeneration: +after.toFixed(2),
      generationRecovery: +recovery.toFixed(1),
      beforeAvailability: +beforeAvail.toFixed(1),
      afterAvailability: +afterAvail.toFixed(1),
      technician: techs[i % techs.length],
      cost: Math.round((5000 + Math.random() * 45000) / 100) * 100,
    });
  }
  return data;
}

export const turbineDowntimeRanking: TurbineDowntimeRank[] = generateTurbineDowntimeRanking();

export const maintenanceEffectiveness: MaintenanceEffectiveness[] = generateMaintenanceEffectiveness();

export default {
  dailyGeneration,
  monthlyGeneration,
  downtimeStats,
  statisticsSummary,
  turbineDowntimeRanking,
  maintenanceEffectiveness,
};
