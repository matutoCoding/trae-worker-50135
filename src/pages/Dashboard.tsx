import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Wind,
  Zap,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  Ship,
  Wrench,
  FileText,
  Users,
  BarChart3,
  MapPin,
  ChevronRight,
  Plus,
  ArrowRight,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import AppLayout from "@/components/layout/AppLayout";
import { StatCard } from "@/components/ui/StatCard";
import { StatusBadge, WorkOrderStatusBadge, PriorityBadge } from "@/components/ui/StatusBadge";
import { statisticsSummary, monthlyGeneration } from "@/data/statistics";
import { turbines, type TurbineStatus } from "@/data/turbines";
import { workOrders } from "@/data/workorders";
import { sailingPlans, maintenanceVessels } from "@/data/sailing";
import { cn } from "@/lib/utils";

const PIE_COLORS = ["#2EC4B6", "#3E92CC", "#FFB703", "#E63946", "#94A8D4", "#64748B"];

const STATUS_MAP: Record<TurbineStatus, string> = {
  "运行": "running",
  "待机": "idle",
  "故障": "fault",
  "检修": "maintenance",
};

export default function Dashboard() {
  const pendingWorkOrders = useMemo(
    () => workOrders.filter((wo) => ["待受理", "已分派", "处理中"].includes(wo.status)).slice(0, 5),
    []
  );

  const upcomingSailing = useMemo(
    () => sailingPlans.filter((sp) => ["待审批", "已批准", "执行中"].includes(sp.status)).slice(0, 5),
    []
  );

  const turbineStatusData = useMemo(() => {
    const counts: Record<string, number> = {};
    turbines.forEach((t) => {
      counts[t.status] = (counts[t.status] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, []);

  const monthlyGenData = useMemo(() => {
    return monthlyGeneration.slice(-6).map((m) => ({
      month: m.month.slice(5) + "月",
      actual: +(m.actualGeneration / 1000).toFixed(2),
      target: +(m.targetGeneration / 1000).toFixed(2),
    }));
  }, []);

  const todayGeneration = useMemo(() => {
    const total = turbines.reduce((sum, t) => {
      const daily = (t.totalGeneration / t.operationHours) * 20;
      return sum + daily;
    }, 0);
    return +(total / 15).toFixed(0);
  }, []);

  const vesselsInPort = useMemo(
    () => maintenanceVessels.filter((v) => v.status === "在港").length,
    []
  );

  const runningCount = useMemo(
    () => turbines.filter((t) => t.status === "运行").length,
    []
  );

  const faultCount = useMemo(
    () => turbines.filter((t) => t.status === "故障").length,
    []
  );

  const quickActions = [
    { icon: Wrench, label: "创建工单", color: "bg-primary/10 text-primary", path: "/workorders/create" },
    { icon: Ship, label: "新增出海", color: "bg-secondary/10 text-secondary", path: "/sailing/create" },
    { icon: FileText, label: "登塔许可", color: "bg-success/10 text-success", path: "/sailing" },
    { icon: Users, label: "人员排班", color: "bg-warning/10 text-warning-700", path: "/personnel" },
    { icon: BarChart3, label: "报表中心", color: "bg-ocean-teal/10 text-ocean-teal", path: "/statistics" },
    { icon: MapPin, label: "风场地图", color: "bg-ocean-navy/10 text-ocean-navy", path: "/turbines" },
    { icon: Plus, label: "备件入库", color: "bg-danger/10 text-danger", path: "/spareparts" },
    { icon: Calendar, label: "检修计划", color: "bg-neutral/10 text-neutral", path: "/inspection" },
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* 页面标题 */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-slate-100">
              运维指挥中心
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              实时监控风场运行状态，统筹调度运维资源
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Clock className="w-4 h-4" />
            <span>数据更新时间：2026-06-17 14:32:18</span>
          </div>
        </div>

        {/* 统计卡片区 */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          <StatCard
            title="风机总数"
            value={statisticsSummary.totalTurbines}
            unit="台"
            icon={Wind}
            variant="primary"
            animated
            hoverable
          />
          <StatCard
            title="运行中数量"
            value={runningCount}
            unit="台"
            icon={CheckCircle2}
            variant="success"
            trendValue={5.2}
            trendLabel="较昨日"
            animated
            hoverable
          />
          <StatCard
            title="故障数量"
            value={faultCount}
            unit="台"
            icon={AlertTriangle}
            variant="danger"
            trendValue={-33.3}
            trendLabel="较昨日"
            animated
            hoverable
          />
          <StatCard
            title="今日发电量"
            value={todayGeneration}
            unit="MWh"
            icon={Zap}
            variant="ocean"
            trendValue={8.6}
            trendLabel="较昨日"
            animated
            hoverable
          />
          <StatCard
            title="月度累计发电"
            value={+(statisticsSummary.last30DaysGeneration / 1000).toFixed(1)}
            unit="GWh"
            icon={BarChart3}
            variant="secondary"
            trendValue={statisticsSummary.last30DaysCompletion - 100}
            trendLabel="完成率"
            animated
            hoverable
          />
          <StatCard
            title="可用率"
            value={statisticsSummary.availabilityRate}
            unit="%"
            decimals={1}
            icon={Wind}
            variant="sky"
            progress={statisticsSummary.availabilityRate}
            progressLabel="目标 95%"
            animated
            hoverable
          />
          <StatCard
            title="待处理工单"
            value={pendingWorkOrders.length + 3}
            unit="单"
            icon={FileText}
            variant="warning"
            trendValue={12.5}
            trendLabel="较昨日"
            animated
            hoverable
          />
          <StatCard
            title="在港运维船"
            value={vesselsInPort}
            unit="艘"
            icon={Ship}
            variant="default"
            animated
            hoverable
          />
        </div>

        {/* 图表区域 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* 风机状态分布饼图 */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-ocean-sm border border-slate-100 dark:border-slate-700">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                风机状态分布
              </h3>
              <span className="text-xs text-slate-400">共 {turbines.length} 台</span>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={turbineStatusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                    strokeWidth={0}
                  >
                    {turbineStatusData.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={PIE_COLORS[index % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #e2e8f0",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                    }}
                  />
                  <Legend
                    iconType="circle"
                    iconSize={8}
                    wrapperStyle={{ fontSize: "12px", paddingTop: "12px" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-2">
              {turbineStatusData.map((item, idx) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between text-xs p-2 rounded-lg bg-slate-50 dark:bg-slate-700/50"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                    />
                    <span className="text-slate-600 dark:text-slate-300">{item.name}</span>
                  </div>
                  <span className="font-semibold text-slate-800 dark:text-slate-100">
                    {item.value} 台
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 月度发电量趋势图 */}
          <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-ocean-sm border border-slate-100 dark:border-slate-700">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                月度发电量趋势
              </h3>
              <div className="flex items-center gap-4 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-ocean-teal" />
                  <span className="text-slate-500">实际发电</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-secondary/40" />
                  <span className="text-slate-500">目标</span>
                </div>
              </div>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyGenData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2EC4B6" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#2EC4B6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorTarget" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3E92CC" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#3E92CC" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: "#64748B" }}
                    dy={10}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: "#64748B" }}
                    tickFormatter={(v) => `${v}G`}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #e2e8f0",
                      boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                    }}
                    formatter={(value: number, name: string) => [
                      `${value} GWh`,
                      name === "actual" ? "实际发电" : "目标",
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="target"
                    stroke="#3E92CC"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    fill="url(#colorTarget)"
                  />
                  <Area
                    type="monotone"
                    dataKey="actual"
                    stroke="#2EC4B6"
                    strokeWidth={2.5}
                    fill="url(#colorActual)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* 列表区域 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 待处理工单列表 */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-ocean-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-700">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                  待处理工单 TOP5
                </h3>
                <StatusBadge variant="warning" size="sm">{pendingWorkOrders.length + 3} 单待处理</StatusBadge>
              </div>
              <button className="flex items-center gap-1 text-xs text-secondary hover:text-secondary/80 font-medium transition-colors">
                <span>查看全部</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-700">
              {pendingWorkOrders.map((wo, idx) => (
                <div
                  key={wo.id}
                  className="px-5 py-4 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors cursor-pointer"
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="text-xs font-mono text-slate-400">{wo.orderCode}</span>
                        <PriorityBadge priority={wo.priority === "紧急" ? "critical" : wo.priority === "高" ? "high" : wo.priority === "中" ? "medium" : "low"} size="sm" />
                      </div>
                      <h4 className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate mb-1">
                        {wo.faultTitle}
                      </h4>
                      <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {wo.turbineName}
                        </span>
                        <span>{wo.category}</span>
                        <span>{wo.occurrenceTime.slice(5, 16)}</span>
                      </div>
                    </div>
                    <WorkOrderStatusBadge status={
                      wo.status === "待受理" ? "created" :
                      wo.status === "已分派" ? "assigned" :
                      wo.status === "处理中" ? "in_progress" :
                      wo.status === "待验收" ? "completed" : "closed"
                    } size="md" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 近期出海计划 */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-ocean-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-700">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                  近期出海计划
                </h3>
                <StatusBadge variant="primary" size="sm">{upcomingSailing.length} 项计划</StatusBadge>
              </div>
              <button className="flex items-center gap-1 text-xs text-secondary hover:text-secondary/80 font-medium transition-colors">
                <span>查看全部</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-700">
              {upcomingSailing.map((sp, idx) => (
                <div
                  key={sp.id}
                  className="px-5 py-4 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors cursor-pointer"
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="text-xs font-mono text-slate-400">{sp.planCode}</span>
                        <StatusBadge
                          variant={
                            sp.status === "已批准" ? "approved" :
                            sp.status === "执行中" ? "in_progress" :
                            sp.status === "已完成" ? "completed" : "pending"
                          }
                          size="sm"
                        >
                          {sp.status}
                        </StatusBadge>
                      </div>
                      <h4 className="text-sm font-medium text-slate-800 dark:text-slate-100 mb-1">
                        {sp.purpose} · {sp.vesselName}
                      </h4>
                      <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {sp.planDate.slice(5)}
                        </span>
                        <span>
                          {sp.departureTime} - {sp.returnTime}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {sp.personnel.length}人
                        </span>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-300 mt-1" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 快捷操作入口 */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-ocean-sm border border-slate-100 dark:border-slate-700">
          <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-4">
            快捷操作
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {quickActions.map((action, idx) => (
              <Link
                key={action.label}
                to={action.path}
                className={cn(
                  "group flex flex-col items-center justify-center gap-2 p-4 rounded-xl",
                  "border border-slate-100 dark:border-slate-700",
                  "hover:shadow-ocean-md hover:-translate-y-0.5",
                  "transition-all duration-200 bg-slate-50/50 dark:bg-slate-700/30",
                  "hover:bg-white dark:hover:bg-slate-700/50"
                )}
                style={{ animationDelay: `${idx * 30}ms` }}
              >
                <div
                  className={cn(
                    "w-11 h-11 rounded-xl flex items-center justify-center",
                    "transition-transform duration-200 group-hover:scale-110",
                    action.color
                  )}
                >
                  <action.icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap">
                  {action.label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
