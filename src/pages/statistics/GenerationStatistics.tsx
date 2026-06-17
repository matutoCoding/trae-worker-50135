import { useState, useMemo } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ComposedChart,
  Bar,
  Line,
  PieChart,
  Pie,
  Cell,
  BarChart,
} from "recharts";
import {
  Zap,
  CalendarDays,
  CalendarRange,
  Target,
  Activity,
  Gauge,
  AlertOctagon,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Wrench,
} from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import { StatCard, StatCardGroup } from "@/components/ui/StatCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  dailyGeneration,
  monthlyGeneration,
  downtimeStats,
  statisticsSummary,
  turbineDowntimeRanking,
  maintenanceEffectiveness,
} from "@/data/statistics";
import type { DailyGeneration, MonthlyGeneration } from "@/data/statistics";
import { cn } from "@/lib/utils";

type TrendRange = "7d" | "30d" | "12m";

const DOWNTIME_COLORS: Record<string, string> = {
  机械故障: "#E63946",
  电气故障: "#FFB703",
  液压故障: "#FB8500",
  控制系统: "#8338EC",
  天气原因: "#3E92CC",
  计划检修: "#2EC4B6",
  外部电网: "#023047",
  其他原因: "#94A3B8",
};

const TREND_OPTIONS: { key: TrendRange; label: string }[] = [
  { key: "7d", label: "近7天" },
  { key: "30d", label: "近30天" },
  { key: "12m", label: "近12月" },
];

function formatNumber(value: number, decimals: number = 1): string {
  if (value >= 10000) {
    return `${(value / 10000).toFixed(2)}万`;
  }
  return value.toFixed(decimals);
}

function ProgressRing({
  progress,
  size = 72,
  strokeWidth = 8,
  color = "#3E92CC",
  trackColor = "#E2E8F0",
  label,
  sublabel,
}: {
  progress: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  label?: string;
  sublabel?: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center shrink-0">
      <svg
        width={size}
        height={size}
        className="-rotate-90"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1s ease-out" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {label && (
          <span className="text-xl font-bold text-slate-800 dark:text-white tabular-nums">
            {label}
          </span>
        )}
        {sublabel && (
          <span className="text-[10px] text-slate-400 mt-0.5">{sublabel}</span>
        )}
      </div>
    </div>
  );
}

export default function GenerationStatistics() {
  const [trendRange, setTrendRange] = useState<TrendRange>("30d");

  const todayData = dailyGeneration[dailyGeneration.length - 1];
  const currentMonthData = monthlyGeneration[monthlyGeneration.length - 1];
  const lastMonthData = monthlyGeneration[monthlyGeneration.length - 2];

  const totalLossMWh = useMemo(() => {
    const totalHours = statisticsSummary.totalDowntimeHours * statisticsSummary.totalCapacity;
    return +(totalHours * 0.85).toFixed(0);
  }, []);

  const trendData = useMemo(() => {
    if (trendRange === "7d") {
      return dailyGeneration.slice(-7).map((d) => ({
        ...d,
        label: d.date.slice(5),
      }));
    }
    if (trendRange === "30d") {
      return dailyGeneration.map((d) => ({
        ...d,
        label: d.date.slice(5),
      }));
    }
    return monthlyGeneration.map((m) => ({
      date: m.month,
      label: m.month.slice(2),
      actualGeneration: m.actualGeneration,
      targetGeneration: m.targetGeneration,
      completionRate: m.completionRate,
      dayOfWeek: "",
    }));
  }, [trendRange]);

  const monthlyCompareData = useMemo(() => {
    return monthlyGeneration.map((m, idx) => {
      const prev = idx > 0 ? monthlyGeneration[idx - 1] : m;
      const yoy = +(((m.actualGeneration - prev.actualGeneration) / prev.actualGeneration) * 100).toFixed(1);
      const mom = idx > 0
        ? +(((m.actualGeneration - monthlyGeneration[idx - 1].actualGeneration) / monthlyGeneration[idx - 1].actualGeneration) * 100).toFixed(1)
        : 0;
      return {
        ...m,
        label: m.month.slice(2),
        yoy,
        mom,
      };
    });
  }, []);

  const downtimePieData = useMemo(() => {
    return downtimeStats
      .filter((d) => d.totalHours > 0)
      .map((d) => ({
        name: d.category,
        value: +d.totalHours.toFixed(1),
      }));
  }, []);

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in-up">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-slate-100">
              发电统计分析
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              全面掌握风场发电趋势、停机损失及检修效能数据
            </p>
          </div>
          <div className="text-xs text-slate-400">
            数据更新时间：2026-06-17 23:59:59
          </div>
        </div>

        <StatCardGroup columns={7}>
          <StatCard
            title="当日发电量"
            value={todayData?.actualGeneration || 0}
            unit="MWh"
            decimals={1}
            icon={Zap}
            variant="ocean"
            trendValue={todayData?.completionRate ? +(todayData.completionRate - 100).toFixed(1) : 0}
            trendLabel="目标达成"
          />
          <StatCard
            title="当月累计"
            value={currentMonthData?.actualGeneration || 0}
            unit="MWh"
            decimals={0}
            icon={CalendarDays}
            variant="primary"
            trendValue={currentMonthData?.completionRate ? +(currentMonthData.completionRate - 100).toFixed(1) : 0}
            trendLabel="目标达成"
          />
          <StatCard
            title="当年累计"
            value={statisticsSummary.last12MonthsGeneration}
            unit="MWh"
            decimals={0}
            icon={CalendarRange}
            variant="secondary"
            trendValue={statisticsSummary.yoyGrowth}
            trendLabel="同比增长"
          />
          <div className="base-card p-5 card-hover flex items-center gap-4">
            <ProgressRing
              progress={statisticsSummary.yearlyCompletion}
              color="url(#oceanGrad)"
              size={72}
              strokeWidth={8}
              label={`${statisticsSummary.yearlyCompletion}%`}
              sublabel="完成率"
            />
            <svg width="0" height="0">
              <defs>
                <linearGradient id="oceanGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#219EBC" />
                  <stop offset="100%" stopColor="#0A2463" />
                </linearGradient>
              </defs>
            </svg>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
                年度目标完成率
              </p>
              <p className="text-xl font-bold text-slate-800 dark:text-slate-100 tabular-nums">
                {formatNumber(statisticsSummary.last12MonthsGeneration, 0)}
                <span className="text-sm text-slate-400 font-normal ml-1">
                  / {formatNumber(statisticsSummary.last12MonthsTarget, 0)} MWh
                </span>
              </p>
              <p className="text-xs text-success flex items-center gap-1 mt-1">
                <TrendingUp className="w-3 h-3" />
                +{statisticsSummary.yoyGrowth}% 同比
              </p>
            </div>
          </div>
          <StatCard
            title="平均可用率"
            value={statisticsSummary.availabilityRate}
            unit="%"
            decimals={1}
            icon={Activity}
            variant="success"
            progress={statisticsSummary.availabilityRate}
            progressLabel="目标 95%"
          />
          <StatCard
            title="平均容量因子"
            value={statisticsSummary.avgCapacityFactor}
            unit="%"
            decimals={1}
            icon={Gauge}
            variant="sky"
            trendValue={2.4}
            trendLabel="较上月"
          />
          <StatCard
            title="停机总损失"
            value={totalLossMWh}
            unit="MWh"
            decimals={0}
            icon={AlertOctagon}
            variant="danger"
            trendValue={-6.8}
            trendLabel="较上月"
          />
        </StatCardGroup>

        <div className="base-card p-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
            <div>
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                发电量趋势分析
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                实际发电量 vs 目标发电量 · 完成率趋势
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-700/50 rounded-lg self-start sm:self-auto">
              {TREND_OPTIONS.map((opt) => (
                <button
                  key={opt.key}
                  onClick={() => setTrendRange(opt.key)}
                  className={cn(
                    "px-4 py-1.5 rounded-md text-xs font-medium transition-all",
                    trendRange === opt.key
                      ? "bg-white dark:bg-slate-800 text-primary dark:text-secondary shadow-sm"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="actualGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3E92CC" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#3E92CC" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="targetGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FFB703" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#FFB703" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={{ stroke: "#E2E8F0" }}
                  tickLine={false}
                  interval={trendRange === "30d" ? 4 : trendRange === "12m" ? 1 : 0}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${Math.round(v)}`}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "none",
                    boxShadow: "0 8px 32px rgba(2,48,71,0.16)",
                  }}
                  formatter={(value: number, name: string) => {
                    const labels: Record<string, string> = {
                      actualGeneration: "实际发电量",
                      targetGeneration: "目标发电量",
                    };
                    return [`${value.toFixed(1)} MWh`, labels[name] || name];
                  }}
                />
                <Legend
                  formatter={(value) => {
                    const labels: Record<string, string> = {
                      actualGeneration: "实际发电量",
                      targetGeneration: "目标发电量",
                    };
                    return (
                      <span className="text-xs text-slate-600 dark:text-slate-300">
                        {labels[value] || value}
                      </span>
                    );
                  }}
                  iconType="circle"
                />
                <Area
                  type="monotone"
                  dataKey="targetGeneration"
                  stroke="#FFB703"
                  strokeWidth={2}
                  fill="url(#targetGrad)"
                  strokeDasharray="5 5"
                  name="targetGeneration"
                />
                <Area
                  type="monotone"
                  dataKey="actualGeneration"
                  stroke="#3E92CC"
                  strokeWidth={2.5}
                  fill="url(#actualGrad)"
                  name="actualGeneration"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
          <div className="xl:col-span-2 base-card p-5">
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-1">
              停机原因占比
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
              近30天 · 累计 {statisticsSummary.totalDowntimeHours.toFixed(1)} 小时
            </p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={downtimePieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {downtimePieData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={DOWNTIME_COLORS[entry.name] || "#94A3B8"}
                        stroke="white"
                        strokeWidth={2}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => [`${value} h`, "停机时长"]}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "none",
                      boxShadow: "0 4px 16px rgba(2,48,71,0.12)",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-4">
              {downtimePieData.slice(0, 6).map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: DOWNTIME_COLORS[item.name] }}
                  />
                  <span className="text-xs text-slate-600 dark:text-slate-300 truncate flex-1">
                    {item.name}
                  </span>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 tabular-nums shrink-0">
                    {item.value}h
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="xl:col-span-3 base-card p-5">
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-1">
              各风机停机时长排名 Top10
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
              近30天 · 按总停机时长降序
            </p>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={turbineDowntimeRanking}
                  layout="vertical"
                  margin={{ top: 5, right: 20, left: 5, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis
                    type="category"
                    dataKey="turbineCode"
                    tick={{ fontSize: 11 }}
                    width={75}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "none",
                      boxShadow: "0 4px 16px rgba(2,48,71,0.12)",
                    }}
                    formatter={(value: number, name: string) => {
                      const labels: Record<string, string> = {
                        totalDowntime: "总停机",
                        faultDowntime: "故障停机",
                        maintenanceDowntime: "检修停机",
                        weatherDowntime: "天气停机",
                      };
                      return [`${value} h`, labels[name] || name];
                    }}
                  />
                  <Legend
                    formatter={(value) => {
                      const labels: Record<string, string> = {
                        faultDowntime: "故障",
                        maintenanceDowntime: "检修",
                        weatherDowntime: "天气",
                      };
                      return (
                        <span className="text-xs text-slate-600 dark:text-slate-300">
                          {labels[value] || value}
                        </span>
                      );
                    }}
                  />
                  <Bar
                    dataKey="faultDowntime"
                    stackId="a"
                    fill="#E63946"
                    radius={[0, 0, 0, 0]}
                    barSize={16}
                  />
                  <Bar
                    dataKey="maintenanceDowntime"
                    stackId="a"
                    fill="#FFB703"
                  />
                  <Bar
                    dataKey="weatherDowntime"
                    stackId="a"
                    fill="#3E92CC"
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="base-card p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                月度发电量对比
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                近12个月 · 含同比/环比趋势
              </p>
            </div>
          </div>

          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={monthlyCompareData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0A2463" />
                    <stop offset="100%" stopColor="#3E92CC" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={{ stroke: "#E2E8F0" }}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="left"
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${Math.round(v / 1000)}k`}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "none",
                    boxShadow: "0 8px 32px rgba(2,48,71,0.16)",
                  }}
                  formatter={(value: number, name: string) => {
                    const labels: Record<string, string> = {
                      actualGeneration: "实际发电量",
                      targetGeneration: "目标发电量",
                      yoy: "同比",
                      mom: "环比",
                    };
                    if (name === "actualGeneration" || name === "targetGeneration") {
                      return [`${value.toFixed(0)} MWh`, labels[name]];
                    }
                    return [`${value > 0 ? "+" : ""}${value}%`, labels[name]];
                  }}
                />
                <Legend
                  formatter={(value) => {
                    const labels: Record<string, string> = {
                      actualGeneration: "实际发电量",
                      targetGeneration: "目标发电量",
                      yoy: "同比",
                      mom: "环比",
                    };
                    return (
                      <span className="text-xs text-slate-600 dark:text-slate-300">
                        {labels[value] || value}
                      </span>
                    );
                  }}
                  iconType="circle"
                />
                <Bar
                  yAxisId="left"
                  dataKey="actualGeneration"
                  fill="url(#barGrad)"
                  radius={[6, 6, 0, 0]}
                  barSize={28}
                  name="actualGeneration"
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="targetGeneration"
                  stroke="#FFB703"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={false}
                  name="targetGeneration"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="yoy"
                  stroke="#2EC4B6"
                  strokeWidth={2.5}
                  dot={{ fill: "#2EC4B6", r: 4, strokeWidth: 2, stroke: "#fff" }}
                  name="yoy"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="mom"
                  stroke="#E63946"
                  strokeWidth={2}
                  strokeDasharray="3 3"
                  dot={{ fill: "#E63946", r: 3, strokeWidth: 2, stroke: "#fff" }}
                  name="mom"
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="base-card p-5">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shrink-0">
              <Wrench className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                检修效能分析
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                最近10次检修 · 检修前后发电量对比
              </p>
            </div>
          </div>

          <div className="overflow-x-auto -mx-5">
            <table className="w-full min-w-[1100px]">
              <thead>
                <tr className="border-y border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
                  <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    工单号
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    风机
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    检修类型
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    检修日期
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    检修前日均发电
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    检修后日均发电
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    发电回升率
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    可用率变化
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    检修费用
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    负责人
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                {maintenanceEffectiveness.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="px-5 py-3.5 text-sm font-mono text-primary dark:text-secondary font-medium">
                      {item.workOrderNumber}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                          {item.turbineCode}
                        </span>
                        <span className="text-xs text-slate-400">
                          {item.turbineName}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge variant="primary" size="sm">
                        {item.maintenanceType}
                      </StatusBadge>
                    </td>
                    <td className="px-4 py-3.5 text-sm text-slate-600 dark:text-slate-300 tabular-nums">
                      {item.maintenanceDate}
                      <span className="text-xs text-slate-400 ml-1">
                        ({item.maintenanceDays}天)
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span className="text-sm font-medium text-slate-600 dark:text-slate-300 tabular-nums">
                        {item.beforeAvgGeneration.toFixed(1)}
                      </span>
                      <span className="text-xs text-slate-400 ml-1">MWh</span>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <span className="text-sm font-semibold text-success tabular-nums">
                        {item.afterAvgGeneration.toFixed(1)}
                      </span>
                      <span className="text-xs text-slate-400 ml-1">MWh</span>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <div className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-success/10 text-success">
                        <ArrowUpRight className="w-3.5 h-3.5" />
                        <span className="text-xs font-bold tabular-nums">
                          +{item.generationRecovery}%
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <div className="inline-flex items-center gap-1">
                        <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          {item.beforeAvailability}%
                        </span>
                        <ArrowUpRight className="w-3 h-3 text-success" />
                        <span className="text-xs font-semibold text-success tabular-nums">
                          {item.afterAvailability}%
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-sm text-right font-semibold text-slate-800 dark:text-slate-100 tabular-nums">
                      ¥{item.cost.toLocaleString("zh-CN")}
                    </td>
                    <td className="px-5 py-3.5 text-sm text-slate-600 dark:text-slate-300">
                      {item.technician}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
