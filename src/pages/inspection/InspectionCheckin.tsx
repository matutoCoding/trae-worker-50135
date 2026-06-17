import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Wind,
  Cog,
  Building2,
  Zap,
  CheckCircle,
  AlertTriangle,
  HelpCircle,
  Camera,
  Upload,
  Save,
  CheckSquare,
  FileText,
  User,
  Calendar,
  Clock,
  MapPin,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  Info,
  X,
  ExternalLink,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppLayout } from '@/components/layout/AppLayout';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { type InspectionItem, type CheckStatus, type InspectionTask, type SubsystemInspection } from '@/data/inspection';
import { type WorkOrder, type Priority, type FaultCategory } from '@/data/workorders';
import { useAppStore } from '@/store/useAppStore';

type SubsystemKey = 'blade' | 'nacelle' | 'tower' | 'electrical';
type ItemStatus = CheckStatus;

interface AbnormalData {
  description: string;
  severity: '轻微' | '一般' | '严重' | '紧急';
  images: string[];
}

interface AbnormalItemInfo {
  id: string;
  name: string;
  subsystem: SubsystemKey;
  remark: string;
}

function flattenAllInspectionItems(subsystems: SubsystemInspection): { item: InspectionItem; subsystem: SubsystemKey }[] {
  const result: { item: InspectionItem; subsystem: SubsystemKey }[] = [];
  const collect = (items: InspectionItem[], subsystem: SubsystemKey) => {
    items.forEach((item) => result.push({ item, subsystem }));
  };
  collect(subsystems.blade.appearance, 'blade');
  collect(subsystems.blade.crack, 'blade');
  collect(subsystems.blade.lightningProtection, 'blade');
  collect(subsystems.nacelle.gearbox, 'nacelle');
  collect(subsystems.nacelle.generator, 'nacelle');
  collect(subsystems.nacelle.hydraulicStation, 'nacelle');
  collect(subsystems.nacelle.yawSystem, 'nacelle');
  collect(subsystems.tower.weld, 'tower');
  collect(subsystems.tower.corrosion, 'tower');
  collect(subsystems.tower.ladder, 'tower');
  collect(subsystems.electrical.converter, 'electrical');
  collect(subsystems.electrical.transformer, 'electrical');
  collect(subsystems.electrical.switchgear, 'electrical');
  return result;
}

function determinePriority(abnormalCount: number): Priority {
  if (abnormalCount >= 6) return '紧急';
  if (abnormalCount >= 3) return '高';
  return '中';
}

function determineCategory(abnormalItems: AbnormalItemInfo[]): FaultCategory {
  const subsystems = new Set(abnormalItems.map((i) => i.subsystem));
  if (subsystems.size > 1) return '其他';
  const subsystem = Array.from(subsystems)[0];
  if (subsystem === 'blade' || subsystem === 'nacelle') return '机械';
  if (subsystem === 'electrical') return '电气';
  return '其他';
}

const subsystemTabs: {
  key: SubsystemKey;
  label: string;
  icon: typeof Wind;
  color: string;
  bgColor: string;
}[] = [
  { key: 'blade', label: '叶片系统', icon: Wind, color: 'text-ocean-teal', bgColor: 'bg-ocean-teal/10' },
  { key: 'nacelle', label: '机舱系统', icon: Cog, color: 'text-primary', bgColor: 'bg-primary/10' },
  { key: 'tower', label: '塔筒系统', icon: Building2, color: 'text-secondary', bgColor: 'bg-secondary/10' },
  { key: 'electrical', label: '电气系统', icon: Zap, color: 'text-warning', bgColor: 'bg-warning/10' },
];

const statusBtnConfig: Record<ItemStatus, { label: string; icon: typeof CheckCircle; base: string; active: string }> = {
  '正常': {
    label: '正常',
    icon: CheckCircle,
    base: 'bg-slate-100 dark:bg-slate-700 text-slate-500 border-transparent',
    active: 'bg-success text-white border-success shadow-success/30 shadow-lg',
  },
  '异常': {
    label: '异常',
    icon: AlertTriangle,
    base: 'bg-slate-100 dark:bg-slate-700 text-slate-500 border-transparent',
    active: 'bg-danger text-white border-danger shadow-danger/30 shadow-lg',
  },
  '未检查': {
    label: '未到',
    icon: HelpCircle,
    base: 'bg-slate-100 dark:bg-slate-700 text-slate-500 border-transparent',
    active: 'bg-warning text-warning-700 border-warning shadow-warning/30 shadow-lg',
  },
};

export default function InspectionCheckinPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getInspectionById, completeInspection, addWorkOrder, workOrders, updateInspectionItemStatus } = useAppStore();

  const task = useMemo(() => {
    if (!id) return undefined;
    return getInspectionById(id);
  }, [id, getInspectionById]);

  const [activeTab, setActiveTab] = useState<SubsystemKey>('blade');
  const [itemStatuses, setItemStatuses] = useState<Record<string, ItemStatus>>(() => {
    const map: Record<string, ItemStatus> = {};
    if (!task) return map;
    const subs = task.subsystems;
    const collect = (items: InspectionItem[]) => items.forEach((i) => (map[i.id] = i.checkStatus));
    collect(subs.blade.appearance); collect(subs.blade.crack); collect(subs.blade.lightningProtection);
    collect(subs.nacelle.gearbox); collect(subs.nacelle.generator); collect(subs.nacelle.hydraulicStation); collect(subs.nacelle.yawSystem);
    collect(subs.tower.weld); collect(subs.tower.corrosion); collect(subs.tower.ladder);
    collect(subs.electrical.converter); collect(subs.electrical.transformer); collect(subs.electrical.switchgear);
    return map;
  });

  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({});
  const [abnormalData, setAbnormalData] = useState<Record<string, AbnormalData>>(() => {
    const map: Record<string, AbnormalData> = {};
    Object.entries(itemStatuses).forEach(([k, v]) => {
      if (v === '异常') {
        map[k] = { description: '发现异常，需进一步处理', severity: '一般', images: [] };
      }
    });
    return map;
  });

  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [generatedWorkOrder, setGeneratedWorkOrder] = useState<WorkOrder | null>(null);

  const relatedWorkOrders = useMemo(() => {
    if (!task) return [];
    return workOrders.filter((wo) => wo.sourceInspectionId === task.id);
  }, [task, workOrders]);

  // 统计进度
  const progressInfo = useMemo(() => {
    const allIds = Object.keys(itemStatuses);
    const total = allIds.length;
    const checked = allIds.filter((id) => itemStatuses[id] !== '未检查').length;
    const normal = allIds.filter((id) => itemStatuses[id] === '正常').length;
    const abnormal = allIds.filter((id) => itemStatuses[id] === '异常').length;
    const percent = total > 0 ? (checked / total) * 100 : 0;
    return { total, checked, normal, abnormal, percent };
  }, [itemStatuses]);

  // 每个分系统的统计
  const subsystemStats = useMemo(() => {
    const subs = task.subsystems;
    const stat = (items: InspectionItem[]) => {
      const total = items.length;
      const checked = items.filter((i) => itemStatuses[i.id] !== '未检查').length;
      const abnormal = items.filter((i) => itemStatuses[i.id] === '异常').length;
      return { total, checked, abnormal };
    };
    return {
      blade: stat([...subs.blade.appearance, ...subs.blade.crack, ...subs.blade.lightningProtection]),
      nacelle: stat([...subs.nacelle.gearbox, ...subs.nacelle.generator, ...subs.nacelle.hydraulicStation, ...subs.nacelle.yawSystem]),
      tower: stat([...subs.tower.weld, ...subs.tower.corrosion, ...subs.tower.ladder]),
      electrical: stat([...subs.electrical.converter, ...subs.electrical.transformer, ...subs.electrical.switchgear]),
    };
  }, [task.subsystems, itemStatuses]);

  const handleStatusChange = (itemId: string, status: ItemStatus) => {
    setItemStatuses((prev) => ({ ...prev, [itemId]: status }));
    
    if (task && task.status !== '已完成') {
      updateInspectionItemStatus(task.id, itemId, status);
    }
    
    if (status === '异常') {
      setAbnormalData((prev) => {
        if (prev[itemId]) return prev;
        return { ...prev, [itemId]: { description: '', severity: '一般', images: [] } };
      });
      setExpandedItems((prev) => ({ ...prev, [itemId]: true }));
    } else {
      setExpandedItems((prev) => ({ ...prev, [itemId]: false }));
    }
  };

  const toggleExpand = (itemId: string) => {
    setExpandedItems((prev) => ({ ...prev, [itemId]: !prev[itemId] }));
  };

  const updateAbnormal = (itemId: string, field: keyof AbnormalData, value: any) => {
    setAbnormalData((prev) => ({
      ...prev,
      [itemId]: { ...prev[itemId], [field]: value },
    }));
  };

  const addImage = (itemId: string) => {
    const fakeImg = `/mock/img-${Date.now()}.jpg`;
    setAbnormalData((prev) => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        images: [...(prev[itemId]?.images || []), fakeImg],
      },
    }));
  };

  const handleComplete = () => {
    if (!task) return;

    const allItems = flattenAllInspectionItems(task.subsystems);
    const abnormalItems: AbnormalItemInfo[] = [];

    allItems.forEach(({ item, subsystem }) => {
      const status = itemStatuses[item.id] || item.checkStatus;
      if (status === '异常') {
        const remark = abnormalData[item.id]?.description || item.remark || '发现异常，需进一步处理';
        abnormalItems.push({
          id: item.id,
          name: item.name,
          subsystem,
          remark,
        });
      }
    });

    let newWorkOrder: WorkOrder | null = null;
    if (abnormalItems.length > 0) {
      const priority = determinePriority(abnormalItems.length);
      const category = determineCategory(abnormalItems);
      const faultTitle = `巡检发现异常 - ${abnormalItems[0].name}`;
      const faultDescription = abnormalItems
        .map((item, idx) => `${idx + 1}. ${item.name}：${item.remark}`)
        .join('\n');

      const now = new Date().toISOString().replace('T', ' ').slice(0, 19);

      const workOrderData: Omit<WorkOrder, 'id' | 'orderCode'> = {
        turbineCode: task.turbineCode,
        turbineName: task.turbineName,
        priority,
        status: '待受理' as const,
        category,
        faultCode: 'INSP-AUTO',
        faultTitle,
        faultDescription,
        occurrenceTime: now,
        reportTime: now,
        reporter: task.inspector,
        workLogs: [],
        sourceInspectionId: task.id,
        sourceInspectionItems: abnormalItems.map((item) => item.name),
        sourceInspectionRemark: `巡检自动生成工单，共${abnormalItems.length}项异常`,
      };

      newWorkOrder = addWorkOrder(workOrderData);
    }

    completeInspection(task.id);
    setGeneratedWorkOrder(newWorkOrder);
    setShowSuccessModal(true);
  };

  const handleGoToInspectionList = () => {
    navigate('/inspection');
  };

  const getCurrentTabItems = (): { category: string; items: InspectionItem[] }[] => {
    if (!task) return [];
    if (activeTab === 'blade') {
      const subs = task.subsystems.blade;
      return [
        { category: '外观检查', items: subs.appearance },
        { category: '裂纹检测', items: subs.crack },
        { category: '防雷系统', items: subs.lightningProtection },
      ];
    } else if (activeTab === 'nacelle') {
      const subs = task.subsystems.nacelle;
      return [
        { category: '齿轮箱', items: subs.gearbox },
        { category: '发电机', items: subs.generator },
        { category: '液压站', items: subs.hydraulicStation },
        { category: '偏航系统', items: subs.yawSystem },
      ];
    } else if (activeTab === 'tower') {
      const subs = task.subsystems.tower;
      return [
        { category: '焊缝检测', items: subs.weld },
        { category: '防腐检查', items: subs.corrosion },
        { category: '爬梯平台', items: subs.ladder },
      ];
    } else {
      const subs = task.subsystems.electrical;
      return [
        { category: '变流器', items: subs.converter },
        { category: '变压器', items: subs.transformer },
        { category: '开关柜', items: subs.switchgear },
      ];
    }
  };

  if (!task) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center h-full gap-4">
          <AlertTriangle className="w-16 h-16 text-warning" />
          <h2 className="text-xl font-bold text-slate-700 dark:text-slate-200">任务不存在</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">未找到对应的巡检任务，请检查任务ID是否正确</p>
          <button
            onClick={() => navigate('/inspection')}
            className="px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-medium hover:shadow-lg hover:shadow-primary/25 transition-all"
          >
            返回巡检列表
          </button>
        </div>
      </AppLayout>
    );
  }

  const isCompleted = task.status === '已完成';

  return (
    <AppLayout>
      <div className="flex flex-col h-full gap-6">
        {/* 顶部返回 + 任务信息头 */}
        <div className="flex flex-col gap-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 hover:text-primary dark:hover:text-secondary transition-colors w-fit"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>返回巡检任务列表</span>
          </button>

          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 p-5 shadow-sm">
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-3 mb-3">
                  <h1 className="text-xl md:text-2xl font-bold text-slate-800 dark:text-slate-100">
                    {task.turbineCode} · {task.type}
                  </h1>
                  <StatusBadge variant={task.status === '已完成' ? 'completed' : task.status === '执行中' ? 'in_progress' : 'pending'} size="md" withDot pulse={task.status === '执行中'}>
                    {task.status}
                  </StatusBadge>
                  <span className="px-2.5 py-1 rounded-md bg-primary/10 text-primary border border-primary/20 text-xs font-bold font-mono">
                    {task.taskCode}
                  </span>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">{task.turbineName}</p>

                <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                  <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <User className="w-4 h-4 text-primary/60" />
                    <span>检查员：</span>
                    <span className="font-medium text-slate-700 dark:text-slate-200">{task.inspector} · {task.inspectorTeam}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <Calendar className="w-4 h-4 text-primary/60" />
                    <span>计划日期：</span>
                    <span className="font-medium text-slate-700 dark:text-slate-200">{task.planDate}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <Clock className="w-4 h-4 text-primary/60" />
                    <span>创建时间：</span>
                    <span className="font-medium text-slate-700 dark:text-slate-200">{task.createTime}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <MapPin className="w-4 h-4 text-primary/60" />
                    <span>机位：</span>
                    <span className="font-medium text-slate-700 dark:text-slate-200">海上A区</span>
                  </div>
                </div>

                {relatedWorkOrders.length > 0 && (
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400">关联工单：</span>
                    {relatedWorkOrders.map((wo) => (
                      <button
                        key={wo.id}
                        onClick={() => navigate(`/workorders/${wo.id}`)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-primary/10 text-primary border border-primary/20 text-xs font-medium hover:bg-primary/20 transition-colors"
                      >
                        <FileText className="w-3 h-3" />
                        {wo.orderCode}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* 总进度条 */}
              <div className="w-full lg:w-80 shrink-0">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">巡检总进度</span>
                  <span className="text-sm font-bold text-primary dark:text-secondary">
                    {progressInfo.checked}/{progressInfo.total} ({progressInfo.percent.toFixed(0)}%)
                  </span>
                </div>
                <div className="h-3 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary via-secondary to-ocean-teal rounded-full transition-all duration-700"
                    style={{ width: `${progressInfo.percent}%` }}
                  />
                </div>
                <div className="flex items-center justify-between mt-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-success" />
                    正常 {progressInfo.normal}
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-danger" />
                    异常 {progressInfo.abnormal}
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-slate-300 dark:bg-slate-600" />
                    未检查 {progressInfo.total - progressInfo.checked}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 分系统 Tab */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
          <div className="flex border-b border-slate-100 dark:border-slate-700 overflow-x-auto no-scrollbar">
            {subsystemTabs.map((tab) => {
              const stats = subsystemStats[tab.key];
              const isActive = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={cn(
                    'flex items-center gap-2.5 px-6 py-4 shrink-0 border-b-2 transition-all relative',
                    isActive
                      ? 'border-primary text-primary dark:border-secondary dark:text-secondary bg-primary/[0.02] dark:bg-secondary/[0.05]'
                      : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/30'
                  )}
                >
                  <div className={cn(
                    'w-9 h-9 rounded-xl flex items-center justify-center transition-all',
                    isActive ? tab.bgColor : 'bg-slate-100 dark:bg-slate-700'
                  )}>
                    <tab.icon className={cn('w-4.5 h-4.5', isActive ? tab.color : 'text-slate-400')} />
                  </div>
                  <div className="flex flex-col items-start">
                    <span className="text-sm font-semibold">{tab.label}</span>
                    <span className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                      {stats.checked}/{stats.total} 项
                      {stats.abnormal > 0 && (
                        <span className="ml-1.5 text-danger font-bold">· {stats.abnormal}异常</span>
                      )}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* 检查项清单 */}
          <div className="p-5 space-y-6">
            {getCurrentTabItems().map((section) => (
              <div key={section.category}>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-1 h-4 rounded-full bg-gradient-to-b from-primary to-secondary" />
                  <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200">{section.category}</h3>
                  <span className="text-xs text-slate-400 dark:text-slate-500">
                    ({section.items.filter((i) => itemStatuses[i.id] !== '未检查').length}/{section.items.length})
                  </span>
                </div>

                <div className="space-y-3">
                  {section.items.map((item) => (
                    <CheckItemRow
                      key={item.id}
                      item={item}
                      status={itemStatuses[item.id] || '未检查'}
                      isExpanded={!!expandedItems[item.id]}
                      abnormalData={abnormalData[item.id]}
                      onStatusChange={(s) => handleStatusChange(item.id, s)}
                      onToggleExpand={() => toggleExpand(item.id)}
                      onUpdateAbnormal={(f, v) => updateAbnormal(item.id, f, v)}
                      onAddImage={() => addImage(item.id)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 底部操作栏 */}
        <div className="sticky bottom-0 -mx-4 md:-mx-6 lg:-mx-8 px-4 md:px-6 lg:px-8 py-4 bg-gradient-to-t from-slate-50 dark:from-slate-900 via-slate-50/95 dark:via-slate-900/95 to-transparent -mt-2 pt-6 z-10">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 max-w-[1600px] mx-auto">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              <Info className="w-3.5 h-3.5 inline-block mr-1 -mt-0.5" />
              已完成 {progressInfo.checked} 项，共 {progressInfo.total} 项
              {progressInfo.abnormal > 0 && (
                <span className="ml-2 text-danger font-semibold">· 发现 {progressInfo.abnormal} 项异常将自动生成工单</span>
              )}
            </div>
            <div className="flex items-center gap-2.5">
              <button
                disabled={isCompleted}
                className={cn(
                  'flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-sm font-medium transition-all shadow-sm',
                  isCompleted
                    ? 'text-slate-400 dark:text-slate-500 cursor-not-allowed opacity-60'
                    : 'text-slate-600 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-600'
                )}
              >
                <Save className="w-4 h-4" />
                <span>保存草稿</span>
              </button>
              <button
                onClick={handleComplete}
                disabled={isCompleted}
                className={cn(
                  'flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl text-white text-sm font-medium transition-all shadow-sm',
                  isCompleted
                    ? 'bg-slate-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-ocean-teal to-success hover:shadow-lg hover:shadow-success/25'
                )}
              >
                <CheckSquare className="w-4 h-4" />
                <span>{isCompleted ? '已完成' : '标记完成'}</span>
              </button>
              {relatedWorkOrders.length > 0 && (
                <button
                  onClick={() => navigate('/workorders')}
                  className="flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary to-secondary text-white text-sm font-medium hover:shadow-lg hover:shadow-primary/25 transition-all shadow-sm"
                >
                  <FileText className="w-4 h-4" />
                  <span>查看关联工单</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 成功提示弹窗 */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-md mx-4 shadow-2xl">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-success/10 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-success" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">巡检任务已完成</h3>
                </div>
              </div>
              <button
                onClick={() => setShowSuccessModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 mb-6">
              {generatedWorkOrder ? (
                <>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    已自动生成 <span className="font-bold text-primary">1</span> 张故障工单
                  </p>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-slate-500 dark:text-slate-400">工单号</span>
                      <span className="text-sm font-bold font-mono text-primary">{generatedWorkOrder.orderCode}</span>
                    </div>
                    <div className="text-sm text-slate-700 dark:text-slate-200 font-medium">
                      {generatedWorkOrder.faultTitle}
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <span className={cn(
                        'px-2 py-0.5 rounded text-xs font-bold',
                        generatedWorkOrder.priority === '紧急'
                          ? 'bg-danger/10 text-danger'
                          : generatedWorkOrder.priority === '高'
                          ? 'bg-orange-500/10 text-orange-500'
                          : 'bg-warning/10 text-warning-700'
                      )}>
                        {generatedWorkOrder.priority}
                      </span>
                      <span className="px-2 py-0.5 rounded text-xs font-medium bg-slate-200 dark:bg-slate-600 text-slate-600 dark:text-slate-300">
                        {generatedWorkOrder.category}
                      </span>
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  所有检查项正常，未生成工单
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <button
                  onClick={handleGoToInspectionList}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-200 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-600 transition-all"
                >
                  返回巡检列表
                </button>
                {generatedWorkOrder && (
                  <button
                    onClick={() => {
                      setShowSuccessModal(false);
                      navigate('/workorders');
                    }}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-gradient-to-r from-primary to-secondary text-white text-sm font-medium hover:shadow-lg hover:shadow-primary/25 transition-all flex items-center justify-center gap-1.5"
                  >
                    <ExternalLink className="w-4 h-4" />
                    查看工单
                  </button>
                )}
              </div>
              {!generatedWorkOrder && (
                <button
                  onClick={() => setShowSuccessModal(false)}
                  className="w-full px-4 py-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 text-xs transition-all"
                >
                  留在当前页面
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}

/* ============================================
 * 检查项行组件
 * ============================================ */
function CheckItemRow({
  item,
  status,
  isExpanded,
  abnormalData,
  onStatusChange,
  onToggleExpand,
  onUpdateAbnormal,
  onAddImage,
}: {
  item: InspectionItem;
  status: ItemStatus;
  isExpanded: boolean;
  abnormalData?: AbnormalData;
  onStatusChange: (status: ItemStatus) => void;
  onToggleExpand: () => void;
  onUpdateAbnormal: (field: keyof AbnormalData, value: any) => void;
  onAddImage: () => void;
}) {
  const isAbnormal = status === '异常';

  return (
    <div
      className={cn(
        'rounded-xl border transition-all overflow-hidden',
        isAbnormal
          ? 'border-danger/30 bg-danger/[0.03] dark:bg-danger/[0.05]'
          : status === '正常'
          ? 'border-success/30 bg-success/[0.02] dark:bg-success/[0.03]'
          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 hover:border-primary/30 dark:hover:border-secondary/30'
      )}
    >
      <div className="flex flex-col md:flex-row md:items-center gap-3 p-4">
        {/* 左侧：检查项信息 */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs text-slate-400 dark:text-slate-500 font-mono">{item.id}</span>
            <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100">{item.name}</h4>
            {status === '正常' && (
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-success/10 text-success text-[10px] font-bold">
                <CheckCircle className="w-3 h-3" />
                正常
              </span>
            )}
            {isAbnormal && (
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-danger/10 text-danger text-[10px] font-bold animate-pulse">
                <AlertTriangle className="w-3 h-3" />
                异常
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            <span className="font-medium text-slate-600 dark:text-slate-300">检查标准：</span>
            {item.description}
          </p>
        </div>

        {/* 右侧：状态按钮组 */}
        <div className="flex items-center gap-2 shrink-0">
          {(['正常', '异常', '未检查'] as ItemStatus[]).map((s) => {
            const cfg = statusBtnConfig[s];
            const isActive = status === s;
            return (
              <button
                key={s}
                onClick={() => onStatusChange(s)}
                className={cn(
                  'flex items-center gap-1 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-all shadow-sm',
                  isActive ? cfg.active : cfg.base,
                  !isActive && 'hover:border-slate-300 dark:hover:border-slate-500 hover:scale-[1.02]'
                )}
              >
                <cfg.icon className="w-3.5 h-3.5" />
                <span>{cfg.label}</span>
              </button>
            );
          })}

          {/* 异常展开按钮 */}
          {isAbnormal && (
            <button
              onClick={onToggleExpand}
              className="flex items-center gap-1 px-2 py-2 rounded-lg bg-white/80 dark:bg-slate-700/80 border border-danger/30 text-danger hover:bg-danger/10 transition-all"
              title={isExpanded ? '收起详情' : '展开异常详情'}
            >
              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          )}
        </div>
      </div>

      {/* 异常展开内容 */}
      {isAbnormal && isExpanded && abnormalData && (
        <div className="px-4 pb-4 pt-0">
          <div className="ml-0 md:ml-4 pl-0 md:pl-4 pt-3 border-t border-dashed border-danger/20 space-y-4">
            {/* 异常描述 */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                异常描述 <span className="text-danger">*</span>
              </label>
              <textarea
                value={abnormalData.description}
                onChange={(e) => onUpdateAbnormal('description', e.target.value)}
                rows={3}
                placeholder="请详细描述异常情况，包括位置、现象、程度等..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-danger/30 focus:border-danger/50 resize-none"
              />
            </div>

            <div className="flex flex-col md:flex-row md:items-start gap-4">
              {/* 严重程度 */}
              <div className="flex-1">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  严重程度
                </label>
                <div className="flex flex-wrap gap-2">
                  {(['轻微', '一般', '严重', '紧急'] as const).map((sev) => (
                    <button
                      key={sev}
                      onClick={() => onUpdateAbnormal('severity', sev)}
                      className={cn(
                        'px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-all',
                        abnormalData.severity === sev
                          ? sev === '轻微'
                            ? 'bg-ocean-teal text-white border-ocean-teal shadow-ocean-teal/25 shadow-sm'
                            : sev === '一般'
                            ? 'bg-warning text-warning-700 border-warning shadow-warning/25 shadow-sm'
                            : sev === '严重'
                            ? 'bg-orange-500 text-white border-orange-500 shadow-orange-500/25 shadow-sm'
                            : 'bg-danger text-white border-danger shadow-danger/30 shadow-lg animate-pulse'
                          : 'bg-slate-50 dark:bg-slate-700 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-600 hover:border-slate-300'
                      )}
                    >
                      {sev}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 上传图片 */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                现场照片（可选）
              </label>
              <div className="flex flex-wrap items-center gap-2.5">
                {abnormalData.images.map((img, idx) => (
                  <div
                    key={idx}
                    className="relative w-20 h-20 rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-600 border border-slate-200 dark:border-slate-600 flex items-center justify-center overflow-hidden group"
                  >
                    <ImageIcon className="w-7 h-7 text-slate-400" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <span className="text-[10px] text-white font-bold">查看大图</span>
                    </div>
                    <button
                      onClick={() => onUpdateAbnormal('images', abnormalData.images.filter((_, i) => i !== idx))}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-danger text-white flex items-center justify-center text-[10px] shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      ×
                    </button>
                  </div>
                ))}
                <button
                  onClick={onAddImage}
                  className="w-20 h-20 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-600 flex flex-col items-center justify-center gap-1 text-slate-400 hover:border-primary hover:text-primary dark:hover:border-secondary dark:hover:text-secondary transition-all group"
                >
                  <Camera className="w-6 h-6 group-hover:scale-110 transition-transform" />
                  <Upload className="w-3 h-3 -mt-2 opacity-60" />
                  <span className="text-[10px] font-medium">上传</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
