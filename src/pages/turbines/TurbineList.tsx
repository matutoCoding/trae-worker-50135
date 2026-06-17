import { useState, useMemo } from "react";
import {
  Search,
  Filter,
  LayoutGrid,
  List,
  ChevronDown,
  Eye,
  Wrench,
  FileText,
  Zap,
  Clock,
  Thermometer,
  Gauge,
  ChevronRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import { StatusBadge, TurbineStatusBadge, PriorityBadge } from "@/components/ui/StatusBadge";
import { turbines, type TurbineStatus, type TurbineModel } from "@/data/turbines";
import { cn } from "@/lib/utils";

type ViewMode = "table" | "card";

const STATUS_DOT_COLORS: Record<TurbineStatus, string> = {
  "运行": "bg-emerald-500",
  "待机": "bg-sky-400",
  "故障": "bg-red-500",
  "检修": "bg-amber-500",
};

export default function TurbineList() {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const [searchKeyword, setSearchKeyword] = useState("");
  const [filterArea, setFilterArea] = useState<string>("全部");
  const [filterStatus, setFilterStatus] = useState<TurbineStatus | "全部">("全部");
  const [filterModel, setFilterModel] = useState<TurbineModel | "全部">("全部");
  const [showFilters, setShowFilters] = useState(true);

  const filteredTurbines = useMemo(() => {
    return turbines.filter((t) => {
      if (searchKeyword) {
        const kw = searchKeyword.toLowerCase();
        if (
          !t.code.toLowerCase().includes(kw) &&
          !t.position.toLowerCase().includes(kw) &&
          !t.model.toLowerCase().includes(kw)
        ) {
          return false;
        }
      }
      if (filterArea !== "全部" && !t.position.startsWith(filterArea)) return false;
      if (filterStatus !== "全部" && t.status !== filterStatus) return false;
      if (filterModel !== "全部" && t.model !== filterModel) return false;
      return true;
    });
  }, [searchKeyword, filterArea, filterStatus, filterModel]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { 全部: turbines.length };
    turbines.forEach((t) => {
      counts[t.status] = (counts[t.status] || 0) + 1;
    });
    return counts;
  }, []);

  const formatHours = (hours: number): string => {
    const years = Math.floor(hours / 8760);
    const remain = hours % 8760;
    if (years > 0) return `${years}年${Math.floor(remain / 24)}天`;
    return `${Math.floor(hours / 24)}天${hours % 24}时`;
  };

  const formatGeneration = (gen: number): string => {
    if (gen >= 10000) return `${(gen / 10000).toFixed(2)}万`;
    if (gen >= 1000) return `${(gen / 1000).toFixed(1)}K`;
    return gen.toString();
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* 页面标题 */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-slate-100">
              风机台账管理
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              共 {turbines.length} 台风机，当前筛选结果 {filteredTurbines.length} 台
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate("/turbines/map")}
              className="px-4 py-2 rounded-xl text-sm font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-secondary hover:text-secondary transition-colors"
            >
              拓扑视图
            </button>
            <button
              onClick={() => navigate("/turbines/create")}
              className="px-4 py-2 rounded-xl text-sm font-medium bg-primary text-white hover:bg-primary/90 transition-colors shadow-ocean-sm"
            >
              新增风机
            </button>
          </div>
        </div>

        {/* 状态概览卡片 */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {(["全部", "运行", "待机", "故障"] as const).map((status, idx) => {
            const count = statusCounts[status] || 0;
            const active = filterStatus === status;
            return (
              <button
                key={status}
                onClick={() => setFilterStatus(status === "全部" ? "全部" : status as TurbineStatus)}
                className={cn(
                  "p-4 rounded-xl border-2 transition-all text-left",
                  active
                    ? "border-primary bg-primary/5 shadow-ocean-sm"
                    : "border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-200 dark:hover:border-slate-600"
                )}
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span
                    className={cn(
                      "text-sm font-medium",
                      active ? "text-primary" : "text-slate-600 dark:text-slate-300"
                    )}
                  >
                    {status === "全部" ? "全部风机" : `${status}中`}
                  </span>
                  {status !== "全部" && (
                    <span className={cn("w-2.5 h-2.5 rounded-full", STATUS_DOT_COLORS[status as TurbineStatus])} />
                  )}
                </div>
                <div
                  className={cn(
                    "text-2xl font-bold",
                    active ? "text-primary" : "text-slate-800 dark:text-slate-100"
                  )}
                >
                  {count}
                  <span className="text-sm font-normal text-slate-400 ml-1">台</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* 筛选区域 */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-ocean-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
          {/* 搜索栏 + 视图切换 */}
          <div className="p-4 border-b border-slate-100 dark:border-slate-700">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="搜索风机编号、机位、型号..."
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700/50 text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all"
                />
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors",
                    showFilters
                      ? "bg-primary/10 text-primary border border-primary/20"
                      : "bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-secondary hover:text-secondary"
                  )}
                >
                  <Filter className="w-4 h-4" />
                  <span>筛选</span>
                  <ChevronDown
                    className={cn("w-4 h-4 transition-transform", showFilters && "rotate-180")}
                  />
                </button>
                <div className="flex bg-slate-100 dark:bg-slate-700 rounded-xl p-1">
                  <button
                    onClick={() => setViewMode("table")}
                    className={cn(
                      "p-2 rounded-lg transition-all",
                      viewMode === "table"
                        ? "bg-white dark:bg-slate-600 text-primary shadow-sm"
                        : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    )}
                    title="表格视图"
                  >
                    <List className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setViewMode("card")}
                    className={cn(
                      "p-2 rounded-lg transition-all",
                      viewMode === "card"
                        ? "bg-white dark:bg-slate-600 text-primary shadow-sm"
                        : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    )}
                    title="拓扑卡片"
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 展开的筛选选项 */}
          {showFilters && (
            <div className="px-4 py-3 bg-slate-50/50 dark:bg-slate-700/20 border-b border-slate-100 dark:border-slate-700">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                    所属区域
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {["全部", "A区", "B区", "C区"].map((area) => (
                      <button
                        key={area}
                        onClick={() => setFilterArea(area)}
                        className={cn(
                          "px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
                          filterArea === area
                            ? "bg-primary text-white shadow-sm"
                            : "bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-secondary hover:text-secondary"
                        )}
                      >
                        {area}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                    运行状态
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {(["全部", "运行", "待机", "故障", "检修"] as const).map((status) => (
                      <button
                        key={status}
                        onClick={() => setFilterStatus(status)}
                        className={cn(
                          "px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
                          filterStatus === status
                            ? "bg-primary text-white shadow-sm"
                            : "bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-secondary hover:text-secondary"
                        )}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                    风机型号
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {(["全部", "6.25MW", "8MW", "10MW"] as const).map((model) => (
                      <button
                        key={model}
                        onClick={() => setFilterModel(model)}
                        className={cn(
                          "px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
                          filterModel === model
                            ? "bg-primary text-white shadow-sm"
                            : "bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-secondary hover:text-secondary"
                        )}
                      >
                        {model}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 内容区域 */}
          <div className="p-4">
            {filteredTurbines.length === 0 ? (
              <div className="py-16 text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
                  <Search className="w-8 h-8 text-slate-400" />
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400">未找到符合条件的风机</p>
                <button
                  onClick={() => {
                    setSearchKeyword("");
                    setFilterArea("全部");
                    setFilterStatus("全部");
                    setFilterModel("全部");
                  }}
                  className="mt-3 text-xs text-secondary hover:underline font-medium"
                >
                  清除筛选条件
                </button>
              </div>
            ) : viewMode === "table" ? (
              /* 表格视图 */
              <div className="overflow-x-auto -mx-4">
                <table className="w-full min-w-[900px]">
                  <thead>
                    <tr className="bg-slate-50/80 dark:bg-slate-700/30">
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        编号
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        机位
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        型号
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        容量
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        投运日期
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        状态
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        累计发电
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        运行时长
                      </th>
                      <th className="px-6 py-3 text-center text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                    {filteredTurbines.map((t, idx) => (
                      <tr
                        key={t.id}
                        onClick={() => navigate(`/turbines/${t.id}`)}
                        className="hover:bg-slate-50/60 dark:hover:bg-slate-700/20 transition-colors cursor-pointer group"
                        style={{ animationDelay: `${idx * 30}ms` }}
                      >
                        <td className="px-6 py-4">
                          <span className="font-mono text-sm font-semibold text-primary dark:text-secondary">
                            {t.code}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-slate-700 dark:text-slate-200">{t.position}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-slate-600 dark:text-slate-300">{t.model}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                            {t.capacity} MW
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-slate-500 dark:text-slate-400">
                            {t.commissionDate}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <TurbineStatusBadge
                            status={
                              t.status === "运行" ? "running" :
                              t.status === "待机" ? "idle" :
                              t.status === "故障" ? "fault" : "maintenance"
                            }
                            pulse={t.status === "运行" || t.status === "故障"}
                          />
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Zap className="w-3.5 h-3.5 text-success" />
                            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                              {formatGeneration(t.totalGeneration)}
                              <span className="text-xs font-normal text-slate-400 ml-0.5">MWh</span>
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Clock className="w-3.5 h-3.5 text-secondary" />
                            <span className="text-sm text-slate-600 dark:text-slate-300">
                              {formatHours(t.operationHours)}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/turbines/${t.id}`);
                              }}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-primary hover:bg-primary/10 transition-colors"
                              title="查看详情"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/workorders/create?turbine=${t.id}`);
                              }}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-warning hover:bg-warning/10 transition-colors"
                              title="创建工单"
                            >
                              <Wrench className="w-4 h-4" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/reports?turbine=${t.id}`);
                              }}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-secondary hover:bg-secondary/10 transition-colors"
                              title="运行报告"
                            >
                              <FileText className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              /* 拓扑卡片视图 - 3行5列 */
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                {filteredTurbines.map((t, idx) => (
                  <div
                    key={t.id}
                    onClick={() => navigate(`/turbines/${t.id}`)}
                    className={cn(
                      "group relative rounded-xl border-2 p-4 cursor-pointer transition-all hover:shadow-ocean-md hover:-translate-y-0.5",
                      t.status === "运行"
                        ? "border-emerald-200 dark:border-emerald-800/50 bg-emerald-50/40 dark:bg-emerald-900/10"
                        : t.status === "故障"
                        ? "border-red-200 dark:border-red-800/50 bg-red-50/40 dark:bg-red-900/10"
                        : t.status === "检修"
                        ? "border-amber-200 dark:border-amber-800/50 bg-amber-50/40 dark:bg-amber-900/10"
                        : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                    )}
                    style={{ animationDelay: `${idx * 40}ms` }}
                  >
                    {/* 状态指示灯 */}
                    <div className="absolute top-3 right-3">
                      <span className="relative flex h-3 w-3">
                        {(t.status === "运行" || t.status === "故障") && (
                          <span
                            className={cn(
                              "animate-ping absolute inline-flex h-full w-full rounded-full opacity-75",
                              STATUS_DOT_COLORS[t.status]
                            )}
                          />
                        )}
                        <span className={cn("relative inline-flex rounded-full h-3 w-3", STATUS_DOT_COLORS[t.status])} />
                      </span>
                    </div>

                    {/* 编号 */}
                    <div className="mb-3">
                      <span className="font-mono text-base font-bold text-slate-800 dark:text-slate-100">
                        {t.code.replace("WTG-", "#")}
                      </span>
                    </div>

                    {/* 核心参数 */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                          <Gauge className="w-3 h-3" />
                          容量
                        </span>
                        <span className="font-semibold text-slate-700 dark:text-slate-200">{t.capacity}MW</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                          <Zap className="w-3 h-3" />
                          发电
                        </span>
                        <span className="font-semibold text-slate-700 dark:text-slate-200">
                          {formatGeneration(t.totalGeneration)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                          <Thermometer className="w-3 h-3" />
                          型号
                        </span>
                        <span className="font-semibold text-slate-700 dark:text-slate-200">{t.model}</span>
                      </div>
                    </div>

                    {/* 底部状态 */}
                    <div className="mt-3 pt-3 border-t border-dashed border-slate-200 dark:border-slate-600 flex items-center justify-between">
                      <span className="text-[10px] text-slate-400 truncate">{t.position.slice(0, 6)}</span>
                      <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
