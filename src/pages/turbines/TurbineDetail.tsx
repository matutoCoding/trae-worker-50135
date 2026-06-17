import { useState, useMemo } from "react";
import {
  ArrowLeft,
  Wrench,
  FileText,
  Download,
  AlertTriangle,
  Calendar,
  Users,
  Clock,
  Package,
  Zap,
  Wind,
  Thermometer,
  Gauge,
  Activity,
  Cpu,
  Battery,
  Shield,
  ChevronRight,
} from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import { StatusBadge, TurbineStatusBadge, WorkOrderStatusBadge, PriorityBadge } from "@/components/ui/StatusBadge";
import { turbines } from "@/data/turbines";
import { workOrders } from "@/data/workorders";
import { cn } from "@/lib/utils";

type TabKey = "basic" | "realtime" | "maintenance" | "faults";

interface RealtimeParam {
  label: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  icon: any;
  color: string;
  warning?: boolean;
}

export default function TurbineDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabKey>("basic");

  const turbine = useMemo(() => turbines.find((t) => t.id === id) || turbines[0], [id]);

  const relatedWorkOrders = useMemo(
    () => workOrders.filter((wo) => wo.turbineCode === turbine.code),
    [turbine.code]
  );

  const faultHistory = useMemo(
    () =>
      relatedWorkOrders
        .filter((wo) => ["已关闭", "待验收", "处理中"].includes(wo.status))
        .slice(0, 10),
    [relatedWorkOrders]
  );

  const realtimeParams: RealtimeParam[] = useMemo(() => {
    const baseData: Record<string, RealtimeParam> = {
      windSpeed: {
        label: "风速",
        value: 7.8 + Math.random() * 3,
        unit: "m/s",
        min: 0,
        max: 25,
        icon: Wind,
        color: "from-ocean-teal to-secondary",
      },
      rotorSpeed: {
        label: "转子转速",
        value: 12.5 + Math.random() * 2,
        unit: "rpm",
        min: 0,
        max: 20,
        icon: Activity,
        color: "from-secondary to-primary",
      },
      activePower: {
        label: "有功功率",
        value: turbine.capacity * (0.75 + Math.random() * 0.15),
        unit: "MW",
        min: 0,
        max: turbine.capacity,
        icon: Zap,
        color: "from-success to-ocean-teal",
      },
      gearboxTemp: {
        label: "齿轮箱油温",
        value: 62 + Math.random() * 12,
        unit: "℃",
        min: 0,
        max: 100,
        icon: Thermometer,
        color: "from-warning to-danger",
        warning: false,
      },
      generatorTemp: {
        label: "发电机温度",
        value: 58 + Math.random() * 10,
        unit: "℃",
        min: 0,
        max: 100,
        icon: Cpu,
        color: "from-warning to-orange-500",
      },
      powerFactor: {
        label: "功率因数",
        value: 0.95 + Math.random() * 0.04,
        unit: "",
        min: 0.8,
        max: 1,
        icon: Shield,
        color: "from-ocean-teal to-success",
      },
      nacelleTemp: {
        label: "机舱温度",
        value: 28 + Math.random() * 8,
        unit: "℃",
        min: 0,
        max: 60,
        icon: Battery,
        color: "from-secondary to-primary",
      },
      yawAngle: {
        label: "偏航角度",
        value: Math.random() * 360,
        unit: "°",
        min: 0,
        max: 360,
        icon: Gauge,
        color: "from-primary to-ocean-navy",
      },
    };
    return Object.values(baseData);
  }, [turbine.capacity]);

  const renderGauge = (param: RealtimeParam) => {
    const percentage = ((param.value - param.min) / (param.max - param.min)) * 100;
    const Icon = param.icon;
    const displayValue = param.value.toFixed(param.max > 50 ? 1 : 2);

    return (
      <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-100 dark:border-slate-700">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className={cn(
              "w-8 h-8 rounded-lg flex items-center justify-center bg-gradient-to-br text-white",
              param.color
            )}>
              <Icon className="w-4 h-4" />
            </div>
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
              {param.label}
            </span>
          </div>
          {param.warning && (
            <AlertTriangle className="w-4 h-4 text-warning" />
          )}
        </div>

        <div className="mb-3">
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold font-display text-slate-800 dark:text-slate-100 tabular-nums">
              {displayValue}
            </span>
            <span className="text-sm text-slate-400">{param.unit}</span>
          </div>
        </div>

        <div className="relative h-24">
          <svg viewBox="0 0 100 60" className="w-full h-full">
            <defs>
              <linearGradient id={`grad-${param.label}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={param.color.includes("teal") ? "#2EC4B6" : param.color.includes("success") ? "#2EC4B6" : param.color.includes("warning") ? "#FFB703" : param.color.includes("danger") ? "#E63946" : param.color.includes("primary") ? "#0A2463" : "#3E92CC"} />
                <stop offset="100%" stopColor={param.color.includes("primary") ? "#0A2463" : param.color.includes("navy") ? "#023047" : param.color.includes("teal") ? "#219EBC" : "#3E92CC"} />
              </linearGradient>
            </defs>
            <path
              d="M 10 55 A 40 40 0 0 1 90 55"
              fill="none"
              stroke="currentColor"
              className="text-slate-100 dark:text-slate-700"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <path
              d="M 10 55 A 40 40 0 0 1 90 55"
              fill="none"
              stroke={`url(#grad-${param.label})`}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${(percentage / 100) * 126} 126`}
            />
            <circle
              cx="50"
              cy="55"
              r="3"
              fill="currentColor"
              className="text-slate-300 dark:text-slate-600"
            />
            <line
              x1="50"
              y1="55"
              x2={50 + 30 * Math.cos((Math.PI * (180 - percentage * 1.8)) / 180)}
              y2={55 - 30 * Math.sin((Math.PI * (180 - percentage * 1.8)) / 180)}
              stroke="currentColor"
              className="text-slate-600 dark:text-slate-300"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="flex justify-between text-[10px] text-slate-400 mt-1">
          <span>{param.min}{param.unit}</span>
          <span>{param.max}{param.unit}</span>
        </div>
      </div>
    );
  };

  const tabs = [
    { key: "basic" as const, label: "基础信息", icon: Activity },
    { key: "realtime" as const, label: "实时参数", icon: Gauge, badge: realtimeParams.length },
    { key: "maintenance" as const, label: "检修记录", icon: Wrench, badge: turbine.maintenanceRecords.length },
    { key: "faults" as const, label: "故障历史", icon: AlertTriangle, badge: faultHistory.length },
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* 顶部信息头 */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-ocean-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
          <div className="bg-gradient-to-r from-ocean-navy via-primary to-ocean-deep text-white p-5">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
              <div className="flex items-start gap-4">
                <button
                  onClick={() => navigate("/turbines")}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h1 className="text-2xl md:text-3xl font-bold font-display">
                      {turbine.code}
                    </h1>
                    <TurbineStatusBadge
                      status={
                        turbine.status === "运行" ? "running" :
                        turbine.status === "待机" ? "idle" :
                        turbine.status === "故障" ? "fault" : "maintenance"
                      }
                      size="lg"
                      withDot
                      pulse
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-sm text-white/70">
                    <span className="flex items-center gap-1.5">
                      <Gauge className="w-4 h-4" />
                      {turbine.position}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Zap className="w-4 h-4" />
                      {turbine.model} / {turbine.capacity}MW
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4" />
                      投运于 {turbine.commissionDate}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => navigate(`/workorders/create?turbineCode=${turbine.code}`)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-medium transition-colors"
                >
                  <Wrench className="w-4 h-4" />
                  创建工单
                </button>
                <button
                  onClick={() => navigate(`/reports?turbine=${turbine.id}`)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-medium transition-colors"
                >
                  <FileText className="w-4 h-4" />
                  运行报告
                </button>
                <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-primary hover:bg-white/90 text-sm font-medium transition-colors shadow-sm">
                  <Download className="w-4 h-4" />
                  导出数据
                </button>
              </div>
            </div>
          </div>

          {/* 关键指标摘要 */}
          <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-slate-100 dark:divide-slate-700">
            <div className="p-4 text-center">
              <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">累计发电量</div>
              <div className="text-xl font-bold text-slate-800 dark:text-slate-100 font-display tabular-nums">
                {(turbine.totalGeneration / 10000).toFixed(2)}
                <span className="text-sm font-normal text-slate-400 ml-1">万MWh</span>
              </div>
            </div>
            <div className="p-4 text-center">
              <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">累计运行时长</div>
              <div className="text-xl font-bold text-slate-800 dark:text-slate-100 font-display tabular-nums">
                {(turbine.operationHours / 8760).toFixed(2)}
                <span className="text-sm font-normal text-slate-400 ml-1">年</span>
              </div>
            </div>
            <div className="p-4 text-center">
              <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">可用率</div>
              <div className="text-xl font-bold text-success font-display tabular-nums">
                97.2
                <span className="text-sm font-normal text-slate-400 ml-1">%</span>
              </div>
            </div>
            <div className="p-4 text-center">
              <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">关联工单</div>
              <div className="text-xl font-bold text-secondary font-display tabular-nums">
                {relatedWorkOrders.length}
                <span className="text-sm font-normal text-slate-400 ml-1">单</span>
              </div>
            </div>
          </div>

          {/* Tab导航 */}
          <div className="border-t border-slate-100 dark:border-slate-700 px-2">
            <div className="flex overflow-x-auto no-scrollbar">
              {tabs.map((tab, idx) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={cn(
                      "group relative flex items-center gap-2 px-5 py-4 whitespace-nowrap",
                      "text-sm font-medium transition-all duration-200",
                      "border-b-2 -mb-px",
                      isActive
                        ? "text-primary dark:text-secondary border-primary dark:border-secondary"
                        : "text-slate-500 dark:text-slate-400 border-transparent hover:text-slate-700 dark:hover:text-slate-200 hover:border-slate-200 dark:hover:border-slate-700"
                    )}
                    style={{ animationDelay: `${idx * 30}ms` }}
                  >
                    <Icon className={cn("w-4 h-4 transition-transform", isActive && "scale-110")} />
                    <span>{tab.label}</span>
                    {tab.badge !== undefined && tab.badge > 0 && (
                      <span
                        className={cn(
                          "inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-bold",
                          isActive
                            ? "bg-primary/10 text-primary dark:bg-secondary/20 dark:text-secondary"
                            : "bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400"
                        )}
                      >
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Tab内容区域 */}
        <div>
          {/* 基础信息 */}
          {activeTab === "basic" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* 风机参数卡片 */}
              <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-ocean-sm border border-slate-100 dark:border-slate-700">
                <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-4">
                  风机技术参数
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {[
                    { label: "风机型号", value: turbine.model, icon: Gauge },
                    { label: "额定容量", value: `${turbine.capacity} MW`, icon: Zap },
                    { label: "轮毂高度", value: `${turbine.params.hubHeight} m`, icon: Activity },
                    { label: "叶轮直径", value: `${turbine.params.rotorDiameter} m`, icon: Wind },
                    { label: "额定风速", value: `${turbine.params.ratedWindSpeed} m/s`, icon: Wind },
                    { label: "切入风速", value: "3.0 m/s", icon: Wind },
                    { label: "切出风速", value: "25.0 m/s", icon: Wind },
                    { label: "制造商", value: "上海电气", icon: Cpu },
                    { label: "出厂编号", value: `SE-${turbine.code.slice(-6)}`, icon: Shield },
                    { label: "投运日期", value: turbine.commissionDate, icon: Calendar },
                    { label: "上次维护", value: "2026-05-20", icon: Wrench },
                    { label: "下次维护", value: "2026-07-20", icon: Calendar },
                  ].map((item, idx) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.label}
                        className="p-3 rounded-xl bg-slate-50 dark:bg-slate-700/30 border border-slate-100 dark:border-slate-700"
                        style={{ animationDelay: `${idx * 30}ms` }}
                      >
                        <div className="flex items-center gap-2 mb-1.5">
                          <Icon className="w-3.5 h-3.5 text-secondary" />
                          <span className="text-xs text-slate-500 dark:text-slate-400">{item.label}</span>
                        </div>
                        <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                          {item.value}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 位置与备注 */}
              <div className="space-y-6">
                <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-ocean-sm border border-slate-100 dark:border-slate-700">
                  <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-4">
                    地理信息
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500 dark:text-slate-400">机位位置</span>
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{turbine.position}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500 dark:text-slate-400">所属区域</span>
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{turbine.position.slice(0, 2)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500 dark:text-slate-400">纬度</span>
                      <span className="text-sm font-mono text-slate-700 dark:text-slate-200">34.72°N</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-500 dark:text-slate-400">经度</span>
                      <span className="text-sm font-mono text-slate-700 dark:text-slate-200">119.52°E</span>
                    </div>
                    <div className="h-32 mt-3 rounded-xl bg-gradient-to-br from-ocean-sky/30 via-secondary/20 to-ocean-teal/30 flex items-center justify-center border border-dashed border-slate-200 dark:border-slate-700">
                      <div className="text-center">
                        <div className="w-8 h-8 mx-auto mb-2 rounded-full bg-secondary/20 flex items-center justify-center">
                          <Gauge className="w-4 h-4 text-secondary" />
                        </div>
                        <span className="text-xs text-slate-400">地图视图</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-ocean-sm border border-slate-100 dark:border-slate-700">
                  <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-4">
                    运维说明
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    该风机为 {turbine.model} 机型，位于{turbine.position.slice(0, 2)}海域，
                    运行状态{turbine.status}。定期巡检周期为2个月/次，齿轮箱润滑油每12个月更换一次，
                    叶片检测每24个月进行一次。当前累计运行时间超过{turbine.operationHours.toLocaleString()}小时，
                    设备健康状况良好。
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 实时参数 */}
          {activeTab === "realtime" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {realtimeParams.map((param, idx) => (
                  <div key={param.label} style={{ animationDelay: `${idx * 50}ms` }}>
                    {renderGauge(param)}
                  </div>
                ))}
              </div>

              {/* 电气参数进度条 */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-ocean-sm border border-slate-100 dark:border-slate-700">
                <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-4">
                  电气参数详情
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { label: "电网电压", value: 690, unit: "V", max: 800, color: "bg-secondary", percent: 86 },
                    { label: "电网频率", value: 50.02, unit: "Hz", max: 52, color: "bg-success", percent: 96 },
                    { label: "A相电流", value: 1280, unit: "A", max: 1800, color: "bg-primary", percent: 71 },
                    { label: "B相电流", value: 1275, unit: "A", max: 1800, color: "bg-primary", percent: 70 },
                    { label: "C相电流", value: 1282, unit: "A", max: 1800, color: "bg-primary", percent: 71 },
                    { label: "无功功率", value: 0.35, unit: "MVar", max: 1, color: "bg-warning", percent: 35 },
                  ].map((item, idx) => (
                    <div key={item.label} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-700/30">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs text-slate-500 dark:text-slate-400">{item.label}</span>
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
                          {item.value} <span className="text-xs font-normal text-slate-400">{item.unit}</span>
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                        <div
                          className={cn("h-full rounded-full transition-all duration-1000", item.color)}
                          style={{ width: `${item.percent}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 检修记录 - 时间线 */}
          {activeTab === "maintenance" && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-ocean-sm border border-slate-100 dark:border-slate-700">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                  检修维护记录
                </h3>
                <button className="text-xs text-secondary hover:underline font-medium">
                  导出检修报告
                </button>
              </div>

              <div className="relative">
                <div className="absolute left-4 top-2 bottom-2 w-0.5 bg-gradient-to-b from-primary via-secondary to-success" />

                <div className="space-y-6">
                  {turbine.maintenanceRecords.map((record, idx) => (
                    <div key={record.id} className="relative pl-12" style={{ animationDelay: `${idx * 60}ms` }}>
                      <div className={cn(
                        "absolute left-0 top-1 w-8 h-8 rounded-full border-4 border-white dark:border-slate-800 shadow-sm flex items-center justify-center",
                        record.result === "正常"
                          ? "bg-success"
                          : record.result === "更换部件"
                          ? "bg-warning"
                          : "bg-secondary"
                      )}>
                        <Wrench className="w-3.5 h-3.5 text-white" />
                      </div>

                      <div className="bg-slate-50 dark:bg-slate-700/30 rounded-xl p-4 border border-slate-100 dark:border-slate-700 hover:shadow-ocean-sm transition-shadow">
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-3">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                {record.type}
                              </h4>
                              <StatusBadge
                                variant={
                                  record.result === "正常"
                                    ? "success"
                                    : record.result === "更换部件"
                                    ? "warning"
                                    : "secondary"
                                }
                                size="sm"
                              >
                                {record.result}
                              </StatusBadge>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {record.description}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 text-xs text-slate-400 shrink-0">
                            <Calendar className="w-3 h-3" />
                            {record.date}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-dashed border-slate-200 dark:border-slate-600">
                          <div>
                            <span className="text-[10px] text-slate-400 block">检修人员</span>
                            <span className="text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1">
                              <Users className="w-3 h-3" />
                              {record.technician}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 block">工作工时</span>
                            <span className="text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {record.duration} 小时
                            </span>
                          </div>
                          <div className="sm:col-span-2">
                            <span className="text-[10px] text-slate-400 block">更换备件</span>
                            <span className="text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1">
                              <Package className="w-3 h-3" />
                              {record.result === "更换部件" ? "齿轮箱滤芯 × 2、主轴润滑脂 5kg" : "无"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 故障历史 */}
          {activeTab === "faults" && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-ocean-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
                <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                  故障历史记录
                </h3>
                <div className="flex items-center gap-2 text-xs">
                  <StatusBadge variant="danger" size="sm">紧急 {faultHistory.filter(f => f.priority === "紧急").length}</StatusBadge>
                  <StatusBadge variant="warning" size="sm">高 {faultHistory.filter(f => f.priority === "高").length}</StatusBadge>
                </div>
              </div>

              {faultHistory.length === 0 ? (
                <div className="py-16 text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-success/10 flex items-center justify-center">
                    <Shield className="w-8 h-8 text-success" />
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">暂无故障记录，运行状态良好</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[800px]">
                    <thead>
                      <tr className="bg-slate-50/80 dark:bg-slate-700/30">
                        <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                          故障代码
                        </th>
                        <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                          故障描述
                        </th>
                        <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                          分类
                        </th>
                        <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                          优先级
                        </th>
                        <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                          发生时间
                        </th>
                        <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                          处理人
                        </th>
                        <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                          状态
                        </th>
                        <th className="px-5 py-3 text-center text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                          操作
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                      {faultHistory.map((wo, idx) => (
                        <tr
                          key={wo.id}
                          className="hover:bg-slate-50/60 dark:hover:bg-slate-700/20 transition-colors"
                          style={{ animationDelay: `${idx * 30}ms` }}
                        >
                          <td className="px-5 py-4">
                            <span className="font-mono text-xs text-primary dark:text-secondary font-semibold">
                              {wo.faultCode}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <div className="max-w-xs">
                              <div className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
                                {wo.faultTitle}
                              </div>
                              <div className="text-xs text-slate-400 truncate mt-0.5">
                                {wo.faultDescription.slice(0, 30)}...
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            <StatusBadge variant="info" size="sm">{wo.category}</StatusBadge>
                          </td>
                          <td className="px-5 py-4">
                            <PriorityBadge priority={wo.priority === "紧急" ? "critical" : wo.priority === "高" ? "high" : wo.priority === "中" ? "medium" : "low"} />
                          </td>
                          <td className="px-5 py-4">
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              {wo.occurrenceTime.slice(0, 16).replace("T", " ")}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <span className="text-sm text-slate-700 dark:text-slate-200">
                              {wo.assignee || "-"}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <WorkOrderStatusBadge status={
                              wo.status === "待受理" ? "created" :
                              wo.status === "已分派" ? "assigned" :
                              wo.status === "处理中" ? "in_progress" :
                              wo.status === "待验收" ? "completed" : "closed"
                            } />
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                onClick={() => navigate(`/workorders/${wo.id}`)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-primary hover:bg-primary/10 transition-colors"
                                title="查看工单"
                              >
                                <FileText className="w-4 h-4" />
                              </button>
                              <ChevronRight className="w-4 h-4 text-slate-300" />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
