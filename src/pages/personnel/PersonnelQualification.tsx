import { useState, useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import {
  Users,
  Award,
  Clock,
  Shield,
  Search,
  Grid3X3,
  List,
  Phone,
  Eye,
  Filter,
  ChevronDown,
  AlertCircle,
  Mountain,
  Zap,
  Flame,
  Anchor,
} from "lucide-react";
import AppLayout from "@/components/layout/AppLayout";
import { StatCard, StatCardGroup } from "@/components/ui/StatCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { personnel } from "@/data/personnel";
import type { Personnel, Qualification, Team, Position } from "@/data/personnel";
import { cn } from "@/lib/utils";

const CERT_ICON_MAP: Record<string, typeof Mountain> = {
  高空作业证: Mountain,
  登高架设作业证: Mountain,
  低压电工证: Zap,
  高压电工证: Zap,
  焊工证: Flame,
  起重机械作业证: Anchor,
  海上作业安全培训证: Anchor,
  救生艇筏操作证: Anchor,
  急救员证: Shield,
  有限空间作业证: Shield,
};

const CERT_COLOR_MAP: Record<string, string> = {
  高空作业证: "#0A2463",
  登高架设作业证: "#0A2463",
  低压电工证: "#FFB703",
  高压电工证: "#FB8500",
  焊工证: "#E63946",
  起重机械作业证: "#219EBC",
  海上作业安全培训证: "#3E92CC",
  救生艇筏操作证: "#2EC4B6",
  急救员证: "#E63946",
  有限空间作业证: "#023047",
};

const TEAM_OPTIONS: (Team | "all")[] = [
  "all",
  "运维一队",
  "运维二队",
  "运维三队",
  "安全部",
  "技术部",
  "物资部",
  "综合管理部",
];

const POSITION_OPTIONS: (Position | "all")[] = [
  "all",
  "项目经理",
  "运维主管",
  "运维工程师",
  "高级技术员",
  "技术员",
  "安全管理员",
  "质量工程师",
  "船务调度",
  "仓管员",
  "资料员",
];

const CLIMBING_LEVELS = ["一级", "二级", "三级", "特级"];

function getAvatarColor(name: string): string {
  const colors = [
    "from-primary to-secondary",
    "from-ocean-teal to-secondary",
    "from-success to-ocean-teal",
    "from-warning to-orange-400",
    "from-ocean-navy to-primary",
    "from-secondary to-ocean-sky",
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

function getInitials(name: string): string {
  return name.slice(-2);
}

function getAllExpiringCerts(days: number = 30) {
  const result: {
    personnelId: string;
    personnelName: string;
    position: Position;
    team: Team;
    qualification: Qualification;
  }[] = [];

  personnel.forEach((p) => {
    p.qualifications.forEach((q) => {
      if (q.daysRemaining >= 0 && q.daysRemaining <= days) {
        result.push({
          personnelId: p.id,
          personnelName: p.name,
          position: p.position,
          team: p.team,
          qualification: q,
        });
      }
    });
  });

  return result.sort(
    (a, b) => a.qualification.daysRemaining - b.qualification.daysRemaining
  );
}

export default function PersonnelQualification() {
  const [viewMode, setViewMode] = useState<"card" | "list">("card");
  const [selectedTeam, setSelectedTeam] = useState<Team | "all">("all");
  const [selectedPosition, setSelectedPosition] = useState<Position | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [teamDropdownOpen, setTeamDropdownOpen] = useState(false);
  const [positionDropdownOpen, setPositionDropdownOpen] = useState(false);

  const stats = useMemo(() => {
    const total = personnel.length;
    const certified = personnel.filter((p) => p.qualifications.length > 0).length;
    const expiringCerts = getAllExpiringCerts(60);
    const expiringInsurance = personnel.filter((p) =>
      p.insurancePolicies.some((i) => i.status === "即将到期")
    ).length;
    return { total, certified, expiringCerts: expiringCerts.length, expiringInsurance };
  }, []);

  const filteredPersonnel = useMemo(() => {
    return personnel.filter((p) => {
      const matchTeam = selectedTeam === "all" || p.team === selectedTeam;
      const matchPosition =
        selectedPosition === "all" || p.position === selectedPosition;
      const matchSearch =
        !searchQuery ||
        p.name.includes(searchQuery) ||
        p.employeeCode.toLowerCase().includes(searchQuery.toLowerCase());
      return matchTeam && matchPosition && matchSearch;
    });
  }, [selectedTeam, selectedPosition, searchQuery]);

  const certDistribution = useMemo(() => {
    const countMap: Record<string, number> = {};
    personnel.forEach((p) => {
      p.qualifications.forEach((q) => {
        countMap[q.name] = (countMap[q.name] || 0) + 1;
      });
    });
    return Object.entries(countMap)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, []);

  const climbingStats = useMemo(() => {
    const levelCounts: Record<string, number> = {
      一级: 0,
      二级: 0,
      三级: 0,
      特级: 0,
    };
    personnel.forEach((p) => {
      const hasClimbing = p.qualifications.some(
        (q) => q.name.includes("登高") || q.name.includes("高空")
      );
      if (hasClimbing) {
        const level = CLIMBING_LEVELS[p.id.charCodeAt(p.id.length - 1) % 4];
        levelCounts[level]++;
      }
    });
    return CLIMBING_LEVELS.map((level) => ({
      level,
      count: levelCounts[level],
    }));
  }, []);

  const expiringList = useMemo(() => getAllExpiringCerts(30), []);

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in-up">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-slate-100">
              人员资质管理
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              管理运维人员资质证书、保险信息及到期预警
            </p>
          </div>
        </div>

        <StatCardGroup columns={4}>
          <StatCard
            title="总人数"
            value={stats.total}
            unit="人"
            icon={Users}
            variant="primary"
            trendValue={2.1}
            trendLabel="较上月"
          />
          <StatCard
            title="持证人数"
            value={stats.certified}
            unit="人"
            icon={Award}
            variant="success"
            progress={(stats.certified / stats.total) * 100}
            progressLabel="持证率"
          />
          <StatCard
            title="证书即将到期"
            value={stats.expiringCerts}
            unit="本"
            icon={Clock}
            variant="warning"
            trendValue={-8.3}
            trendLabel="较上月"
          />
          <StatCard
            title="保险即将到期"
            value={stats.expiringInsurance}
            unit="人"
            icon={Shield}
            variant="danger"
            trendValue={-15.2}
            trendLabel="较上月"
          />
        </StatCardGroup>

        <div className="base-card p-5">
          <div className="flex flex-col lg:flex-row lg:items-center gap-4">
            <div className="flex flex-wrap items-center gap-3 flex-1">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="搜索姓名或工号..."
                  className="input-search w-64"
                />
              </div>

              <div className="relative">
                <button
                  onClick={() => {
                    setTeamDropdownOpen(!teamDropdownOpen);
                    setPositionDropdownOpen(false);
                  }}
                  className="btn btn-ghost border border-slate-200 dark:border-slate-600 min-w-[140px] justify-between"
                >
                  <span className="flex items-center gap-2">
                    <Filter className="w-3.5 h-3.5" />
                    {selectedTeam === "all" ? "全部队伍" : selectedTeam}
                  </span>
                  <ChevronDown
                    className={cn(
                      "w-4 h-4 transition-transform",
                      teamDropdownOpen && "rotate-180"
                    )}
                  />
                </button>
                {teamDropdownOpen && (
                  <div className="absolute top-full left-0 mt-1 w-48 bg-white dark:bg-slate-800 rounded-lg shadow-ocean-lg border border-slate-100 dark:border-slate-700 py-1 z-50 max-h-60 overflow-y-auto">
                    {TEAM_OPTIONS.map((team) => (
                      <button
                        key={team}
                        onClick={() => {
                          setSelectedTeam(team);
                          setTeamDropdownOpen(false);
                        }}
                        className={cn(
                          "w-full px-4 py-2 text-left text-sm transition-colors",
                          selectedTeam === team
                            ? "bg-primary/10 text-primary dark:text-secondary font-medium"
                            : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
                        )}
                      >
                        {team === "all" ? "全部队伍" : team}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="relative">
                <button
                  onClick={() => {
                    setPositionDropdownOpen(!positionDropdownOpen);
                    setTeamDropdownOpen(false);
                  }}
                  className="btn btn-ghost border border-slate-200 dark:border-slate-600 min-w-[140px] justify-between"
                >
                  <span className="flex items-center gap-2">
                    <Filter className="w-3.5 h-3.5" />
                    {selectedPosition === "all" ? "全部岗位" : selectedPosition}
                  </span>
                  <ChevronDown
                    className={cn(
                      "w-4 h-4 transition-transform",
                      positionDropdownOpen && "rotate-180"
                    )}
                  />
                </button>
                {positionDropdownOpen && (
                  <div className="absolute top-full left-0 mt-1 w-48 bg-white dark:bg-slate-800 rounded-lg shadow-ocean-lg border border-slate-100 dark:border-slate-700 py-1 z-50 max-h-60 overflow-y-auto">
                    {POSITION_OPTIONS.map((pos) => (
                      <button
                        key={pos}
                        onClick={() => {
                          setSelectedPosition(pos);
                          setPositionDropdownOpen(false);
                        }}
                        className={cn(
                          "w-full px-4 py-2 text-left text-sm transition-colors",
                          selectedPosition === pos
                            ? "bg-primary/10 text-primary dark:text-secondary font-medium"
                            : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700"
                        )}
                      >
                        {pos === "all" ? "全部岗位" : pos}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-700/50 rounded-lg self-start lg:self-auto">
              <button
                onClick={() => setViewMode("card")}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all",
                  viewMode === "card"
                    ? "bg-white dark:bg-slate-800 text-primary dark:text-secondary shadow-sm"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                )}
              >
                <Grid3X3 className="w-4 h-4" />
                卡片视图
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all",
                  viewMode === "list"
                    ? "bg-white dark:bg-slate-800 text-primary dark:text-secondary shadow-sm"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                )}
              >
                <List className="w-4 h-4" />
                列表视图
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 space-y-6">
            {viewMode === "card" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-5">
                {filteredPersonnel.map((p, idx) => (
                  <PersonnelCard key={p.id} person={p} index={idx} />
                ))}
              </div>
            ) : (
              <div className="base-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[800px]">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
                        <th className="px-5 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">
                          人员
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">
                          岗位/队伍
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">
                          证书数
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">
                          保险状态
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">
                          联系电话
                        </th>
                        <th className="px-5 py-3 text-center text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">
                          操作
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                      {filteredPersonnel.map((p) => {
                        const hasExpiringCert = p.qualifications.some(
                          (q) => q.daysRemaining > 0 && q.daysRemaining <= 60
                        );
                        const insuranceOk = p.insurancePolicies.every(
                          (i) => i.status === "有效"
                        );
                        return (
                          <tr
                            key={p.id}
                            className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                          >
                            <td className="px-5 py-3.5">
                              <div className="flex items-center gap-3">
                                <div
                                  className={cn(
                                    "w-10 h-10 rounded-full bg-gradient-to-br flex items-center justify-center text-white text-sm font-bold shrink-0",
                                    getAvatarColor(p.name)
                                  )}
                                >
                                  {getInitials(p.name)}
                                </div>
                                <div>
                                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                                    {p.name}
                                  </p>
                                  <p className="text-xs text-slate-400">
                                    {p.employeeCode}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3.5">
                              <p className="text-sm text-slate-700 dark:text-slate-200">
                                {p.position}
                              </p>
                              <p className="text-xs text-slate-400">{p.team}</p>
                            </td>
                            <td className="px-4 py-3.5">
                              <div className="flex items-center gap-2">
                                <StatusBadge variant="primary" size="sm">
                                  {p.qualifications.length} 本
                                </StatusBadge>
                                {hasExpiringCert && (
                                  <StatusBadge variant="warning" size="sm">
                                    即将到期
                                  </StatusBadge>
                                )}
                              </div>
                            </td>
                            <td className="px-4 py-3.5">
                              <StatusBadge
                                variant={insuranceOk ? "success" : "warning"}
                                size="sm"
                              >
                                {insuranceOk ? "全部有效" : "部分到期"}
                              </StatusBadge>
                            </td>
                            <td className="px-4 py-3.5 text-sm text-slate-600 dark:text-slate-300 tabular-nums">
                              {p.phone}
                            </td>
                            <td className="px-5 py-3.5 text-center">
                              <button className="btn btn-ghost text-xs border border-slate-200 dark:border-slate-600 py-1.5 px-3">
                                <Eye className="w-3.5 h-3.5" />
                                详情
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {filteredPersonnel.length === 0 && (
              <div className="base-card p-12 text-center text-sm text-slate-400">
                未找到匹配的人员
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-5">
              <div className="base-card p-5">
                <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-4">
                  登高证等级统计
                </h3>
                <div className="space-y-3">
                  {climbingStats.map((item, idx) => {
                    const max = Math.max(...climbingStats.map((s) => s.count), 1);
                    const colors = [
                      "from-primary to-primary-400",
                      "from-secondary to-ocean-teal",
                      "from-success to-ocean-teal",
                      "from-warning to-orange-400",
                    ];
                    return (
                      <div key={item.level}>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                            {item.level}
                          </span>
                          <span className="text-sm font-bold text-primary dark:text-secondary tabular-nums">
                            {item.count} 人
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
                          <div
                            className={cn(
                              "h-full rounded-full bg-gradient-to-r transition-all duration-700",
                              colors[idx]
                            )}
                            style={{ width: `${(item.count / max) * 100}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="base-card p-5">
                <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-4">
                  证书类型持有分布
                </h3>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={certDistribution}
                      layout="vertical"
                      margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#E2E8F0"
                        horizontal={false}
                      />
                      <XAxis type="number" tick={{ fontSize: 11 }} />
                      <YAxis
                        type="category"
                        dataKey="name"
                        tick={{ fontSize: 11 }}
                        width={110}
                      />
                      <Tooltip
                        cursor={{ fill: "#F1F5F9" }}
                        contentStyle={{
                          borderRadius: "12px",
                          border: "none",
                          boxShadow: "0 4px 16px rgba(2,48,71,0.12)",
                        }}
                        formatter={(value: number) => [`${value} 人`, "持有数"]}
                      />
                      <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={18}>
                        {certDistribution.map((entry) => (
                          <Cell
                            key={entry.name}
                            fill={CERT_COLOR_MAP[entry.name] || "#3E92CC"}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="base-card p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                  证书到期预警
                </h3>
                <StatusBadge variant="danger" size="sm">
                  未来30天 · {expiringList.length} 本
                </StatusBadge>
              </div>
              <div className="space-y-2 max-h-96 overflow-y-auto -mx-2 px-2">
                {expiringList.length === 0 ? (
                  <div className="text-center py-8 text-sm text-slate-400">
                    暂无即将到期的证书
                  </div>
                ) : (
                  expiringList.map((item) => (
                    <div
                      key={`${item.personnelId}-${item.qualification.id}`}
                      className={cn(
                        "p-3 rounded-lg border transition-all",
                        item.qualification.daysRemaining <= 7
                          ? "border-danger/30 bg-danger/5"
                          : "border-warning/30 bg-warning/5"
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
                              {item.qualification.name}
                            </p>
                            {item.qualification.daysRemaining <= 7 && (
                              <AlertCircle className="w-3.5 h-3.5 text-danger shrink-0" />
                            )}
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {item.personnelName} · {item.position}
                          </p>
                        </div>
                        <span
                          className={cn(
                            "inline-flex items-center justify-center min-w-[48px] h-6 px-2 rounded-full text-xs font-bold tabular-nums shrink-0",
                            item.qualification.daysRemaining <= 7
                              ? "bg-danger text-white"
                              : "bg-warning text-warning-700"
                          )}
                        >
                          {item.qualification.daysRemaining}天
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-dashed border-slate-200 dark:border-slate-700">
                        <span className="text-xs text-slate-400">
                          到期：{item.qualification.expiryDate}
                        </span>
                        <span className="text-xs text-slate-400 truncate ml-2">
                          {item.team}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

function PersonnelCard({
  person,
  index,
}: {
  person: Personnel;
  index: number;
}) {
  const mainCerts = person.qualifications.slice(0, 4);
  const hasMoreCerts = person.qualifications.length > 4;
  const hasExpiringCert = person.qualifications.some(
    (q) => q.daysRemaining > 0 && q.daysRemaining <= 30
  );
  const minDays = Math.min(
    ...person.qualifications.map((q) => q.daysRemaining).filter((d) => d > 0),
    Infinity
  );

  return (
    <div
      className="base-card p-5 card-hover animate-fade-in-up"
      style={{ animationDelay: `${index * 30}ms` }}
    >
      <div className="flex items-start gap-4 mb-4">
        <div className="relative shrink-0">
          <div
            className={cn(
              "w-14 h-14 rounded-xl bg-gradient-to-br flex items-center justify-center text-white text-lg font-bold shadow-ocean-md",
              getAvatarColor(person.name)
            )}
          >
            {getInitials(person.name)}
          </div>
          {hasExpiringCert && isFinite(minDays) && (
            <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-danger text-white text-[10px] font-bold flex items-center justify-center shadow-danger-glow animate-pulse">
              {minDays}
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-lg font-bold text-slate-800 dark:text-slate-100 truncate">
            {person.name}
          </h4>
          <p className="text-sm text-primary dark:text-secondary font-medium mt-0.5">
            {person.position}
          </p>
          <p className="text-xs text-slate-400 mt-0.5">{person.team}</p>
        </div>
      </div>

      <div className="mb-4">
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2.5 uppercase tracking-wider">
          资质证书
        </p>
        <div className="flex flex-wrap gap-1.5">
          {mainCerts.map((cert) => {
            const Icon = CERT_ICON_MAP[cert.name] || Award;
            const color = CERT_COLOR_MAP[cert.name] || "#3E92CC";
            const isExpiring = cert.daysRemaining > 0 && cert.daysRemaining <= 60;
            return (
              <div
                key={cert.id}
                className="relative group"
              >
                <div
                  className={cn(
                    "w-9 h-9 rounded-lg flex items-center justify-center transition-all",
                    isExpiring ? "ring-2 ring-warning/60" : ""
                  )}
                  style={{ backgroundColor: `${color}15` }}
                >
                  <Icon
                    className="w-4.5 h-4.5"
                    style={{ color }}
                  />
                </div>
                {isExpiring && cert.daysRemaining <= 30 && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-danger text-white text-[8px] font-bold flex items-center justify-center">
                    {cert.daysRemaining}
                  </div>
                )}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 rounded-md bg-slate-800 text-white text-[10px] whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                  {cert.name}
                  {isExpiring && ` · ${cert.daysRemaining}天后到期`}
                </div>
              </div>
            );
          })}
          {hasMoreCerts && (
            <div className="w-9 h-9 rounded-lg bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-500 dark:text-slate-400">
              +{person.qualifications.length - 4}
            </div>
          )}
          {person.qualifications.length === 0 && (
            <span className="text-xs text-slate-400">暂无证书</span>
          )}
        </div>
      </div>

      <div className="mb-4 space-y-1.5">
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 uppercase tracking-wider">
          保险信息
        </p>
        {person.insurancePolicies.slice(0, 2).map((ins) => (
          <div
            key={ins.id}
            className="flex items-center justify-between py-1"
          >
            <div className="flex items-center gap-2">
              <Shield
                className={cn(
                  "w-3.5 h-3.5",
                  ins.status === "有效"
                    ? "text-success"
                    : ins.status === "即将到期"
                    ? "text-warning"
                    : "text-danger"
                )}
              />
              <span className="text-xs text-slate-600 dark:text-slate-300">
                {ins.type}
              </span>
            </div>
            <span className="text-xs text-slate-400 tabular-nums">
              {ins.expiryDate.slice(5)}
            </span>
          </div>
        ))}
        {person.insurancePolicies.length > 2 && (
          <p className="text-xs text-slate-400 pl-5.5">
            还有 {person.insurancePolicies.length - 2} 项保险...
          </p>
        )}
      </div>

      <div className="pt-4 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
          <Phone className="w-3.5 h-3.5" />
          <span className="text-xs tabular-nums">{person.phone}</span>
        </div>
        <button className="btn btn-primary text-xs py-1.5 px-3">
          <Eye className="w-3.5 h-3.5" />
          查看详情
        </button>
      </div>
    </div>
  );
}
