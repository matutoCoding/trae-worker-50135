import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ClipboardList,
  UserCheck,
  Wrench,
  ClipboardCheck,
  Archive,
  LayoutGrid,
  ListTodo,
  Search,
  Filter,
  ChevronRight,
  User,
  Clock,
  AlertCircle,
  Gauge,
  Plus,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppLayout } from '@/components/layout/AppLayout';
import { StatCard, StatCardGroup } from '@/components/ui/StatCard';
import { StatusBadge, PriorityBadge } from '@/components/ui/StatusBadge';
import { useAppStore } from '@/store/useAppStore';
import type { WorkOrder, WorkOrderStatus, Priority, FaultCategory } from '@/data/workorders';

type ViewMode = 'kanban' | 'list';

const priorityColorMap: Record<Priority, { gradient: string; text: string; label: string }> = {
  '低': { gradient: 'bg-gradient-to-r from-slate-400 to-slate-300', text: 'bg-slate-100 text-slate-600 border-slate-200', label: '低' },
  '中': { gradient: 'bg-gradient-to-r from-secondary to-secondary/60', text: 'bg-secondary/15 text-secondary border-secondary/20', label: '中' },
  '高': { gradient: 'bg-gradient-to-r from-warning to-warning/60', text: 'bg-warning/15 text-warning-700 border-warning/20', label: '高' },
  '紧急': { gradient: 'bg-gradient-to-r from-danger to-danger/60', text: 'bg-danger/15 text-danger border-danger/20', label: '紧急' },
};

const categoryColorMap: Record<FaultCategory, string> = {
  '机械': 'bg-primary/15 text-primary border-primary/20',
  '电气': 'bg-secondary/15 text-secondary border-secondary/20',
  '液压': 'bg-success/15 text-success border-success/20',
  '控制': 'bg-warning/15 text-warning-700 border-warning/20',
  '其他': 'bg-neutral/15 text-slate-600 border-slate-200',
};

const statusBadgeMap: Record<WorkOrderStatus, 'info' | 'primary' | 'in_progress' | 'pending' | 'completed'> = {
  '待受理': 'info',
  '已分派': 'primary',
  '处理中': 'in_progress',
  '待验收': 'pending',
  '已关闭': 'completed',
};

export default function WorkOrderListPage() {
  const navigate = useNavigate();
  const workOrders = useAppStore((state) => state.workOrders);
  const [viewMode, setViewMode] = useState<ViewMode>('kanban');
  const [searchText, setSearchText] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<string>('全部');
  const [statusFilter, setStatusFilter] = useState<string>('全部');
  const [categoryFilter, setCategoryFilter] = useState<string>('全部');

  // 统计卡片
  const stats = useMemo(() => {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const todayCreated = workOrders.filter((w) => w.reportTime.startsWith(todayStr)).length;
    const pending = workOrders.filter((w) => w.status === '待受理').length;
    const inProgress = workOrders.filter((w) => ['已分派', '处理中'].includes(w.status)).length;
    const closed = workOrders.filter((w) => w.status === '已关闭').length;

    return { todayCreated, pending, inProgress, closed };
  }, [workOrders]);

  const filteredOrders = useMemo(() => {
    return workOrders.filter((wo) => {
      const matchSearch =
        searchText === '' ||
        wo.orderCode.toLowerCase().includes(searchText.toLowerCase()) ||
        wo.faultTitle.includes(searchText) ||
        wo.turbineCode.toLowerCase().includes(searchText.toLowerCase()) ||
        wo.turbineName.includes(searchText) ||
        wo.reporter.includes(searchText) ||
        (wo.assignee && wo.assignee.includes(searchText));
      const matchPriority = priorityFilter === '全部' || wo.priority === priorityFilter;
      const matchStatus = statusFilter === '全部' || wo.status === statusFilter;
      const matchCategory = categoryFilter === '全部' || wo.category === categoryFilter;
      return matchSearch && matchPriority && matchStatus && matchCategory;
    });
  }, [searchText, priorityFilter, statusFilter, categoryFilter]);

  const groupedOrders = useMemo(() => {
    const groups: Record<WorkOrderStatus, WorkOrder[]> = {
      '待受理': [],
      '已分派': [],
      '处理中': [],
      '待验收': [],
      '已关闭': [],
    };
    filteredOrders.forEach((wo) => {
      if (groups[wo.status]) groups[wo.status].push(wo);
    });
    return groups;
  }, [filteredOrders]);

  return (
    <AppLayout>
      <div className="flex flex-col h-full gap-6">
        {/* 页面标题 */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-slate-100 animate-fade-in-up">
              故障工单看板
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 animate-fade-in-up" style={{ animationDelay: '50ms' }}>
              管理和跟踪海上风机故障工单处理流程
            </p>
          </div>
          <button
            onClick={() => navigate('/workorders/create')}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary to-secondary text-white text-sm font-medium hover:shadow-lg hover:shadow-primary/25 transition-all shadow-sm"
          >
            <Plus className="w-4.5 h-4.5" />
            <span>新建工单</span>
          </button>
        </div>

        {/* 顶部统计卡片 */}
        <StatCardGroup columns={4}>
          <StatCard
            title="今日新增工单"
            value={stats.todayCreated}
            icon={ClipboardList}
            variant="danger"
            animated
          />
          <StatCard
            title="待受理"
            value={stats.pending}
            icon={AlertCircle}
            variant="warning"
            animated
          />
          <StatCard
            title="处理中"
            value={stats.inProgress}
            icon={Wrench}
            variant="primary"
            animated
          />
          <StatCard
            title="本月已关闭"
            value={stats.closed}
            icon={Archive}
            variant="success"
            progress={72}
            progressLabel="关闭率 72%"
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
                placeholder="搜索工单号、标题、风机号、报告人..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                className="pl-9 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-sm w-72 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400" />
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
              >
                <option value="全部">全部优先级</option>
                <option value="紧急">紧急</option>
                <option value="高">高</option>
                <option value="中">中</option>
                <option value="低">低</option>
              </select>
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
            >
              <option value="全部">全部状态</option>
              <option value="待受理">待受理</option>
              <option value="已分派">已分派</option>
              <option value="处理中">处理中</option>
              <option value="待验收">待验收</option>
              <option value="已关闭">已关闭</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
            >
              <option value="全部">全部故障分类</option>
              <option value="机械">机械</option>
              <option value="电气">电气</option>
              <option value="液压">液压</option>
              <option value="控制">控制</option>
              <option value="其他">其他</option>
            </select>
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
              <span>看板视图</span>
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
          <KanbanView groupedOrders={groupedOrders} onCardClick={(id) => navigate(`/workorders/${id}`)} />
        ) : (
          <ListView orders={filteredOrders} onRowClick={(id) => navigate(`/workorders/${id}`)} />
        )}
      </div>
    </AppLayout>
  );
}

/* ============================================
 * 看板视图组件
 * ============================================ */
function KanbanView({
  groupedOrders,
  onCardClick,
}: {
  groupedOrders: Record<WorkOrderStatus, WorkOrder[]>;
  onCardClick: (id: string) => void;
}) {
  const columns: {
    key: WorkOrderStatus;
    title: string;
    variant: 'info' | 'primary' | 'warning' | 'success';
    icon: typeof ClipboardList;
  }[] = [
    { key: '待受理', title: '待受理', variant: 'info', icon: ClipboardList },
    { key: '已分派', title: '已分派', variant: 'primary', icon: UserCheck },
    { key: '处理中', title: '处理中', variant: 'primary', icon: Wrench },
    { key: '待验收', title: '待验收', variant: 'warning', icon: ClipboardCheck },
    { key: '已关闭', title: '已关闭', variant: 'success', icon: Archive },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4 flex-1 min-h-0">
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
                col.variant === 'info' && 'bg-slate-100 dark:bg-slate-700 text-slate-500',
                col.variant === 'primary' && 'bg-primary/15 text-primary',
                col.variant === 'warning' && 'bg-warning/15 text-warning',
                col.variant === 'success' && 'bg-success/15 text-success',
              )}>
                <col.icon className="w-4 h-4" />
              </div>
              <span className="font-semibold text-slate-700 dark:text-slate-200 text-sm">{col.title}</span>
              <span className={cn(
                'inline-flex items-center justify-center min-w-[22px] h-5 px-1.5 rounded-full text-[10px] font-bold',
                col.variant === 'info' && 'bg-slate-100 text-slate-500',
                col.variant === 'primary' && 'bg-primary/15 text-primary',
                col.variant === 'warning' && 'bg-warning/15 text-warning-700',
                col.variant === 'success' && 'bg-success/15 text-success',
              )}>
                {groupedOrders[col.key].length}
              </span>
            </div>
          </div>

          {/* 卡片列表 */}
          <div className="flex-1 overflow-y-auto p-2.5 space-y-2.5">
            {groupedOrders[col.key].map((wo) => (
              <WorkOrderCard key={wo.id} wo={wo} onClick={() => onCardClick(wo.id)} />
            ))}
            {groupedOrders[col.key].length === 0 && (
              <div className="flex flex-col items-center justify-center py-10 text-slate-400">
                <ClipboardList className="w-8 h-8 mb-1.5 opacity-30" />
                <p className="text-xs">暂无工单</p>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ============================================
 * 工单卡片组件
 * ============================================ */
function WorkOrderCard({ wo, onClick }: { wo: WorkOrder; onClick: () => void }) {
  const priorityCfg = priorityColorMap[wo.priority];

  return (
    <div
      onClick={onClick}
      className="group bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 p-3.5 cursor-pointer transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 hover:border-primary/30 dark:hover:border-secondary/30 relative overflow-hidden"
    >
      {/* 紧急程度色条 */}
      <div className={cn('absolute left-0 top-0 bottom-0 w-1', priorityCfg.gradient)} />

      <div className="pl-2.5">
        {/* 顶部：编号 + 优先级标签 */}
        <div className="flex items-start justify-between gap-2 mb-2.5">
          <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">{wo.orderCode}</span>
          <PriorityBadge priority={wo.priority === '紧急' ? 'critical' : wo.priority === '高' ? 'high' : wo.priority === '中' ? 'medium' : 'low'} size="sm" />
        </div>

        {/* 标题 */}
        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-2 line-clamp-2 leading-snug group-hover:text-primary dark:group-hover:text-secondary transition-colors">
          {wo.faultTitle}
        </h4>

        {/* 风机号 + 分类 */}
        <div className="flex flex-wrap items-center gap-1.5 mb-3">
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-ocean-teal/15 text-ocean-teal border border-ocean-teal/20">
            {wo.turbineCode}
          </span>
          <span className={cn(
            'inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold border',
            categoryColorMap[wo.category]
          )}>
            {wo.category}
          </span>
        </div>

        {/* 底部：报告人 + 时间 */}
        <div className="flex flex-col gap-1 pt-2.5 border-t border-dashed border-slate-100 dark:border-slate-700">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            <User className="w-3 h-3" />
            <span className="truncate">{wo.reporter}</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 dark:text-slate-500">
            <Clock className="w-3 h-3" />
            <span>{wo.reportTime.slice(5, 16)}</span>
          </div>
        </div>
      </div>

      {/* 悬停箭头 */}
      <div className="absolute right-2.5 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
        <ChevronRight className="w-4.5 h-4.5 text-primary/50" />
      </div>
    </div>
  );
}

/* ============================================
 * 列表视图组件
 * ============================================ */
function ListView({ orders, onRowClick }: { orders: WorkOrder[]; onRowClick: (id: string) => void }) {
  const calcDuration = (wo: WorkOrder) => {
    if (wo.status === '待受理') {
      const start = new Date(wo.reportTime).getTime();
      const end = new Date(2026, 5, 17, 12, 0, 0).getTime();
      const hours = Math.max(0, (end - start) / 3600000);
      return hours < 24 ? `${hours.toFixed(1)}小时` : `${(hours / 24).toFixed(1)}天`;
    }
    if (wo.actualWorkHours !== undefined) {
      return wo.actualWorkHours < 24 ? `${wo.actualWorkHours}小时` : `${(wo.actualWorkHours / 24).toFixed(1)}天`;
    }
    if (wo.startProcessTime) {
      const start = new Date(wo.startProcessTime).getTime();
      const end = new Date(2026, 5, 17, 12, 0, 0).getTime();
      const hours = Math.max(0, (end - start) / 3600000);
      return `${hours.toFixed(1)}小时`;
    }
    return '-';
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-slate-50/80 dark:bg-slate-700/30 border-b border-slate-100 dark:border-slate-700">
              <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">工单编号</th>
              <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">优先级</th>
              <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">标题</th>
              <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">风机</th>
              <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">分类</th>
              <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">状态</th>
              <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">报告人</th>
              <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">报告时间</th>
              <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">处理耗时</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
            {orders.map((wo) => (
              <tr
                key={wo.id}
                onClick={() => onRowClick(wo.id)}
                className="group cursor-pointer transition-colors hover:bg-primary/[0.03] dark:hover:bg-secondary/[0.05] relative"
              >
                <td className="px-5 py-4 relative">
                  {/* 优先级色条 */}
                  <div className={cn('absolute left-0 top-2 bottom-2 w-0.5 rounded-full', priorityColorMap[wo.priority].gradient)} />
                  <span className="text-sm font-mono text-slate-600 dark:text-slate-300 pl-2">{wo.orderCode}</span>
                </td>
                <td className="px-5 py-4">
                  <PriorityBadge priority={wo.priority === '紧急' ? 'critical' : wo.priority === '高' ? 'high' : wo.priority === '中' ? 'medium' : 'low'} size="sm" withDot pulse={wo.priority === '紧急'} />
                </td>
                <td className="px-5 py-4 max-w-xs">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate group-hover:text-primary dark:group-hover:text-secondary transition-colors">
                    {wo.faultTitle}
                  </p>
                  <p className="text-xs text-slate-400 dark:text-slate-500 truncate mt-0.5">
                    {wo.faultCode}
                  </p>
                </td>
                <td className="px-5 py-4">
                  <div>
                    <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{wo.turbineCode}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{wo.turbineName}</p>
                  </div>
                </td>
                <td className="px-5 py-4">
                  <span className={cn(
                    'inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold border',
                    categoryColorMap[wo.category]
                  )}>
                    {wo.category}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <StatusBadge variant={statusBadgeMap[wo.status]} size="sm" withDot pulse={wo.status === '处理中'}>
                    {wo.status}
                  </StatusBadge>
                </td>
                <td className="px-5 py-4">
                  <span className="text-sm text-slate-600 dark:text-slate-300">{wo.reporter}</span>
                </td>
                <td className="px-5 py-4">
                  <span className="text-sm text-slate-600 dark:text-slate-300 whitespace-nowrap">{wo.reportTime.slice(0, 16)}</span>
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-1.5">
                    <Gauge className="w-3.5 h-3.5 text-slate-400" />
                    <span className={cn(
                      'text-sm font-medium',
                      wo.status === '待受理' && 'text-danger',
                      wo.status === '已关闭' && 'text-success',
                      ['已分派', '处理中', '待验收'].includes(wo.status) && 'text-primary dark:text-secondary'
                    )}>
                      {calcDuration(wo)}
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {orders.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400">
          <ListTodo className="w-12 h-12 mb-3 opacity-30" />
          <p className="text-sm">未找到符合条件的工单</p>
        </div>
      )}
    </div>
  );
}
