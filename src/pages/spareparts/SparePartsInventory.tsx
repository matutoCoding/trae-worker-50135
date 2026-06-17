import { useState, useMemo } from "react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import {
  Package,
  DollarSign,
  AlertTriangle,
  TrendingDown,
  Search,
  ArrowDownToLine,
  ArrowUpFromLine,
  GitBranch,
  Download,
  ChevronRight,
  X,
} from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import { StatCard, StatCardGroup } from "@/components/ui/StatCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { spareParts, stockWarnings } from "@/data/spareparts";
import type { SparePart, PartCategory } from "@/data/spareparts";
import { cn } from "@/lib/utils";

const CATEGORY_TABS: { key: PartCategory | "all"; label: string; color: string }[] = [
  { key: "all", label: "全部", color: "#3E92CC" },
  { key: "电气", label: "电气类", color: "#0A2463" },
  { key: "机械", label: "机械类", color: "#219EBC" },
  { key: "液压", label: "液压类", color: "#2EC4B6" },
  { key: "耗材", label: "耗材类", color: "#FFB703" },
];

const CATEGORY_COLORS: Record<string, string> = {
  电气: "#0A2463",
  机械: "#219EBC",
  液压: "#2EC4B6",
  耗材: "#FFB703",
};

function formatCurrency(value: number): string {
  if (value >= 10000) {
    return `¥${(value / 10000).toFixed(2)}万`;
  }
  return `¥${value.toLocaleString("zh-CN")}`;
}

function getStockStatus(part: SparePart): {
  variant: "success" | "warning" | "danger";
  label: string;
} {
  if (part.stockQuantity === 0) {
    return { variant: "danger", label: "短缺" };
  }
  if (part.stockQuantity < part.safetyStock) {
    return { variant: "warning", label: "预警" };
  }
  return { variant: "success", label: "正常" };
}

function getProgressColor(ratio: number): string {
  if (ratio < 0.5) return "bg-danger";
  if (ratio < 1) return "bg-warning";
  return "bg-success";
}

export default function SparePartsInventory() {
  const [activeTab, setActiveTab] = useState<PartCategory | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPart, setSelectedPart] = useState<SparePart | null>(null);

  const stats = useMemo(() => {
    const totalSKU = spareParts.length;
    const totalValue = spareParts.reduce((sum, p) => sum + p.totalValue, 0);
    const warningCount = stockWarnings.length;
    const monthlyOutbound = spareParts.reduce((sum, p) => {
      return (
        sum +
        p.transactions
          .filter((t) => t.type === "出库")
          .reduce((s, t) => s + t.quantity * p.unitPrice, 0)
      );
    }, 0);
    return { totalSKU, totalValue, warningCount, monthlyOutbound };
  }, []);

  const filteredParts = useMemo(() => {
    return spareParts.filter((p) => {
      const matchCategory = activeTab === "all" || p.category === activeTab;
      const matchSearch =
        !searchQuery ||
        p.partNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCategory && matchSearch;
    });
  }, [activeTab, searchQuery]);

  const pieData = useMemo(() => {
    const parts = activeTab === "all" ? spareParts : filteredParts;
    const byCategory = parts.reduce<Record<string, number>>((acc, p) => {
      acc[p.category] = (acc[p.category] || 0) + p.totalValue;
      return acc;
    }, {});
    return Object.entries(byCategory).map(([name, value]) => ({
      name,
      value: Math.round(value),
    }));
  }, [activeTab, filteredParts]);

  const activeWarnings = useMemo(() => {
    if (activeTab === "all") return stockWarnings;
    return stockWarnings.filter((p) => p.category === activeTab);
  }, [activeTab]);

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in-up">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-slate-100">
              备件库存管理
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              实时监控备件库存状态、预警信息及出入库记录
            </p>
          </div>
        </div>

        <StatCardGroup columns={4}>
          <StatCard
            title="总SKU数"
            value={stats.totalSKU}
            unit="个"
            icon={Package}
            variant="primary"
            trendValue={3.2}
            trendLabel="较上月"
          />
          <StatCard
            title="总库存金额"
            value={stats.totalValue}
            prefix="¥"
            decimals={0}
            icon={DollarSign}
            variant="ocean"
            trendValue={5.8}
            trendLabel="较上月"
          />
          <StatCard
            title="预警项数"
            value={stats.warningCount}
            unit="项"
            icon={AlertTriangle}
            variant="warning"
            trendValue={-12.5}
            trendLabel="较上月"
          />
          <StatCard
            title="本月出库金额"
            value={stats.monthlyOutbound}
            prefix="¥"
            decimals={0}
            icon={TrendingDown}
            variant="success"
            trendValue={8.3}
            trendLabel="较上月"
          />
        </StatCardGroup>

        <div className="flex items-center gap-1 border-b border-slate-100 dark:border-slate-700 -mx-4 md:-mx-6 lg:-mx-8 px-4 md:px-6 lg:px-8">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "relative px-4 py-3 text-sm font-medium transition-all duration-200 border-b-2 -mb-px",
                activeTab === tab.key
                  ? "text-primary border-primary dark:text-secondary dark:border-secondary"
                  : "text-slate-500 border-transparent hover:text-slate-700 hover:border-slate-200 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:border-slate-700"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-1 space-y-6">
            <div className="base-card p-5">
              <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-4">
                库存总览（按分类金额）
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {pieData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={CATEGORY_COLORS[entry.name] || "#94A3B8"}
                          stroke="white"
                          strokeWidth={2}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number) => formatCurrency(value)}
                      contentStyle={{
                        borderRadius: "12px",
                        border: "none",
                        boxShadow: "0 4px 16px rgba(2,48,71,0.12)",
                      }}
                    />
                    <Legend
                      formatter={(value) => (
                        <span className="text-xs text-slate-600 dark:text-slate-300">
                          {value}
                        </span>
                      )}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="base-card p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                  库存预警列表
                </h3>
                <StatusBadge variant="danger" size="sm">
                  {activeWarnings.length} 项
                </StatusBadge>
              </div>
              <div className="space-y-2 max-h-80 overflow-y-auto -mx-2 px-2">
                {activeWarnings.length === 0 ? (
                  <div className="text-center py-8 text-sm text-slate-400">
                    暂无预警信息
                  </div>
                ) : (
                  activeWarnings.map((part) => {
                    const status = getStockStatus(part);
                    return (
                      <div
                        key={part.id}
                        onClick={() => setSelectedPart(part)}
                        className={cn(
                          "p-3 rounded-lg cursor-pointer transition-all duration-200",
                          "border border-danger/20 bg-danger/5 hover:bg-danger/10",
                          selectedPart?.id === part.id &&
                            "ring-2 ring-danger/40 bg-danger/15"
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
                              {part.name}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                              {part.partNumber}
                            </p>
                          </div>
                          <StatusBadge variant={status.variant} size="sm">
                            {status.label}
                          </StatusBadge>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xs text-danger font-medium">
                            {part.warningType}
                          </span>
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            {part.stockQuantity}/{part.safetyStock}
                            {part.unit}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          <div className="xl:col-span-2 space-y-6">
            <div className="base-card p-5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
                <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                  备件清单
                </h3>
                <div className="flex flex-wrap items-center gap-2">
                  <button className="btn btn-success text-xs">
                    <ArrowDownToLine className="w-3.5 h-3.5" />
                    入库
                  </button>
                  <button className="btn btn-primary text-xs">
                    <ArrowUpFromLine className="w-3.5 h-3.5" />
                    出库
                  </button>
                  <button className="btn btn-secondary text-xs">
                    <GitBranch className="w-3.5 h-3.5" />
                    调拨
                  </button>
                  <button className="btn btn-ghost text-xs border border-slate-200 dark:border-slate-600">
                    <Download className="w-3.5 h-3.5" />
                    导出
                  </button>
                </div>
              </div>

              <div className="relative mb-4">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="搜索零件号或名称..."
                  className="input-search"
                />
              </div>

              <div className="overflow-x-auto -mx-5">
                <table className="w-full min-w-[900px]">
                  <thead>
                    <tr className="border-y border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
                      <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        零件号
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        名称
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        分类
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        库存/安全库存
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        仓库
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        库存价值
                      </th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        状态
                      </th>
                      <th className="px-5 py-3 text-center text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        操作
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                    {filteredParts.map((part) => {
                      const status = getStockStatus(part);
                      const ratio = part.stockQuantity / Math.max(1, part.safetyStock);
                      const progress = Math.min(100, ratio * 50);
                      return (
                        <tr
                          key={part.id}
                          className={cn(
                            "transition-colors duration-150 hover:bg-slate-50/80 dark:hover:bg-slate-800/40",
                            part.isWarning && "bg-danger/[0.03]"
                          )}
                        >
                          <td className="px-5 py-3.5 text-sm font-mono text-primary dark:text-secondary font-medium">
                            {part.partNumber}
                          </td>
                          <td className="px-4 py-3.5 text-sm text-slate-800 dark:text-slate-100 font-medium">
                            {part.name}
                          </td>
                          <td className="px-4 py-3.5">
                            <span
                              className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
                              style={{
                                backgroundColor: `${CATEGORY_COLORS[part.category]}15`,
                                color: CATEGORY_COLORS[part.category],
                              }}
                            >
                              {part.category}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 min-w-[160px]">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                {part.stockQuantity}
                                <span className="text-xs text-slate-400 ml-1">
                                  {part.unit}
                                </span>
                              </span>
                              <span className="text-xs text-slate-400">
                                / {part.safetyStock}
                              </span>
                            </div>
                            <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                              <div
                                className={cn(
                                  "h-full rounded-full transition-all duration-500",
                                  getProgressColor(ratio)
                                )}
                                style={{ width: `${progress}%` }}
                              />
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-sm text-slate-600 dark:text-slate-300">
                            <div>{part.warehouse}</div>
                            <div className="text-xs text-slate-400">
                              {part.location}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 text-sm text-right font-semibold text-slate-800 dark:text-slate-100 tabular-nums">
                            {formatCurrency(part.totalValue)}
                          </td>
                          <td className="px-4 py-3.5 text-center">
                            <StatusBadge variant={status.variant} size="sm">
                              {status.label}
                            </StatusBadge>
                          </td>
                          <td className="px-5 py-3.5 text-center">
                            <button
                              onClick={() => setSelectedPart(part)}
                              className="inline-flex items-center gap-1 text-xs text-primary hover:text-primary-600 dark:text-secondary dark:hover:text-secondary-400 font-medium transition-colors"
                            >
                              记录
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {filteredParts.length === 0 && (
                <div className="text-center py-12 text-sm text-slate-400">
                  未找到匹配的备件
                </div>
              )}
            </div>
          </div>
        </div>

        {selectedPart && (
          <div className="base-card p-5">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                  出入库记录 - {selectedPart.name}
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                  零件号：{selectedPart.partNumber} · 最近10条交易记录
                </p>
              </div>
              <button
                onClick={() => setSelectedPart(null)}
                className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-x-auto -mx-5">
              <table className="w-full min-w-[700px]">
                <thead>
                  <tr className="border-y border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
                    <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      日期
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      类型
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      数量
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      关联单号
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      操作人
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      备注
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                  {selectedPart.transactions.slice(0, 10).map((tx) => (
                    <tr
                      key={tx.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="px-5 py-3 text-sm text-slate-600 dark:text-slate-300 tabular-nums">
                        {tx.date}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge
                          variant={tx.type === "入库" ? "success" : "primary"}
                          size="sm"
                        >
                          {tx.type}
                        </StatusBadge>
                      </td>
                      <td
                        className={cn(
                          "px-4 py-3 text-sm font-semibold text-right tabular-nums",
                          tx.type === "入库"
                            ? "text-success"
                            : "text-primary dark:text-secondary"
                        )}
                      >
                        {tx.type === "入库" ? "+" : "-"}
                        {tx.quantity} {selectedPart.unit}
                      </td>
                      <td className="px-4 py-3 text-sm font-mono text-slate-600 dark:text-slate-300">
                        {tx.relatedOrder || "-"}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-300">
                        {tx.operator}
                      </td>
                      <td className="px-5 py-3 text-sm text-slate-500 dark:text-slate-400">
                        {tx.remark || "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
