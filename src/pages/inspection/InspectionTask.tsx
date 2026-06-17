import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ClipboardList,
  PlayCircle,
  CheckCircle2,
  Calendar,
  User,
  ListTodo,
  LayoutGrid,
  Search,
  Filter,
  ChevronRight,
  Gauge,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppLayout } from '@/components/layout/AppLayout';
import { StatCard, StatCardGroup } from '@/components/ui/StatCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { type InspectionTask as InspectionTaskType, type InspectionType } from '@/data/inspection';
import { useAppStore } from '@/store/useAppStore';

type ViewMode = 'kanban' | 'list';
type TabKey = '待执行' | '执行中' | '已完成';

const typeLabelMap: Record<InspectionType, { label: string; color: string }> = {
  '日常巡检': { label: '例行', color: 'bg-ocean-teal/15 text-ocean-teal border-ocean-teal/20' },
  '周度巡检': { label: '例行', color: 'bg-ocean-teal/15 text-ocean-teal border-ocean-teal/20' },
  '月度巡检': { label: '例行', color: 'bg-ocean-teal/15 text-ocean-teal border-ocean-teal/20' },
  '季度巡检': { label: '专项', color: 'bg-secondary/15 text-secondary border-secondary/20' },
  '年度巡检': { label: '专项', color: 'bg-secondary/15 text-secondary border-secondary/20' },
  '专项巡检': { label: '专项', color: 'bg-warning/15 text-warning-700 border-warning/20' },
};

const priorityColorMap: Record<string, string> = {
  '日常巡检': 'bg-gradient-to-r from-ocean-teal to-ocean-teal/60',
  '周度巡检': 'bg-gradient-to-r from-ocean-teal to-ocean-teal/60',
  '月度巡检': 'bg-gradient-to-r from-secondary to-secondary/60',
  '季度巡检': 'bg-gradient-to-r from-warning to-warning/60',
  '年度巡检': 'bg-gradient-to-r from-warning to-warning/60',
  '专项巡检': 'bg-gradient-to-r from-danger to-danger/60',
};

const statusBadgeMap: Record<TabKey, 'pending' | 'in_progress' | 'completed'> = {
  '待执行': 'pending',
  '执行中': 'in_progress',
  '已完成': 'completed',
};

export default function InspectionTaskPage() {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<ViewMode>('kanban');
  const [searchText, setSearchText] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('全部');
  const inspections = useAppStore((state) => state.inspections);

  const today = useMemo(() => new Date().toISOString().split('T')[0], []);

  const stats = useMemo(() => {
    const todayTasks = inspections.filter((t) => t.planDate === today);
    const pending = todayTasks.filter((t) => t.status === '待执行').length;
    const inProgress = todayTasks.filter((t) => t.status === '执行中').length;
    const completed = todayTasks.filter((t) => t.status === '已完成').length;

    const monthStart = new Date(2026, 5, 1);
    const monthEnd = new Date(2026, 5, 30);
    const monthTasks = inspections.filter((t) => {
      const d = new Date(t.planDate);
      return d >= monthStart && d <= monthEnd;
    });
    const monthTotal = monthTasks.length;
    const monthCompleted = monthTasks.filter((t) => t.status === '已完成').length;
    const completionRate = monthTotal > 0 ? (monthCompleted / monthTotal) * 100 : 0;

    return { pending, inProgress, completed, completionRate };
  }, [today, inspections]);

  const filteredTasks = useMemo(() => {
    return inspections.filter((task) => {
      const matchSearch =
        searchText === '' ||
        task.turbineCode.toLowerCase().includes(searchText.toLowerCase()) ||
        task.taskCode.toLowerCase().includes(searchText.toLowerCase()) ||
        task.turbineName.includes(searchText) ||
        task.inspector.includes(searchText);
      const matchType = typeFilter === '全部' || task.type === typeFilter;
      return matchSearch && matchType;
    });
  }, [searchText, typeFilter, inspections]);

  const groupedTasks = useMemo(() => {
    const groups: Record<TabKey, InspectionTaskType[]> = {
      '待执行': [],
      '执行中': [],
      '已完成': [],
    };
    filteredTasks.forEach((task) => {
      const key = task.status as TabKey;
      if (groups[key]) groups[key].push(task);
    });
    return groups;
  }, [filteredTasks]);

  return (
    <AppLayout>
      <div className="flex flex-col h-full gap-6">
        {/* 页面标题 */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-slate-100 animate-fade-in-up">
              巡检作业看板
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 animate-fade-in-up" style={{ animationDelay: '50ms' }}>
              管理和跟踪海上风机巡检任务执行进度
            </p>
          </div>
        </div>

        {/* 顶部统计卡片 */}
        <StatCardGroup columns={4}>
          <StatCard
            title="今日待巡检"
            value={stats.pending}
            icon={ClipboardList}
            variant="warning"
            animated
          />
          <StatCard
            title="进行中"
            value={stats.inProgress}
            icon={PlayCircle}
            variant="primary"
            animated
          />
          <StatCard
            title="今日已完成"
            value={stats.completed}
            icon={CheckCircle2}
            variant="success"
            animated
          />
          <StatCard
            title="本月累计完成率"
            value={stats.completionRate}
            unit="%"
            decimals={1}
            icon={Gauge}
            variant="ocean"
            progress={stats.completionRate}
            progressLabel="月度目标 90%"
            animated
          />
        </StatCardGroup>

        {/* 筛选栏 + 视图切换 */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-100 dark:border-slate-700 shadow-sm">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="搜索风机编号、任务号、检查员..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                className="pl-9 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-sm w-64 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400" />
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
              >
                <option value="全部">全部类型</option>
                <option value="日常巡检">日常巡检</option>
                <option value="周度巡检">周度巡检</option>
                <option value="月度巡检">月度巡检</option>
                <option value="季度巡检">季度巡检</option>
                <option value="年度巡检">年度巡检</option>
                <option value="专项巡检">专项巡检</option>
              </select>
            </div>
          </div>
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-700/50 rounded-xl p-1">
            <button
              onClick={() => setViewMode('kanban')}
              className={cn(
                'flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition-all',
                viewMode === 'kanban'
                  ? 'bg-white dark:bg-slate-600 text-primary dark:text-secondary shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              )}
            >
              <LayoutGrid className="w-4 h-4" />
              <span>任务看板</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={cn(
                'flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition-all',
                viewMode === 'list'
                  ? 'bg-white dark:bg-slate-600 text-primary dark:text-secondary shadow-sm'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              )}
            >
              <ListTodo className="w-4 h-4" />
              <span>列表视图</span>
            </button>
          </div>
        </div>

        {/* 内容区域 */}
        {viewMode === 'kanban' ? (
          <KanbanView groupedTasks={groupedTasks} onCardClick={(id) => navigate(`/inspection/${id}`)} />
        ) : (
          <ListView tasks={filteredTasks} onRowClick={(id) => navigate(`/inspection/${id}`)} />
        )}
      </div>
    </AppLayout>
  );
}

/* ============================================
 * 看板视图组件
 * ============================================ */
function KanbanView({
  groupedTasks,
  onCardClick,
}: {
  groupedTasks: Record<TabKey, InspectionTaskType[]>;
  onCardClick: (id: string) => void;
}) {
  const columns: { key: TabKey; title: string; variant: 'warning' | 'primary' | 'success'; icon: typeof ClipboardList }[] = [
    { key: '待执行', title: '待执行', variant: 'warning', icon: ClipboardList },
    { key: '执行中', title: '执行中', variant: 'primary', icon: PlayCircle },
    { key: '已完成', title: '已完成', variant: 'success', icon: CheckCircle2 },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 flex-1 min-h-0">
      {columns.map((col) => (
        <div
          key={col.key}
          className="flex flex-col min-h-0 bg-slate-50/60 dark:bg-slate-800/30 rounded-2xl border border-slate-100 dark:border-slate-700"
        >
          {/* 列头 */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-700 shrink-0">
            <div className="flex items-center gap-2">
              <div className={cn(
                'w-8 h-8 rounded-lg flex items-center justify-center',
                col.variant === 'warning' && 'bg-warning/15 text-warning',
                col.variant === 'primary' && 'bg-primary/15 text-primary',
                col.variant === 'success' && 'bg-success/15 text-success',
              )}>
                <col.icon className="w-4 h-4" />
              </div>
              <span className="font-semibold text-slate-700 dark:text-slate-200">{col.title}</span>
              <span className={cn(
                'inline-flex items-center justify-center min-w-[24px] h-6 px-2 rounded-full text-xs font-bold',
                col.variant === 'warning' && 'bg-warning/15 text-warning-700',
                col.variant === 'primary' && 'bg-primary/15 text-primary',
                col.variant === 'success' && 'bg-success/15 text-success',
              )}>
                {groupedTasks[col.key].length}
              </span>
            </div>
          </div>
          {/* 卡片列表 */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {groupedTasks[col.key].map((task) => (
              <TaskCard key={task.id} task={task} onClick={() => onCardClick(task.id)} />
            ))}
            {groupedTasks[col.key].length === 0 && (
              <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                <ClipboardList className="w-10 h-10 mb-2 opacity-30" />
                <p className="text-sm">暂无任务</p>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ============================================
 * 任务卡片组件
 * ============================================ */
function TaskCard({ task, onClick }: { task: InspectionTaskType; onClick: () => void }) {
  const progress = task.totalItems > 0 ? (task.completedItems / task.totalItems) * 100 : 0;
  const typeCfg = typeLabelMap[task.type];
  const priorityColor = priorityColorMap[task.type] || priorityColorMap['日常巡检'];

  return (
    <div
      onClick={onClick}
      className="group bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 p-4 cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 hover:border-primary/30 dark:hover:border-secondary/30 relative overflow-hidden"
    >
      {/* 优先级色条 */}
      <div className={cn('absolute left-0 top-0 bottom-0 w-1', priorityColor)} />

      {/* 卡片顶部：风机编号 + 类型标签 */}
      <div className="flex items-start justify-between gap-3 mb-3 pl-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-bold text-slate-800 dark:text-slate-100 text-lg">{task.turbineCode}</span>
            <span className={cn(
              'inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold border',
              typeCfg.color
            )}>
              {typeCfg.label}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{task.turbineName}</p>
        </div>
        <StatusBadge variant={statusBadgeMap[task.status as TabKey]} size="sm">
          {task.status}
        </StatusBadge>
      </div>

      {/* 任务编号 */}
      <div className="pl-2 mb-3">
        <p className="text-xs text-slate-400 dark:text-slate-500 font-mono">{task.taskCode}</p>
      </div>

      {/* 检查员 + 日期 */}
      <div className="flex items-center gap-4 pl-2 mb-3 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-1.5">
          <User className="w-3.5 h-3.5" />
          <span>{task.inspector}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5" />
          <span>{task.planDate.slice(5)}</span>
        </div>
      </div>

      {/* 进度条 */}
      <div className="pl-2 mb-2">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[11px] text-slate-500 dark:text-slate-400">检查进度</span>
          <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
            {task.completedItems}/{task.totalItems}
          </span>
        </div>
        <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
          <div
            className={cn(
              'h-full rounded-full transition-all duration-500',
              task.status === '已完成'
                ? 'bg-gradient-to-r from-success to-ocean-teal'
                : task.status === '执行中'
                ? 'bg-gradient-to-r from-primary to-secondary'
                : 'bg-slate-300 dark:bg-slate-600'
            )}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* 异常数 */}
      {task.abnormalItems > 0 && (
        <div className="pl-2 mt-2">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-danger/10 text-danger border border-danger/20">
            ⚠ 发现 {task.abnormalItems} 项异常
          </span>
        </div>
      )}

      {/* 悬停箭头 */}
      <div className="absolute right-3 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
        <ChevronRight className="w-5 h-5 text-primary/60" />
      </div>
    </div>
  );
}

/* ============================================
 * 列表视图组件
 * ============================================ */
function ListView({ tasks, onRowClick }: { tasks: InspectionTaskType[]; onRowClick: (id: string) => void }) {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50/80 dark:bg-slate-700/30 border-b border-slate-100 dark:border-slate-700">
              <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">任务编号</th>
              <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">风机</th>
              <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">巡检类型</th>
              <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">优先级</th>
              <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">计划日期</th>
              <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">检查员</th>
              <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">完成进度</th>
              <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">状态</th>
              <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">异常</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
            {tasks.map((task) => {
              const progress = task.totalItems > 0 ? (task.completedItems / task.totalItems) * 100 : 0;
              const typeCfg = typeLabelMap[task.type];
              return (
                <tr
                  key={task.id}
                  onClick={() => onRowClick(task.id)}
                  className="group cursor-pointer transition-colors hover:bg-primary/[0.03] dark:hover:bg-secondary/[0.05]"
                >
                  <td className="px-5 py-4">
                    <span className="text-sm font-mono text-slate-600 dark:text-slate-300">{task.taskCode}</span>
                  </td>
                  <td className="px-5 py-4">
                    <div>
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-100">{task.turbineCode}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{task.turbineName}</p>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-sm text-slate-700 dark:text-slate-200">{task.type}</span>
                  </td>
                  <td className="px-5 py-4">
                    <span className={cn(
                      'inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold border',
                      typeCfg.color
                    )}>
                      {typeCfg.label}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-sm text-slate-600 dark:text-slate-300">{task.planDate}</span>
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-sm text-slate-600 dark:text-slate-300">{task.inspector}</span>
                  </td>
                  <td className="px-5 py-4 w-44">
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div
                          className={cn(
                            'h-full rounded-full transition-all',
                            task.status === '已完成'
                              ? 'bg-gradient-to-r from-success to-ocean-teal'
                              : task.status === '执行中'
                              ? 'bg-gradient-to-r from-primary to-secondary'
                              : 'bg-slate-300'
                          )}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 w-14 text-right">
                        {task.completedItems}/{task.totalItems}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge variant={statusBadgeMap[task.status as TabKey]} size="sm" withDot pulse={task.status === '执行中'}>
                      {task.status}
                    </StatusBadge>
                  </td>
                  <td className="px-5 py-4">
                    {task.abnormalItems > 0 ? (
                      <span className="inline-flex items-center justify-center min-w-[28px] h-6 px-2 rounded-full text-xs font-bold bg-danger/10 text-danger border border-danger/20">
                        {task.abnormalItems}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">-</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {tasks.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400">
          <ListTodo className="w-12 h-12 mb-3 opacity-30" />
          <p className="text-sm">未找到符合条件的巡检任务</p>
        </div>
      )}
    </div>
  );
}
