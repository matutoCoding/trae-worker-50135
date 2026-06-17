import { useState, useMemo, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  AlertTriangle,
  Wind,
  Calendar,
  User,
  FileText,
  Image as ImageIcon,
  Camera,
  Plus,
  Send,
  X,
  Info,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppLayout } from '@/components/layout/AppLayout';
import { PriorityBadge } from '@/components/ui/StatusBadge';
import { turbines } from '@/data/turbines';
import { useAppStore } from '@/store/useAppStore';
import type { Priority, FaultCategory, WorkOrder } from '@/data/workorders';

const priorityOptions: { value: Priority; label: string; color: string; bgColor: string }[] = [
  { value: '低', label: '低', color: 'text-slate-600', bgColor: 'bg-slate-100 border-slate-200' },
  { value: '中', label: '中', color: 'text-secondary', bgColor: 'bg-secondary/10 border-secondary/20' },
  { value: '高', label: '高', color: 'text-warning-700', bgColor: 'bg-warning/10 border-warning/30' },
  { value: '紧急', label: '紧急', color: 'text-danger', bgColor: 'bg-danger/10 border-danger/20' },
];

const categoryOptions: FaultCategory[] = ['机械', '电气', '液压', '控制', '其他'];

const categoryColorMap: Record<FaultCategory, string> = {
  '机械': 'bg-primary/15 text-primary border-primary/20',
  '电气': 'bg-secondary/15 text-secondary border-secondary/20',
  '液压': 'bg-success/15 text-success border-success/20',
  '控制': 'bg-warning/15 text-warning-700 border-warning/20',
  '其他': 'bg-neutral/15 text-slate-600 border-slate-200',
};

export default function CreateWorkOrderPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const turbineCodeParam = searchParams.get('turbineCode');
  const addWorkOrder = useAppStore((state) => state.addWorkOrder);

  const [turbineCode, setTurbineCode] = useState(turbineCodeParam || '');
  const [category, setCategory] = useState<FaultCategory>('机械');
  const [priority, setPriority] = useState<Priority>('中');
  const [faultTitle, setFaultTitle] = useState('');
  const [faultDescription, setFaultDescription] = useState('');
  const [occurrenceDate, setOccurrenceDate] = useState(() => {
    const now = new Date();
    return now.toISOString().slice(0, 10);
  });
  const [occurrenceTime, setOccurrenceTime] = useState(() => {
    const now = new Date();
    return now.toTimeString().slice(0, 5);
  });
  const [preliminaryAnalysis, setPreliminaryAnalysis] = useState('');
  const [reporter] = useState('当前用户');
  const [attachments, setAttachments] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedTurbine = useMemo(() => {
    return turbines.find((t) => t.code === turbineCode);
  }, [turbineCode]);

  const handleSubmit = () => {
    if (!turbineCode) {
      alert('请选择故障风机');
      return;
    }
    if (!faultTitle.trim()) {
      alert('请输入故障标题');
      return;
    }
    if (!faultDescription.trim()) {
      alert('请输入故障描述');
      return;
    }

    const turbine = turbines.find((t) => t.code === turbineCode);
    const occurrenceTimeStr = `${occurrenceDate} ${occurrenceTime}:00`;
    const reportTime = new Date().toISOString().replace('T', ' ').slice(0, 19);

    const newOrderData: Omit<WorkOrder, 'id' | 'orderCode'> = {
      turbineCode: turbineCode,
      turbineName: turbine?.position || '',
      priority,
      status: '待受理',
      category,
      faultCode: '',
      faultTitle: faultTitle.trim(),
      faultDescription: faultDescription.trim(),
      occurrenceTime: occurrenceTimeStr,
      reportTime,
      reporter,
      workLogs: [
        {
          id: `L-${Date.now()}-1`,
          time: reportTime,
          operator: reporter,
          action: '创建工单',
          description: `提交故障：${faultTitle.trim()}`,
        },
      ],
    };

    if (preliminaryAnalysis.trim()) {
      (newOrderData as any).preliminaryAnalysis = preliminaryAnalysis.trim();
    }

    if (attachments.length > 0) {
      (newOrderData as any).attachments = attachments;
    }

    const newOrder = addWorkOrder(newOrderData);
    alert('工单创建成功！');
    navigate(`/workorders/${newOrder.id}`);
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const remainingSlots = 8 - attachments.length;
    if (remainingSlots <= 0) {
      alert('最多只能上传8张图片');
      return;
    }

    const filesToProcess = Array.from(files).slice(0, remainingSlots);
    let processedCount = 0;

    filesToProcess.forEach((file) => {
      if (file.size > 5 * 1024 * 1024) {
        alert(`图片 ${file.name} 超过5MB限制，已跳过`);
        processedCount++;
        if (processedCount === filesToProcess.length) {
          if (fileInputRef.current) fileInputRef.current.value = '';
        }
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        setAttachments((prev) => [...prev, base64]);
        processedCount++;
        if (processedCount === filesToProcess.length) {
          if (fileInputRef.current) fileInputRef.current.value = '';
        }
      };
      reader.onerror = () => {
        alert(`图片 ${file.name} 读取失败`);
        processedCount++;
        if (processedCount === filesToProcess.length) {
          if (fileInputRef.current) fileInputRef.current.value = '';
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveImage = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAddClick = () => {
    fileInputRef.current?.click();
  };

  const handleCancel = () => {
    navigate(-1);
  };

  return (
    <AppLayout>
      <div className="flex flex-col h-full gap-6">
        {/* 顶部标题栏 */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={handleCancel}
              className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-primary dark:hover:text-secondary hover:border-primary/30 dark:hover:border-secondary/30 transition-all"
            >
              <ArrowLeft className="w-4.5 h-4.5" />
            </button>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-slate-100">
                创建故障工单
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                填写故障信息，提交新的故障工单
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCancel}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-all"
            >
              <X className="w-4 h-4" />
              <span>取消</span>
            </button>
            <button
              onClick={handleSubmit}
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary to-secondary text-white text-sm font-medium hover:shadow-lg hover:shadow-primary/25 transition-all shadow-sm"
            >
              <Send className="w-4 h-4" />
              <span>提交工单</span>
            </button>
          </div>
        </div>

        {/* 表单内容 */}
        <div className="flex-1 overflow-y-auto pb-4">
          <div className="max-w-4xl mx-auto space-y-6">
            {/* 故障信息卡 */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-700/20">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-danger/10 flex items-center justify-center">
                    <AlertTriangle className="w-4 h-4 text-danger" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200">故障信息</h3>
                </div>
              </div>
              <div className="p-5 space-y-5">
                {/* 故障风机 */}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                    <span className="text-danger mr-1">*</span>
                    故障风机
                  </label>
                  <select
                    value={turbineCode}
                    onChange={(e) => setTurbineCode(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                  >
                    <option value="">请选择风机</option>
                    {turbines.map((t) => (
                      <option key={t.id} value={t.code}>
                        {t.code} - {t.position} [{t.status}]
                      </option>
                    ))}
                  </select>
                  {selectedTurbine && (
                    <div className="mt-2.5 p-3 rounded-xl bg-ocean-teal/5 dark:bg-ocean-teal/10 border border-ocean-teal/20">
                      <div className="flex items-center gap-2">
                        <Wind className="w-4 h-4 text-ocean-teal" />
                        <span className="text-xs text-ocean-teal font-medium">
                          {selectedTurbine.model} / {selectedTurbine.capacity}MW
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* 故障分类 */}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                    故障分类
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {categoryOptions.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setCategory(cat)}
                        className={cn(
                          'px-4 py-2 rounded-xl text-xs font-bold border transition-all',
                          category === cat
                            ? categoryColorMap[cat]
                            : 'bg-white dark:bg-slate-700/50 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500'
                        )}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 故障优先级 */}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                    故障优先级
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {priorityOptions.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => setPriority(opt.value)}
                        className={cn(
                          'flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl border-2 transition-all',
                          priority === opt.value
                            ? `${opt.bgColor} border-current ${opt.color}`
                            : 'bg-white dark:bg-slate-700/50 border-slate-200 dark:border-slate-600 text-slate-400 hover:border-slate-300 dark:hover:border-slate-500'
                        )}
                      >
                        <PriorityBadge
                          priority={
                            opt.value === '紧急' ? 'critical' :
                            opt.value === '高' ? 'high' :
                            opt.value === '中' ? 'medium' : 'low'
                          }
                          size="sm"
                          withDot
                          pulse={opt.value === '紧急'}
                        />
                        <span className="text-xs font-bold">{opt.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 故障标题 */}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                    <span className="text-danger mr-1">*</span>
                    故障标题
                  </label>
                  <input
                    type="text"
                    value={faultTitle}
                    onChange={(e) => setFaultTitle(e.target.value)}
                    placeholder="请简要描述故障现象"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                  />
                </div>

                {/* 故障描述 */}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                    <span className="text-danger mr-1">*</span>
                    故障描述
                  </label>
                  <textarea
                    value={faultDescription}
                    onChange={(e) => setFaultDescription(e.target.value)}
                    rows={5}
                    placeholder="请详细描述故障现象、发生经过、告警信息等..."
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-sm leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                  />
                </div>

                {/* 发生时间 */}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                    <Calendar className="w-3.5 h-3.5 inline mr-1" />
                    发生时间
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="date"
                      value={occurrenceDate}
                      onChange={(e) => setOccurrenceDate(e.target.value)}
                      className="px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                    />
                    <input
                      type="time"
                      value={occurrenceTime}
                      onChange={(e) => setOccurrenceTime(e.target.value)}
                      className="px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 附件和补充 */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-700/20">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-secondary/10 flex items-center justify-center">
                    <FileText className="w-4 h-4 text-secondary" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200">附件和补充</h3>
                </div>
              </div>
              <div className="p-5 space-y-5">
                {/* 故障照片 */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                      故障照片
                    </label>
                    <span className="text-[11px] text-slate-400">
                      {attachments.length}/8 张 · 单张 &lt; 5MB
                    </span>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageSelect}
                    className="hidden"
                  />
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                    {attachments.map((img, idx) => (
                      <div
                        key={idx}
                        className="relative aspect-square rounded-lg overflow-hidden group border border-slate-200 dark:border-slate-600"
                      >
                        <img
                          src={img}
                          alt={`故障照片 ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all" />
                        <button
                          onClick={() => handleRemoveImage(idx)}
                          className="absolute top-1 right-1 w-6 h-6 rounded-full bg-danger/90 text-white flex items-center justify-center text-sm font-bold opacity-0 group-hover:opacity-100 transition-opacity hover:bg-danger shadow-lg"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                    {attachments.length < 8 && (
                      <button
                        onClick={handleAddClick}
                        className="aspect-square rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-600 flex flex-col items-center justify-center gap-1.5 text-slate-400 hover:border-primary hover:text-primary dark:hover:border-secondary dark:hover:text-secondary transition-all group"
                      >
                        <Camera className="w-6 h-6 group-hover:scale-110 transition-transform" />
                        <Plus className="w-3.5 h-3.5 -mt-1 opacity-60" />
                        <span className="text-[10px] font-medium">添加图片</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* 初步原因分析 */}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                    初步原因分析
                  </label>
                  <textarea
                    value={preliminaryAnalysis}
                    onChange={(e) => setPreliminaryAnalysis(e.target.value)}
                    rows={4}
                    placeholder="请填写对故障原因的初步判断和分析（选填）..."
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-sm leading-relaxed resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                  />
                </div>

                {/* 报告人 */}
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                    报告人
                  </label>
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-700/30 border border-slate-100 dark:border-slate-700">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-ocean-teal to-primary flex items-center justify-center text-white font-bold text-sm">
                      {reporter.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{reporter}</p>
                      <p className="text-[11px] text-slate-400">运维工程师 · 运维一队</p>
                    </div>
                    <Info className="w-4 h-4 text-slate-400 ml-auto" />
                  </div>
                </div>
              </div>
            </div>

            {/* 底部操作按钮 */}
            <div className="flex items-center justify-end gap-3 pb-4">
              <button
                onClick={handleCancel}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-all"
              >
                <X className="w-4 h-4" />
                <span>取消</span>
              </button>
              <button
                onClick={handleSubmit}
                className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-gradient-to-r from-primary to-secondary text-white text-sm font-medium hover:shadow-lg hover:shadow-primary/25 transition-all shadow-sm"
              >
                <Send className="w-4 h-4" />
                <span>提交工单</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
