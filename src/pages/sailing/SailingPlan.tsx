import { useState, useMemo } from "react";
import {
  Cloud,
  CloudRain,
  Wind,
  Waves,
  Eye,
  Thermometer,
  Ship,
  Calendar,
  Clock,
  Users,
  FileCheck,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Clock3,
  Plus,
  ChevronRight,
  MapPin,
  Anchor,
} from "lucide-react";
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Bar,
} from "recharts";
import { useNavigate } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  weatherData,
  maintenanceVessels,
  towerWorkPermits,
  type SafetyLevel,
  type ApprovalStatus,
  type PlanStatus,
} from "@/data/sailing";
import { useAppStore } from "@/store/useAppStore";
import { cn } from "@/lib/utils";

const SAFETY_LEVEL_CONFIG: Record<
  SafetyLevel,
  { border: string; bg: string; text: string; badge: string; label: string }
> = {
  优: {
    border: "border-emerald-300 dark:border-emerald-600/50",
    bg: "bg-emerald-50 dark:bg-emerald-900/20",
    text: "text-emerald-700 dark:text-emerald-300",
    badge: "success",
    label: "安全",
  },
  良: {
    border: "border-emerald-200 dark:border-emerald-500/40",
    bg: "bg-emerald-50/60 dark:bg-emerald-900/10",
    text: "text-emerald-600 dark:text-emerald-400",
    badge: "approved",
    label: "良好",
  },
  一般: {
    border: "border-amber-300 dark:border-amber-600/50",
    bg: "bg-amber-50 dark:bg-amber-900/20",
    text: "text-amber-700 dark:text-amber-300",
    badge: "warning",
    label: "谨慎",
  },
  较差: {
    border: "border-orange-300 dark:border-orange-600/50",
    bg: "bg-orange-50 dark:bg-orange-900/20",
    text: "text-orange-700 dark:text-orange-300",
    badge: "pending",
    label: "较差",
  },
  危险: {
    border: "border-red-400 dark:border-red-600/60",
    bg: "bg-red-50 dark:bg-red-900/20",
    text: "text-red-700 dark:text-red-300",
    badge: "danger",
    label: "危险",
  },
};

const APPROVAL_STATUS_CONFIG: Record<
  ApprovalStatus,
  { variant: "approved" | "pending" | "in_progress" | "cancelled"; icon: any; label: string }
> = {
  待提交: { variant: "cancelled", icon: Clock3, label: "待提交" },
  审批中: { variant: "in_progress", icon: Clock, label: "审批中" },
  已批准: { variant: "approved", icon: CheckCircle2, label: "已批准" },
  已驳回: { variant: "cancelled", icon: XCircle, label: "已驳回" },
};

const WEEKDAY_NAMES = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

export default function SailingPlan() {
  const navigate = useNavigate();
  const sailingPlans = useAppStore((state) => state.sailingPlans);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const windWaveChartData = useMemo(() => {
    return weatherData.map((w) => {
      const date = new Date(w.date);
      return {
        date: `${date.getMonth() + 1}/${date.getDate()}`,
        weekday: WEEKDAY_NAMES[date.getDay()],
        风速: w.windSpeed,
        浪高: w.waveHeight,
        降雨: w.rainfall,
      };
    });
  }, []);

  const ganttDays = useMemo(() => {
    const days: { date: string; label: string; weekday: string }[] = [];
    const today = new Date(2026, 5, 17);
    for (let i = 0; i < 6; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() + i);
      days.push({
        date: d.toISOString().split("T")[0],
        label: `${d.getMonth() + 1}/${d.getDate()}`,
        weekday: i === 0 ? "今天" : WEEKDAY_NAMES[d.getDay()],
      });
    }
    return days;
  }, []);

  const vesselGanttTasks = useMemo(() => {
    return maintenanceVessels.map((vessel, vIdx) => {
      const tasks: { dayIdx: number; startHour: number; endHour: number; label: string; color: string }[] = [];
      const vesselPlans = sailingPlans.filter((sp) => sp.vesselId === vessel.id);

      ganttDays.forEach((day, dayIdx) => {
        const plan = vesselPlans.find((sp) => sp.planDate === day.date);
        if (plan) {
          const start = parseInt(plan.departureTime.split(":")[0]);
          const end = parseInt(plan.returnTime.split(":")[0]);
          const colors = [
            "bg-gradient-to-r from-secondary to-ocean-teal",
            "bg-gradient-to-r from-success to-ocean-teal",
            "bg-gradient-to-r from-ocean-navy to-primary",
          ];
          tasks.push({
            dayIdx,
            startHour: start,
            endHour: end,
            label: plan.purpose,
            color: colors[vIdx % colors.length],
          });
        } else if (Math.random() > 0.6) {
          const start = 8 + Math.floor(Math.random() * 3);
          const end = start + 3 + Math.floor(Math.random() * 5);
          tasks.push({
            dayIdx,
            startHour: start,
            endHour: end,
            label: ["待命", "港内作业", "维护保养"][Math.floor(Math.random() * 3)],
            color: "bg-slate-200 dark:bg-slate-700 text-slate-500",
          });
        }
      });
      return { vessel, tasks };
    });
  }, [ganttDays]);

  const pendingPermits = useMemo(
    () => towerWorkPermits.filter((p) => p.overallStatus !== "已批准"),
    []
  );

  const getWindDirectionIcon = (direction: string) => {
    const map: Record<string, string> = {
      东北风: "↙",
      东风: "←",
      东南风: "↖",
      南风: "↑",
      西南风: "↗",
      西风: "→",
      西北风: "↘",
      北风: "↓",
    };
    return map[direction] || "↔";
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* 页面标题 */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-slate-100">
              出海计划调度
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              天气研判 · 船舶排期 · 作业许可一站式管理
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate("/sailing/create")}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-secondary hover:text-secondary transition-colors"
            >
              <Calendar className="w-4 h-4" />
              排期日历
            </button>
            <button
              onClick={() => navigate("/sailing/create")}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-primary text-white hover:bg-primary/90 transition-colors shadow-ocean-sm"
            >
              <Plus className="w-4 h-4" />
              新增计划
            </button>
          </div>
        </div>

        {/* 天气研判面板 */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-ocean-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cloud className="w-5 h-5 text-secondary" />
              <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                未来7天天气研判
              </h3>
            </div>
            <div className="flex items-center gap-3 text-xs">
              {(["优", "良", "一般", "较差", "危险"] as SafetyLevel[]).map((level) => (
                <div key={level} className="flex items-center gap-1.5">
                  <span
                    className={cn(
                      "w-3 h-3 rounded-full border-2",
                      SAFETY_LEVEL_CONFIG[level].border,
                      SAFETY_LEVEL_CONFIG[level].bg
                    )}
                  />
                  <span className="text-slate-500">{SAFETY_LEVEL_CONFIG[level].label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 overflow-x-auto">
            <div className="grid grid-cols-7 gap-3 min-w-[900px]">
              {weatherData.map((w, idx) => {
                const config = SAFETY_LEVEL_CONFIG[w.safetyLevel];
                const d = new Date(w.date);
                const isToday = idx === 0;
                const isSelected = selectedDate === w.date;

                return (
                  <button
                    key={w.date}
                    onClick={() => setSelectedDate(isSelected ? null : w.date)}
                    className={cn(
                      "relative rounded-2xl p-4 border-2 text-left transition-all",
                      "hover:shadow-ocean-md",
                      config.border,
                      isSelected
                        ? `${config.bg} shadow-ocean-md scale-[1.02]`
                        : "bg-white dark:bg-slate-800"
                    )}
                    style={{ animationDelay: `${idx * 40}ms` }}
                  >
                    {isToday && (
                      <span className="absolute -top-2 left-4 px-2 py-0.5 rounded-full bg-primary text-white text-[10px] font-semibold">
                        今天
                      </span>
                    )}

                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <div className="text-xs text-slate-400">
                          {d.getMonth() + 1}月{d.getDate()}日
                        </div>
                        <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                          {isToday ? "今天" : WEEKDAY_NAMES[d.getDay()]}
                        </div>
                      </div>
                      <StatusBadge variant={config.badge as any} size="sm" withDot>
                        {w.safetyLevel}
                      </StatusBadge>
                    </div>

                    <div className="flex items-center justify-center mb-3 h-14">
                      {w.rainfall > 10 ? (
                        <CloudRain className="w-10 h-10 text-secondary" />
                      ) : w.safetyLevel === "危险" || w.safetyLevel === "较差" ? (
                        <Wind className="w-10 h-10 text-warning" />
                      ) : (
                        <Cloud className="w-10 h-10 text-ocean-sky" />
                      )}
                    </div>

                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1 text-slate-500">
                          <Wind className="w-3 h-3 text-secondary" />
                          <span className="text-base font-semibold text-slate-700 dark:text-slate-200">
                            {getWindDirectionIcon(w.windDirection)}
                          </span>
                        </span>
                        <span className={cn("font-semibold", config.text)}>
                          {w.windSpeed} m/s
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1 text-slate-500">
                          <Waves className="w-3 h-3 text-ocean-teal" />
                          浪高
                        </span>
                        <span className="font-medium text-slate-700 dark:text-slate-200">
                          {w.waveHeight} m
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1 text-slate-500">
                          <CloudRain className="w-3 h-3 text-secondary" />
                          降雨
                        </span>
                        <span className="font-medium text-slate-700 dark:text-slate-200">
                          {w.rainfall} mm
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1 text-slate-500">
                          <Eye className="w-3 h-3 text-ocean-navy" />
                          能见度
                        </span>
                        <span className="font-medium text-slate-700 dark:text-slate-200">
                          {w.visibility} km
                        </span>
                      </div>

                      <div className="flex items-center justify-between pt-1 border-t border-dashed border-slate-200 dark:border-slate-700">
                        <span className="flex items-center gap-1 text-slate-500">
                          <Thermometer className="w-3 h-3 text-danger" />
                          气温
                        </span>
                        <span className="font-medium text-slate-700 dark:text-slate-200">
                          {w.temperature.toFixed(0)} ℃
                        </span>
                      </div>
                    </div>

                    <div className={cn("mt-3 p-2 rounded-lg text-[10px]", config.bg, config.text)}>
                      {w.sailingAdvice}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 风速浪高曲线图 + 运维船甘特图 */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* 风速浪高曲线图 */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-ocean-sm border border-slate-100 dark:border-slate-700">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                风速 & 浪高趋势
              </h3>
              <div className="flex items-center gap-4 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-secondary rounded-full" />
                  <span className="text-slate-500">风速(m/s)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-ocean-teal rounded-full" />
                  <span className="text-slate-500">浪高(m)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 bg-blue-100 dark:bg-blue-900/30 rounded-sm" />
                  <span className="text-slate-500">降雨(mm)</span>
                </div>
              </div>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={windWaveChartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="windGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3E92CC" stopOpacity={0.2} />
                      <stop offset="100%" stopColor="#3E92CC" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="waveGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2EC4B6" stopOpacity={0.2} />
                      <stop offset="100%" stopColor="#2EC4B6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="date"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: "#64748B" }}
                  />
                  <YAxis
                    yAxisId="left"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: "#64748B" }}
                    tickFormatter={(v) => `${v}m/s`}
                    domain={[0, "auto"]}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: "#64748B" }}
                    tickFormatter={(v) => `${v}m`}
                    domain={[0, "auto"]}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #e2e8f0",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                    }}
                  />
                  <Legend wrapperStyle={{ display: "none" }} />
                  <Bar
                    yAxisId="right"
                    dataKey="降雨"
                    fill="#BFDBFE"
                    opacity={0.5}
                    radius={[4, 4, 0, 0]}
                  />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="风速"
                    stroke="#3E92CC"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: "#3E92CC", strokeWidth: 2, stroke: "#fff" }}
                    activeDot={{ r: 6 }}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="浪高"
                    stroke="#2EC4B6"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: "#2EC4B6", strokeWidth: 2, stroke: "#fff" }}
                    activeDot={{ r: 6 }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 运维船排期甘特图 */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-ocean-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Ship className="w-5 h-5 text-ocean-teal" />
                <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                  运维船排期
                </h3>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="w-3 h-3 rounded-sm bg-gradient-to-r from-secondary to-ocean-teal" />
                <span>出海作业</span>
                <span className="w-3 h-3 rounded-sm bg-slate-200 dark:bg-slate-700 ml-2" />
                <span>港内/待命</span>
              </div>
            </div>

            <div className="overflow-x-auto -mx-5 px-5">
              <div className="min-w-[600px]">
                {/* 日期表头 */}
                <div className="grid grid-cols-[120px_1fr] mb-2">
                  <div />
                  <div className="grid" style={{ gridTemplateColumns: `repeat(${ganttDays.length}, 1fr)` }}>
                    {ganttDays.map((day, idx) => (
                      <div
                        key={day.date}
                        className={cn(
                          "text-center px-1 py-1.5 rounded-lg",
                          idx === 0 && "bg-primary/10 text-primary"
                        )}
                      >
                        <div className="text-[10px] font-semibold">{day.weekday}</div>
                        <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                          {day.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 船舶行 */}
                {vesselGanttTasks.map(({ vessel, tasks }, vIdx) => (
                  <div key={vessel.id} className="grid grid-cols-[120px_1fr] mb-3">
                    {/* 船舶信息 */}
                    <div className="pr-3 py-2">
                      <div className="flex items-center gap-2 mb-1">
                        <Anchor className={cn(
                          "w-4 h-4",
                          vessel.status === "作业中"
                            ? "text-success"
                            : vessel.status === "航行中"
                            ? "text-secondary"
                            : vessel.status === "在港"
                            ? "text-success"
                            : "text-warning"
                        )} />
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">
                          {vessel.name}
                        </span>
                      </div>
                      <StatusBadge
                        variant={
                          vessel.status === "作业中"
                            ? "in_progress"
                            : vessel.status === "航行中"
                            ? "secondary"
                            : vessel.status === "在港"
                            ? "approved"
                            : "maintenance"
                        }
                        size="sm"
                      >
                        {vessel.status}
                      </StatusBadge>
                      <div className="text-[10px] text-slate-400 mt-1">
                        {vessel.type} · {vessel.capacity}人
                      </div>
                    </div>

                    {/* 时间块 */}
                    <div
                      className="relative grid rounded-xl bg-slate-50 dark:bg-slate-700/30 py-2"
                      style={{ gridTemplateColumns: `repeat(${ganttDays.length}, 1fr)` }}
                    >
                      {ganttDays.map((_, dayIdx) => (
                        <div
                          key={dayIdx}
                          className={cn(
                            "relative h-16 border-r border-slate-200 dark:border-slate-700 last:border-r-0",
                            dayIdx === 0 && "bg-primary/5"
                          )}
                        >
                          {tasks
                            .filter((t) => t.dayIdx === dayIdx)
                            .map((task, tIdx) => {
                              const left = ((task.startHour - 6) / 16) * 100;
                              const width = ((task.endHour - task.startHour) / 16) * 100;
                              return (
                                <div
                                  key={tIdx}
                                  className={cn(
                                    "absolute top-2 bottom-2 rounded-lg px-2 py-1",
                                    "flex items-center justify-center",
                                    "text-[10px] font-semibold text-white shadow-sm",
                                    "hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer",
                                    task.color
                                  )}
                                  style={{
                                    left: `${Math.max(0, left)}%`,
                                    width: `${Math.min(95, width)}%`,
                                  }}
                                >
                                  <span className="truncate">{task.label}</span>
                                </div>
                              );
                            })}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 出海计划列表 + 登塔作业许可 */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* 出海计划列表 */}
          <div className="xl:col-span-2 bg-white dark:bg-slate-800 rounded-2xl shadow-ocean-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                  出海计划列表
                </h3>
                <StatusBadge variant="primary" size="sm">{sailingPlans.length} 项</StatusBadge>
              </div>
              <button className="flex items-center gap-1 text-xs text-secondary hover:text-secondary/80 font-medium transition-colors">
                <span>查看全部</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px]">
                <thead>
                  <tr className="bg-slate-50/80 dark:bg-slate-700/30">
                    <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      日期
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      时间窗口
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      船只
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      人数
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      任务
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      状态
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      许可
                    </th>
                    <th className="px-5 py-3 text-center text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      操作
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {sailingPlans.map((plan, idx) => {
                    const d = new Date(plan.planDate);
                    return (
                      <tr
                        key={plan.id}
                        className="hover:bg-slate-50/60 dark:hover:bg-slate-700/20 transition-colors"
                        style={{ animationDelay: `${idx * 30}ms` }}
                      >
                        <td className="px-5 py-4">
                          <div className="text-sm font-medium text-slate-700 dark:text-slate-200">
                            {d.getMonth() + 1}月{d.getDate()}日
                          </div>
                          <div className="text-[10px] text-slate-400">{plan.planCode}</div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1 text-sm text-slate-600 dark:text-slate-300">
                            <Clock className="w-3 h-3" />
                            {plan.departureTime} - {plan.returnTime}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1.5">
                            <Ship className="w-3.5 h-3.5 text-secondary" />
                            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                              {plan.vesselName}
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-1 text-sm text-slate-600 dark:text-slate-300">
                            <Users className="w-3 h-3 text-ocean-teal" />
                            {plan.personnel.length} 人
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <div>
                            <div className="text-sm font-medium text-slate-700 dark:text-slate-200">
                              {plan.purpose}
                            </div>
                            <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-0.5">
                              <MapPin className="w-3 h-3" />
                              {plan.destinationTurbines.join(", ")}
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge
                            variant={
                              plan.status === "已批准"
                                ? "approved"
                                : plan.status === "待审批"
                                ? "pending"
                                : plan.status === "执行中"
                                ? "in_progress"
                                : plan.status === "已完成"
                                ? "completed"
                                : "cancelled"
                            }
                            size="sm"
                            withDot
                          >
                            {plan.status}
                          </StatusBadge>
                        </td>
                        <td className="px-5 py-4">
                          <StatusBadge
                            variant={
                              plan.status === "待审批"
                                ? "cancelled"
                                : plan.status === "已批准" || plan.status === "执行中" || plan.status === "已完成"
                                ? "approved"
                                : "in_progress"
                            }
                            size="sm"
                          >
                            {plan.status === "待审批"
                              ? "待提交"
                              : plan.status === "已批准" || plan.status === "执行中" || plan.status === "已完成"
                              ? "已许可"
                              : "审批中"}
                          </StatusBadge>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => navigate(`/sailing/${plan.id}`)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-primary hover:bg-primary/10 transition-colors"
                              title="查看详情"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <ChevronRight className="w-4 h-4 text-slate-300" />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* 登塔作业许可 */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-ocean-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-success" />
                <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                  登塔作业许可
                </h3>
              </div>
              <button className="text-xs text-secondary hover:underline font-medium">
                全部 {towerWorkPermits.length}
              </button>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-700">
              <div className="px-5 py-3 bg-slate-50/50 dark:bg-slate-700/20 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  待审批列表
                </span>
                <StatusBadge variant="warning" size="sm">
                  {pendingPermits.length} 项待处理
                </StatusBadge>
              </div>

              {pendingPermits.length === 0 ? (
                <div className="py-12 text-center">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-success/10 flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 text-success" />
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">暂无待审批许可</p>
                </div>
              ) : (
                pendingPermits.map((permit, idx) => {
                  const statusConfig = APPROVAL_STATUS_CONFIG[permit.overallStatus];
                  const StatusIcon = statusConfig.icon;
                  const currentStep = permit.approvalFlow.findIndex(
                    (s) => s.status === "审批中" || s.status === "待提交"
                  );
                  const totalSteps = permit.approvalFlow.length;

                  return (
                    <div
                      key={permit.id}
                      className="px-5 py-4 hover:bg-slate-50/60 dark:hover:bg-slate-700/20 transition-colors cursor-pointer"
                      style={{ animationDelay: `${idx * 50}ms` }}
                      onClick={() => navigate(`/permits/${permit.id}`)}
                    >
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono text-[10px] text-slate-400">
                              {permit.permitCode}
                            </span>
                            <StatusBadge variant={statusConfig.variant} size="sm" withDot>
                              {statusConfig.label}
                            </StatusBadge>
                          </div>
                          <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
                            {permit.workType}
                          </h4>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {permit.turbineCode} · {permit.applicantTeam}
                          </div>
                        </div>
                        <StatusIcon
                          className={cn(
                            "w-5 h-5 shrink-0",
                            statusConfig.variant === "approved"
                              ? "text-success"
                              : statusConfig.variant === "in_progress"
                              ? "text-secondary animate-pulse"
                              : "text-warning"
                          )}
                        />
                      </div>

                      {/* 审批进度条 */}
                      <div className="mb-2">
                        <div className="relative h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className={cn(
                              "h-full rounded-full transition-all duration-500",
                              statusConfig.variant === "approved"
                                ? "bg-gradient-to-r from-success to-ocean-teal"
                                : "bg-gradient-to-r from-secondary to-primary"
                            )}
                            style={{
                              width: `${((currentStep >= 0 ? currentStep : totalSteps) / totalSteps) * 100}%`,
                            }}
                          />
                        </div>
                        <div className="flex justify-between mt-1.5">
                          {permit.approvalFlow.map((step, sIdx) => {
                            const StepIcon =
                              step.status === "已批准"
                                ? CheckCircle2
                                : step.status === "审批中"
                                ? Clock
                                : AlertCircle;
                            const isActive = step.status === "已批准" || step.status === "审批中";
                            return (
                              <div key={step.step} className="flex flex-col items-center">
                                <StepIcon
                                  className={cn(
                                    "w-3.5 h-3.5",
                                    isActive
                                      ? step.status === "已批准"
                                        ? "text-success"
                                        : "text-secondary"
                                      : "text-slate-300 dark:text-slate-600"
                                  )}
                                />
                                <span className="text-[9px] mt-0.5 text-slate-400">{step.role.slice(0, 2)}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-slate-400">
                        <span className="flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {permit.personnelList.length}人 · {permit.plannedDuration}h
                        </span>
                        <span>{permit.plannedDate}</span>
                      </div>
                    </div>
                  );
                })
              )}

              {/* 已批准统计 */}
              <div className="px-5 py-3 bg-slate-50/50 dark:bg-slate-700/20">
                <div className="grid grid-cols-3 gap-2 text-center">
                  {[
                    { label: "本月已批", value: towerWorkPermits.filter((p) => p.overallStatus === "已批准").length, color: "text-success" },
                    { label: "审批中", value: towerWorkPermits.filter((p) => p.overallStatus === "审批中").length, color: "text-secondary" },
                    { label: "待提交", value: towerWorkPermits.filter((p) => p.overallStatus === "待提交").length, color: "text-slate-500" },
                  ].map((stat) => (
                    <div key={stat.label} className="py-2">
                      <div className={cn("text-lg font-bold font-display", stat.color)}>
                        {stat.value}
                      </div>
                      <div className="text-[10px] text-slate-400">{stat.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
