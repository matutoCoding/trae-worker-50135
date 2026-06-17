import { useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  AlertTriangle,
  CheckCircle,
  User,
  Calendar,
  MapPin,
  Clock,
  FileText,
  Wrench,
  Package,
  Timer,
  UserCheck,
  Send,
  CheckSquare,
  XCircle,
  Plus,
  Trash2,
  Image as ImageIcon,
  Camera,
  Upload,
  Wind,
  ChevronRight,
  Award,
  Info,
  Edit3,
  ClipboardList,
  ExternalLink,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppLayout } from '@/components/layout/AppLayout';
import { StatusBadge, PriorityBadge } from '@/components/ui/StatusBadge';
import { useAppStore } from '@/store/useAppStore';
import type { WorkOrder, SparePartUsed } from '@/data/workorders';

const priorityColorMap: Record<string, string> = {
  '低': 'from-slate-400 to-slate-300',
  '中': 'from-secondary to-secondary/60',
  '高': 'from-warning to-warning/60',
  '紧急': 'from-danger to-danger/60',
};

const priorityBgMap: Record<string, string> = {
  '低': 'bg-slate-400',
  '中': 'bg-secondary',
  '高': 'bg-warning',
  '紧急': 'bg-danger',
};

export default function WorkOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const getWorkOrderById = useAppStore((state) => state.getWorkOrderById);

  const workOrder = useMemo(() => {
    const order = getWorkOrderById(id || '');
    return order;
  }, [id, getWorkOrderById]);

  if (!workOrder) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center h-full text-slate-400">
          <ClipboardList className="w-16 h-16 mb-4 opacity-30" />
          <p className="text-lg font-medium">工单不存在</p>
          <button
            onClick={() => navigate('/workorders')}
            className="mt-4 px-4 py-2 rounded-xl bg-primary/10 text-primary hover:bg-primary/20 text-sm font-medium transition-all"
          >
            返回工单列表
          </button>
        </div>
      </AppLayout>
    );
  }

  const [repairPlan, setRepairPlan] = useState(workOrder.repairPlan || '');
  const [spareParts, setSpareParts] = useState<SparePartUsed[]>(workOrder.sparePartsUsed || []);
  const [workHours, setWorkHours] = useState(workOrder.actualWorkHours?.toString() || '');
  const [acceptanceComment, setAcceptanceComment] = useState(workOrder.acceptanceComment || '');
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const addSparePart = () => {
    setSpareParts((prev) => [
      ...prev,
      { partNumber: '', partName: '', quantity: 1, unit: '个', unitPrice: 0, totalPrice: 0 },
    ]);
  };

  const updateSparePart = (index: number, field: keyof SparePartUsed, value: any) => {
    setSpareParts((prev) => {
      const next = [...prev];
      (next[index] as any)[field] = value;
      if (field === 'quantity' || field === 'unitPrice') {
        next[index].totalPrice = next[index].quantity * next[index].unitPrice;
      }
      return next;
    });
  };

  const removeSparePart = (index: number) => {
    setSpareParts((prev) => prev.filter((_, i) => i !== index));
  };

  const totalPartsCost = spareParts.reduce((sum, p) => sum + p.totalPrice, 0);

  const canShowAction = (action: 'assign' | 'start' | 'submit' | 'close') => {
    switch (action) {
      case 'assign': return workOrder.status === '待受理';
      case 'start': return workOrder.status === '已分派';
      case 'submit': return workOrder.status === '处理中';
      case 'close': return workOrder.status === '待验收';
      default: return false;
    }
  };

  return (
    <AppLayout>
      <div className="flex flex-col h-full gap-6">
        {/* 返回按钮 */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 hover:text-primary dark:hover:text-secondary transition-colors w-fit"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>返回工单列表</span>
        </button>

        {/* 工单头 */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
          <div className={cn('h-2 w-full bg-gradient-to-r', priorityColorMap[workOrder.priority])} />
          <div className="p-6 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-3 mb-3">
                {/* 大优先级标签 */}
                <div className={cn(
                  'inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white font-bold text-sm shadow-lg',
                  priorityBgMap[workOrder.priority],
                  workOrder.priority === '紧急' && 'animate-pulse shadow-danger/30'
                )}>
                  <AlertTriangle className="w-4.5 h-4.5" />
                  <span>{workOrder.priority}优先级</span>
                </div>

                {/* 紧急标记 */}
                {workOrder.priority === '紧急' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-danger/10 text-danger border border-danger/20 text-xs font-bold">
                    ⚡ 需立即处理
                  </span>
                )}

                <PriorityBadge priority={workOrder.priority === '紧急' ? 'critical' : workOrder.priority === '高' ? 'high' : workOrder.priority === '中' ? 'medium' : 'low'} size="md" withDot />

                {/* 状态 */}
                <StatusBadge
                  variant={
                    workOrder.status === '待受理' ? 'info' :
                    workOrder.status === '已分派' ? 'primary' :
                    workOrder.status === '处理中' ? 'in_progress' :
                    workOrder.status === '待验收' ? 'pending' : 'completed'
                  }
                  size="md"
                  withDot
                  pulse={workOrder.status === '处理中'}
                >
                  {workOrder.status}
                </StatusBadge>
              </div>

              {/* 标题 */}
              <h1 className="text-xl md:text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2 leading-snug">
                {workOrder.faultTitle}
              </h1>

              {/* 编号 + 代码 */}
              <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
                <span className="font-mono bg-slate-100 dark:bg-slate-700 px-2.5 py-1 rounded-lg font-bold">
                  {workOrder.orderCode}
                </span>
                <span className="inline-flex items-center gap-1">
                  <FileText className="w-4 h-4" />
                  故障代码：<span className="font-medium text-slate-700 dark:text-slate-200">{workOrder.faultCode}</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 主体内容：左侧主区 + 右侧信息栏 */}
        <div className="flex flex-col xl:flex-row gap-6 flex-1 min-h-0">
          {/* 左侧主要区 */}
          <div className="flex-1 min-w-0 space-y-5 overflow-y-auto pr-1">
            {/* 故障描述 */}
            <SectionCard title="故障描述" icon={AlertTriangle} badge={{ text: workOrder.category, variant: 'warning' }}>
              <div className="space-y-4">
                {/* 现场图片 */}
                {workOrder.attachments && workOrder.attachments.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {workOrder.attachments.map((img, idx) => (
                      <div
                        key={idx}
                        onClick={() => setPreviewImage(img)}
                        className="aspect-[4/3] rounded-lg overflow-hidden cursor-pointer group relative border border-slate-200 dark:border-slate-600 hover:border-primary/30 dark:hover:border-secondary/30 transition-all"
                      >
                        <img
                          src={img}
                          alt={`现场照片 ${idx + 1}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all flex items-center justify-center">
                          <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                            <ImageIcon className="w-8 h-8 text-white drop-shadow-lg" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-600 rounded-xl bg-slate-50/50 dark:bg-slate-700/20">
                    <ImageIcon className="w-10 h-10 mb-2 opacity-30" />
                    <p className="text-sm">暂无现场图片</p>
                  </div>
                )}

                {/* 详细描述 */}
                <div className="bg-slate-50 dark:bg-slate-700/30 rounded-xl p-4 border border-slate-100 dark:border-slate-600">
                  <div className="flex items-start gap-3">
                    <Info className="w-4.5 h-4.5 text-primary shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                        {workOrder.faultDescription}
                      </p>
                      <div className="mt-3 pt-3 border-t border-dashed border-slate-200 dark:border-slate-600 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <span>
                          <span className="opacity-60">发生时间：</span>
                          <span className="font-medium text-slate-600 dark:text-slate-300">{workOrder.occurrenceTime}</span>
                        </span>
                        <span>
                          <span className="opacity-60">报告方式：</span>
                          <span className="font-medium text-slate-600 dark:text-slate-300">
                            {workOrder.reporter === '系统自动告警' ? 'SCADA系统自动告警' : '运维人员现场报告'}
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </SectionCard>

            {/* 维修方案 */}
            <SectionCard title="维修方案" icon={Wrench} badge={{ text: workOrder.status === '待受理' ? '待填写' : '已制定', variant: workOrder.status === '待受理' ? 'info' : 'success' }}>
              <div className="relative">
                <textarea
                  value={repairPlan}
                  onChange={(e) => setRepairPlan(e.target.value)}
                  rows={5}
                  placeholder="请输入维修方案，包括维修步骤、所需工具、技术要求、安全注意事项等..."
                  className={cn(
                    'w-full px-4 py-3 rounded-xl text-sm leading-relaxed resize-none transition-all',
                    workOrder.status === '待受理'
                      ? 'bg-white dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary'
                      : 'bg-slate-50 dark:bg-slate-700/30 border border-slate-100 dark:border-slate-600 text-slate-700 dark:text-slate-200'
                  )}
                  readOnly={workOrder.status === '已关闭'}
                />
                {workOrder.status !== '已关闭' && workOrder.status !== '待受理' && (
                  <button className="absolute top-3 right-3 p-1.5 rounded-lg text-slate-400 hover:text-primary hover:bg-primary/10 transition-all" title="编辑">
                    <Edit3 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </SectionCard>

            {/* 备件消耗清单 */}
            <SectionCard title="备件消耗清单" icon={Package} extra={
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  合计：<span className="font-bold text-danger">{totalPartsCost.toLocaleString('zh-CN')}</span> 元
                </span>
                {['已分派', '处理中'].includes(workOrder.status) && (
                  <button
                    onClick={addSparePart}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 text-xs font-semibold transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    添加备件
                  </button>
                )}
              </div>
            }>
              {spareParts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-600 rounded-xl">
                  <Package className="w-10 h-10 mb-2 opacity-30" />
                  <p className="text-sm">暂无备件消耗记录</p>
                </div>
              ) : (
                <div className="overflow-x-auto -mx-2">
                  <table className="w-full min-w-[600px]">
                    <thead>
                      <tr className="border-b border-slate-100 dark:border-slate-700">
                        <th className="px-2 py-2.5 text-left text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">备件编号</th>
                        <th className="px-2 py-2.5 text-left text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">备件名称</th>
                        <th className="px-2 py-2.5 text-center text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider w-20">数量</th>
                        <th className="px-2 py-2.5 text-center text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider w-16">单位</th>
                        <th className="px-2 py-2.5 text-right text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider w-28">单价(元)</th>
                        <th className="px-2 py-2.5 text-right text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider w-28">小计(元)</th>
                        {['已分派', '处理中'].includes(workOrder.status) && (
                          <th className="px-2 py-2.5 text-center text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider w-12">操作</th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 dark:divide-slate-700/50">
                      {spareParts.map((part, idx) => (
                        <tr key={idx}>
                          <td className="px-2 py-2">
                            <input
                              value={part.partNumber}
                              onChange={(e) => updateSparePart(idx, 'partNumber', e.target.value)}
                              placeholder="编号"
                              className="w-full px-2 py-1.5 rounded-lg bg-transparent border border-transparent hover:border-slate-200 dark:hover:border-slate-600 focus:border-primary focus:outline-none text-xs"
                              readOnly={workOrder.status === '已关闭' || workOrder.status === '待验收'}
                            />
                          </td>
                          <td className="px-2 py-2">
                            <input
                              value={part.partName}
                              onChange={(e) => updateSparePart(idx, 'partName', e.target.value)}
                              placeholder="备件名称"
                              className="w-full px-2 py-1.5 rounded-lg bg-transparent border border-transparent hover:border-slate-200 dark:hover:border-slate-600 focus:border-primary focus:outline-none text-sm font-medium text-slate-700 dark:text-slate-200"
                              readOnly={workOrder.status === '已关闭' || workOrder.status === '待验收'}
                            />
                          </td>
                          <td className="px-2 py-2 text-center">
                            <input
                              type="number"
                              value={part.quantity}
                              onChange={(e) => updateSparePart(idx, 'quantity', Number(e.target.value))}
                              className="w-16 px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 focus:border-primary focus:outline-none text-center text-sm font-semibold"
                              min={1}
                              readOnly={workOrder.status === '已关闭' || workOrder.status === '待验收'}
                            />
                          </td>
                          <td className="px-2 py-2 text-center">
                            <select
                              value={part.unit}
                              onChange={(e) => updateSparePart(idx, 'unit', e.target.value)}
                              className="px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 focus:border-primary focus:outline-none text-xs"
                              disabled={workOrder.status === '已关闭' || workOrder.status === '待验收'}
                            >
                              {['个', '台', '套', 'KG', 'L', '块', '米'].map((u) => (
                                <option key={u} value={u}>{u}</option>
                              ))}
                            </select>
                          </td>
                          <td className="px-2 py-2 text-right">
                            <input
                              type="number"
                              value={part.unitPrice}
                              onChange={(e) => updateSparePart(idx, 'unitPrice', Number(e.target.value))}
                              className="w-24 px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 focus:border-primary focus:outline-none text-right text-sm"
                              readOnly={workOrder.status === '已关闭' || workOrder.status === '待验收'}
                            />
                          </td>
                          <td className="px-2 py-2 text-right">
                            <span className="text-sm font-bold text-primary dark:text-secondary">
                              ¥{part.totalPrice.toLocaleString('zh-CN')}
                            </span>
                          </td>
                          {['已分派', '处理中'].includes(workOrder.status) && (
                            <td className="px-2 py-2 text-center">
                              <button
                                onClick={() => removeSparePart(idx)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-danger hover:bg-danger/10 transition-all"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </SectionCard>

            {/* 维修工时记录 */}
            <SectionCard title="维修工时记录" icon={Timer} extra={
              workOrder.actualWorkHours !== undefined ? (
                <StatusBadge variant="success" size="sm">已记录</StatusBadge>
              ) : (
                <StatusBadge variant="info" size="sm">待记录</StatusBadge>
              )
            }>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    实际维修工时（小时）
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      value={workHours}
                      onChange={(e) => setWorkHours(e.target.value)}
                      placeholder="请输入实际维修工时"
                      className="w-full px-4 py-2.5 pr-12 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                      readOnly={workOrder.status === '已关闭' || workOrder.status === '待验收' || workOrder.status === '待受理'}
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-medium">
                      小时
                    </span>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    人工成本估算
                  </label>
                  <div className="h-[42px] px-4 rounded-xl bg-gradient-to-r from-ocean-teal/10 to-primary/10 dark:from-ocean-teal/20 dark:to-primary/20 border border-ocean-teal/20 dark:border-ocean-teal/30 flex items-center">
                    <span className="text-lg font-bold bg-gradient-to-r from-ocean-teal to-primary dark:from-secondary dark:to-ocean-teal bg-clip-text text-transparent">
                      ¥{((Number(workHours) || 0) * 180).toLocaleString('zh-CN')}
                    </span>
                    <span className="ml-1.5 text-xs text-slate-500 dark:text-slate-400">
                      (¥180/时)
                    </span>
                  </div>
                </div>
              </div>

              {/* 上传维修照片 */}
              {['处理中', '待验收', '已关闭'].includes(workOrder.status) && (
                <div className="mt-5 pt-5 border-t border-dashed border-slate-100 dark:border-slate-700">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-3">
                    维修完成照片
                  </label>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {[1, 2].map((n) => (
                      <div
                        key={n}
                        className="relative w-20 h-20 rounded-xl bg-gradient-to-br from-success/10 to-secondary/10 dark:from-success/20 dark:to-secondary/20 border border-success/20 dark:border-success/30 flex items-center justify-center overflow-hidden group"
                      >
                        <div
                          className="absolute inset-0 opacity-50"
                          style={{
                            backgroundImage:
                              `url("https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent('海上风电维修完成 工业场景 专业')}&image_size=square")`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                          }}
                        />
                        <CheckCircle className="w-6 h-6 text-success relative z-10 drop-shadow" />
                        <span className="absolute bottom-1 right-1 text-[9px] bg-black/40 text-white px-1 py-0.5 rounded font-mono">
                          DONE{n}
                        </span>
                      </div>
                    ))}
                    {workOrder.status !== '已关闭' && (
                      <button className="w-20 h-20 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-600 flex flex-col items-center justify-center gap-1 text-slate-400 hover:border-success hover:text-success transition-all group">
                        <Camera className="w-6 h-6 group-hover:scale-110 transition-transform" />
                        <Upload className="w-3 h-3 -mt-2 opacity-60" />
                        <span className="text-[10px] font-medium">上传</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </SectionCard>
          </div>

          {/* 右侧信息栏 */}
          <aside className="xl:w-80 shrink-0 space-y-5">
            <div className="sticky top-0 space-y-5">
              {/* 基础信息 */}
              <SectionCard title="基础信息" icon={Info}>
                <div className="space-y-3.5">
                  <InfoRow icon={Wind} label="风机信息">
                    <div>
                      <p className="font-bold text-slate-800 dark:text-slate-100">{workOrder.turbineCode}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{workOrder.turbineName}</p>
                    </div>
                  </InfoRow>
                  <InfoRow icon={MapPin} label="机位位置">
                    <span className="text-sm text-slate-700 dark:text-slate-200">海上{workOrder.turbineName.charAt(0)}区</span>
                  </InfoRow>
                  <InfoRow icon={User} label="报告人">
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{workOrder.reporter}</span>
                  </InfoRow>
                  <InfoRow icon={Calendar} label="报告时间">
                    <span className="text-sm text-slate-700 dark:text-slate-200">{workOrder.reportTime}</span>
                  </InfoRow>
                  {workOrder.assignee && (
                    <InfoRow icon={UserCheck} label="处理人">
                      <div>
                        <p className="font-medium text-slate-700 dark:text-slate-200 text-sm">{workOrder.assignee}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{workOrder.assigneeTeam}</p>
                      </div>
                    </InfoRow>
                  )}
                </div>
              </SectionCard>

              {/* 来源信息 */}
              <SectionCard title="来源信息" icon={ClipboardList}>
                {workOrder.sourceInspectionId ? (
                  <div className="space-y-3.5">
                    <InfoRow icon={FileText} label="来源巡检">
                      <Link
                        to={`/inspection/${workOrder.sourceInspectionId}`}
                        className="text-sm font-medium text-primary dark:text-secondary hover:underline flex items-center gap-1"
                      >
                        <span>{workOrder.sourceInspectionId}</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </InfoRow>
                    {workOrder.sourceInspectionItems && workOrder.sourceInspectionItems.length > 0 && (
                      <div>
                        <p className="text-[11px] text-slate-400 dark:text-slate-500 mb-1.5">来源异常项</p>
                        <div className="flex flex-wrap gap-1.5">
                          {workOrder.sourceInspectionItems.map((item, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-danger/10 text-danger border border-danger/20"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {workOrder.sourceInspectionRemark && (
                      <div>
                        <p className="text-[11px] text-slate-400 dark:text-slate-500 mb-1">来源备注</p>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {workOrder.sourceInspectionRemark}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center gap-2 py-2">
                    <div className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-700/50 flex items-center justify-center">
                      <Edit3 className="w-3.5 h-3.5 text-slate-400" />
                    </div>
                    <span className="text-sm text-slate-500 dark:text-slate-400">直接创建</span>
                  </div>
                )}
              </SectionCard>

              {/* 处理流程时间线 */}
              <SectionCard title="处理流程" icon={Clock}>
                <div className="space-y-0">
                  {buildTimeline(workOrder).map((node, idx, arr) => (
                    <TimelineNode
                      key={idx}
                      label={node.label}
                      time={node.time}
                      operator={node.operator}
                      description={node.description}
                      status={node.status}
                      isLast={idx === arr.length - 1}
                      icon={node.icon}
                    />
                  ))}
                </div>
              </SectionCard>

              {/* 验收结果区 */}
              {['待验收', '已关闭'].includes(workOrder.status) && (
                <SectionCard title="验收结果" icon={Award} badge={{ text: workOrder.status === '已关闭' ? '已验收' : '待验收', variant: workOrder.status === '已关闭' ? 'success' : 'warning' }}>
                  <div className="space-y-3">
                    {workOrder.acceptor && (
                      <InfoRow icon={UserCheck} label="验收人">
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{workOrder.acceptor}</span>
                      </InfoRow>
                    )}
                    {workOrder.acceptanceTime && (
                      <InfoRow icon={Calendar} label="验收时间">
                        <span className="text-sm text-slate-700 dark:text-slate-200">{workOrder.acceptanceTime}</span>
                      </InfoRow>
                    )}
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">验收意见</label>
                      <textarea
                        value={acceptanceComment}
                        onChange={(e) => setAcceptanceComment(e.target.value)}
                        rows={4}
                        placeholder="请填写验收意见..."
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none"
                        readOnly={workOrder.status === '已关闭' || workOrder.status !== '待验收'}
                      />
                    </div>
                  </div>
                </SectionCard>
              )}
            </div>
          </aside>
        </div>

        {/* 底部操作按钮 */}
        <div className="sticky bottom-0 -mx-4 md:-mx-6 lg:-mx-8 px-4 md:px-6 lg:px-8 py-4 bg-gradient-to-t from-slate-50 dark:from-slate-900 via-slate-50/95 dark:via-slate-900/95 to-transparent -mt-2 pt-6 z-10">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-2.5 max-w-[1600px] mx-auto">
            {canShowAction('assign') && (
              <button className="flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary to-secondary text-white text-sm font-medium hover:shadow-lg hover:shadow-primary/25 transition-all shadow-sm">
                <UserCheck className="w-4 h-4" />
                <span>分派工单</span>
              </button>
            )}
            {canShowAction('start') && (
              <button className="flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-ocean-teal to-success text-white text-sm font-medium hover:shadow-lg hover:shadow-success/25 transition-all shadow-sm">
                <Wrench className="w-4 h-4" />
                <span>开始处理</span>
              </button>
            )}
            {canShowAction('submit') && (
              <button className="flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-warning to-orange-500 text-white text-sm font-medium hover:shadow-lg hover:shadow-warning/25 transition-all shadow-sm">
                <Send className="w-4 h-4" />
                <span>提交验收</span>
              </button>
            )}
            {canShowAction('close') && (
              <>
                <button className="flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-white dark:bg-slate-700 border border-danger/30 text-danger text-sm font-medium hover:bg-danger/5 transition-all shadow-sm">
                  <XCircle className="w-4 h-4" />
                  <span>验收不通过</span>
                </button>
                <button className="flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-success to-ocean-teal text-white text-sm font-medium hover:shadow-lg hover:shadow-success/25 transition-all shadow-sm">
                  <CheckSquare className="w-4 h-4" />
                  <span>验收通过，关闭工单</span>
                </button>
              </>
            )}
            {workOrder.status === '已关闭' && (
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-success/10 text-success text-sm font-medium border border-success/20">
                <CheckCircle className="w-4.5 h-4.5" />
                <span>工单已归档关闭</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 图片预览模态框 */}
      {previewImage && (
        <div
          className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4"
          onClick={() => setPreviewImage(null)}
        >
          <button
            onClick={() => setPreviewImage(null)}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-white/20 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={previewImage}
            alt="预览图片"
            className="max-w-full max-h-full object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </AppLayout>
  );
}

/* ============================================
 * 通用卡片组件
 * ============================================ */
function SectionCard({
  title,
  icon: Icon,
  children,
  badge,
  extra,
}: {
  title: string;
  icon: typeof AlertTriangle;
  children: React.ReactNode;
  badge?: { text: string; variant: 'info' | 'success' | 'warning' | 'danger' | 'primary' };
  extra?: React.ReactNode;
}) {
  const badgeVariantMap = {
    info: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-700 dark:text-slate-300 dark:border-slate-600',
    success: 'bg-success/10 text-success border-success/20',
    warning: 'bg-warning/10 text-warning-700 border-warning/20',
    danger: 'bg-danger/10 text-danger border-danger/20',
    primary: 'bg-primary/10 text-primary border-primary/20',
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-700/20">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary/10 dark:bg-secondary/15 flex items-center justify-center">
            <Icon className="w-4 h-4 text-primary dark:text-secondary" />
          </div>
          <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200">{title}</h3>
          {badge && (
            <span className={cn(
              'inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold border',
              badgeVariantMap[badge.variant]
            )}>
              {badge.text}
            </span>
          )}
        </div>
        {extra}
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

/* ============================================
 * 信息行组件
 * ============================================ */
function InfoRow({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof User;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-700/50 flex items-center justify-center shrink-0 mt-0.5">
        <Icon className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[11px] text-slate-400 dark:text-slate-500 mb-0.5">{label}</p>
        {children}
      </div>
    </div>
  );
}

/* ============================================
 * 时间线节点组件
 * ============================================ */
type TimelineNodeData = {
  label: string;
  time: string;
  operator: string;
  description: string;
  status: 'done' | 'current' | 'pending';
  icon: typeof AlertTriangle;
};

function buildTimeline(wo: WorkOrder): TimelineNodeData[] {
  const nodes: TimelineNodeData[] = [
    {
      label: '创建工单',
      time: wo.reportTime,
      operator: wo.reporter,
      description: `提交故障：${wo.faultTitle}`,
      status: 'done',
      icon: AlertTriangle,
    },
  ];

  if (wo.status !== '待受理') {
    nodes.push({
      label: '分派工单',
      time: wo.assignTime || '',
      operator: '调度中心',
      description: `分派给 ${wo.assigneeTeam} ${wo.assignee}`,
      status: 'done',
      icon: UserCheck,
    });
  } else {
    nodes.push({
      label: '待分派',
      time: '',
      operator: '调度中心',
      description: '等待调度员分派处理人员',
      status: 'current',
      icon: UserCheck,
    });
    return nodes;
  }

  if (['处理中', '待验收', '已关闭'].includes(wo.status)) {
    nodes.push({
      label: '开始处理',
      time: wo.startProcessTime || '',
      operator: wo.assignee || '',
      description: '现场排查确认，执行维修方案',
      status: 'done',
      icon: Wrench,
    });
  } else {
    nodes.push({
      label: '待开始',
      time: '',
      operator: wo.assignee || '',
      description: '等待处理人员出发维修',
      status: 'current',
      icon: Wrench,
    });
    return nodes;
  }

  if (['待验收', '已关闭'].includes(wo.status)) {
    nodes.push({
      label: '维修完成',
      time: wo.finishProcessTime || '',
      operator: wo.assignee || '',
      description: `维修完成，耗时 ${wo.actualWorkHours} 小时，消耗备件 ${(wo.sparePartsUsed || []).length} 项`,
      status: 'done',
      icon: CheckSquare,
    });
  } else {
    nodes.push({
      label: '维修进行中',
      time: '',
      operator: wo.assignee || '',
      description: '正在执行维修作业',
      status: 'current',
      icon: Wrench,
    });
    return nodes;
  }

  if (wo.status === '已关闭') {
    nodes.push({
      label: '验收通过',
      time: wo.acceptanceTime || '',
      operator: wo.acceptor || '',
      description: wo.acceptanceComment || '验收合格',
      status: 'done',
      icon: Award,
    });
    nodes.push({
      label: '关闭工单',
      time: wo.closeTime || '',
      operator: '系统',
      description: '工单归档关闭',
      status: 'done',
      icon: CheckCircle,
    });
  } else {
    nodes.push({
      label: '待验收',
      time: '',
      operator: wo.acceptor || '质检员',
      description: '等待现场验收',
      status: 'current',
      icon: Award,
    });
  }

  return nodes;
}

function TimelineNode({
  label,
  time,
  operator,
  description,
  status,
  isLast,
  icon: Icon,
}: TimelineNodeData & { isLast: boolean }) {
  return (
    <div className="relative pl-8 pb-5 last:pb-0">
      {/* 竖线 */}
      {!isLast && (
        <div className={cn(
          'absolute left-3.5 top-5 w-0.5 h-full',
          status === 'done' ? 'bg-gradient-to-b from-success to-success/30' : 'bg-slate-200 dark:bg-slate-700'
        )} />
      )}

      {/* 圆点 */}
      <div className={cn(
        'absolute left-0 top-1 w-7 h-7 rounded-full flex items-center justify-center border-2',
        status === 'done' && 'bg-success text-white border-success shadow-success/30 shadow-md',
        status === 'current' && 'bg-white dark:bg-slate-800 text-primary dark:text-secondary border-primary dark:border-secondary shadow-primary/30 shadow-md ring-4 ring-primary/20 dark:ring-secondary/20 animate-pulse',
        status === 'pending' && 'bg-white dark:bg-slate-800 text-slate-400 border-slate-300 dark:border-slate-600',
      )}>
        <Icon className="w-3.5 h-3.5" />
      </div>

      {/* 内容 */}
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className={cn(
            'text-sm font-bold',
            status === 'done' && 'text-slate-700 dark:text-slate-200',
            status === 'current' && 'text-primary dark:text-secondary',
            status === 'pending' && 'text-slate-400 dark:text-slate-500',
          )}>
            {label}
          </span>
          {status === 'current' && (
            <ChevronRight className="w-3.5 h-3.5 text-primary dark:text-secondary animate-pulse" />
          )}
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{description}</p>
        <div className="flex items-center gap-3 text-[11px] text-slate-400 dark:text-slate-500 pt-0.5">
          {operator && (
            <span className="flex items-center gap-1">
              <User className="w-3 h-3" />
              {operator}
            </span>
          )}
          {time && (
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {time.slice(5, 16)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
