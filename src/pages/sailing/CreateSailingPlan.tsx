import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  X,
  Calendar,
  Clock,
  Ship,
  Users,
  Wind,
  Waves,
  AlertTriangle,
  Info,
  User,
  MapPin,
  Wrench,
  FileText,
  ChevronDown,
  Check,
  X as XIcon,
} from 'lucide-react';
import AppLayout from '@/components/layout/AppLayout';
import { StatusBadge } from '@/components/ui/StatusBadge';
import {
  maintenanceVessels,
  weatherData,
  type SafetyLevel,
  type SailingPlan,
} from '@/data/sailing';
import { personnel } from '@/data/personnel';
import { turbines } from '@/data/turbines';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';

const SAFETY_LEVEL_CONFIG: Record<
  SafetyLevel,
  { border: string; bg: string; text: string; badge: string; label: string }
> = {
  优: {
    border: 'border-emerald-300 dark:border-emerald-600/50',
    bg: 'bg-emerald-50 dark:bg-emerald-900/20',
    text: 'text-emerald-700 dark:text-emerald-300',
    badge: 'success',
    label: '安全',
  },
  良: {
    border: 'border-emerald-200 dark:border-emerald-500/40',
    bg: 'bg-emerald-50/60 dark:bg-emerald-900/10',
    text: 'text-emerald-600 dark:text-emerald-400',
    badge: 'approved',
    label: '良好',
  },
  一般: {
    border: 'border-amber-300 dark:border-amber-600/50',
    bg: 'bg-amber-50 dark:bg-amber-900/20',
    text: 'text-amber-700 dark:text-amber-300',
    badge: 'warning',
    label: '谨慎',
  },
  较差: {
    border: 'border-orange-300 dark:border-orange-600/50',
    bg: 'bg-orange-50 dark:bg-orange-900/20',
    text: 'text-orange-700 dark:text-orange-300',
    badge: 'pending',
    label: '较差',
  },
  危险: {
    border: 'border-red-400 dark:border-red-600/60',
    bg: 'bg-red-50 dark:bg-red-900/20',
    text: 'text-red-700 dark:text-red-300',
    badge: 'danger',
    label: '危险',
  },
};

function getTomorrowDate(): string {
  const tomorrow = new Date(2026, 5, 18);
  return tomorrow.toISOString().split('T')[0];
}

function generatePlanCode(dateStr: string, count: number): string {
  const datePart = dateStr.replace(/-/g, '');
  const seqPart = String(count + 1).padStart(3, '0');
  return `SP${datePart}${seqPart}`;
}

export default function CreateSailingPlan() {
  const navigate = useNavigate();
  const addSailingPlan = useAppStore((state) => state.addSailingPlan);
  const sailingPlans = useAppStore((state) => state.sailingPlans);

  const [planDate, setPlanDate] = useState(getTomorrowDate());
  const [departureTime, setDepartureTime] = useState('08:00');
  const [returnTime, setReturnTime] = useState('16:00');
  const [vesselId, setVesselId] = useState('');
  const [selectedPersonnel, setSelectedPersonnel] = useState<string[]>([]);
  const [captainId, setCaptainId] = useState('');
  const [selectedTurbines, setSelectedTurbines] = useState<string[]>([]);
  const [purpose, setPurpose] = useState('');
  const [equipment, setEquipment] = useState('');
  const [remarks, setRemarks] = useState('');

  const [showPersonnelDropdown, setShowPersonnelDropdown] = useState(false);
  const [showTurbineDropdown, setShowTurbineDropdown] = useState(false);
  const [personnelSearch, setPersonnelSearch] = useState('');
  const [turbineSearch, setTurbineSearch] = useState('');

  const availableVessels = useMemo(
    () => maintenanceVessels.filter((v) => v.status === '在港'),
    []
  );

  const selectedVessel = useMemo(
    () => maintenanceVessels.find((v) => v.id === vesselId),
    [vesselId]
  );

  const weatherForDate = useMemo(() => {
    return weatherData.find((w) => w.date === planDate);
  }, [planDate]);

  const filteredPersonnel = useMemo(() => {
    if (!personnelSearch) return personnel;
    return personnel.filter(
      (p) =>
        p.name.includes(personnelSearch) ||
        p.position.includes(personnelSearch) ||
        p.team.includes(personnelSearch)
    );
  }, [personnelSearch]);

  const filteredTurbines = useMemo(() => {
    if (!turbineSearch) return turbines;
    return turbines.filter(
      (t) =>
        t.code.toLowerCase().includes(turbineSearch.toLowerCase()) ||
        t.position.includes(turbineSearch)
    );
  }, [turbineSearch]);

  const togglePersonnel = (id: string) => {
    setSelectedPersonnel((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const toggleTurbine = (id: string) => {
    setSelectedTurbines((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  };

  const removePersonnel = (id: string) => {
    setSelectedPersonnel((prev) => prev.filter((p) => p !== id));
    if (captainId === id) setCaptainId('');
  };

  const removeTurbine = (id: string) => {
    setSelectedTurbines((prev) => prev.filter((t) => t !== id));
  };

  const handleSave = () => {
    if (!vesselId || !planDate || selectedPersonnel.length === 0 || !captainId || selectedTurbines.length === 0 || !purpose) {
      alert('请填写完整信息：船只、日期、作业人员、船长、目标风机、作业目的为必填项');
      return;
    }

    const vessel = maintenanceVessels.find((v) => v.id === vesselId);
    const captain = personnel.find((p) => p.id === captainId);
    const personnelNames = selectedPersonnel.map((id) => {
      const p = personnel.find((per) => per.id === id);
      return p?.name || '';
    });
    const turbineCodes = selectedTurbines.map((id) => {
      const t = turbines.find((tur) => tur.id === id);
      return t?.code || '';
    });

    const newPlan: Omit<SailingPlan, 'id'> = {
      planCode: generatePlanCode(planDate, sailingPlans.length),
      planDate,
      departureTime,
      returnTime,
      vesselId,
      vesselName: vessel?.name || '',
      destinationTurbines: turbineCodes,
      purpose,
      personnel: personnelNames,
      equipment: equipment ? equipment.split('\n').filter(Boolean) : [],
      status: '待审批',
      creator: '当前用户',
      createTime: new Date().toISOString().replace('T', ' ').slice(0, 19),
      remarks,
    };

    addSailingPlan(newPlan);
    navigate('/sailing');
  };

  const handleCancel = () => {
    navigate('/sailing');
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* 页面头部 */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={handleCancel}
              className="p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-primary hover:text-primary transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-slate-100">
                新增出海计划
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                填写出海计划信息，提交后进入审批流程
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCancel}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-danger hover:text-danger transition-colors"
            >
              <X className="w-4 h-4" />
              取消
            </button>
            <button
              onClick={handleSave}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium bg-primary text-white hover:bg-primary/90 transition-colors shadow-ocean-sm"
            >
              <Save className="w-4 h-4" />
              保存
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 space-y-6">
            {/* 第一块：基本信息 */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-ocean-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                  基本信息
                </h3>
              </div>
              <div className="p-5 grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    <span className="text-danger mr-1">*</span>
                    计划日期
                  </label>
                  <input
                    type="date"
                    value={planDate}
                    onChange={(e) => setPlanDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    <span className="text-danger mr-1">*</span>
                    出航时间
                  </label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="time"
                      value={departureTime}
                      onChange={(e) => setDepartureTime(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    <span className="text-danger mr-1">*</span>
                    返航时间
                  </label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="time"
                      value={returnTime}
                      onChange={(e) => setReturnTime(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 第二块：船只与人员 */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-ocean-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center gap-2">
                <Ship className="w-5 h-5 text-secondary" />
                <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                  船只与人员
                </h3>
              </div>
              <div className="p-5 space-y-5">
                {/* 运维船只 */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    <span className="text-danger mr-1">*</span>
                    运维船只
                  </label>
                  <div className="relative">
                    <Ship className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <select
                      value={vesselId}
                      onChange={(e) => setVesselId(e.target.value)}
                      className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all appearance-none cursor-pointer"
                    >
                      <option value="">请选择运维船只</option>
                      {availableVessels.map((vessel) => (
                        <option key={vessel.id} value={vessel.id}>
                          {vessel.name} - {vessel.type}（{vessel.status}）
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  </div>
                  {selectedVessel && (
                    <div className="mt-2 p-3 bg-primary/5 rounded-xl text-xs text-slate-600 dark:text-slate-400">
                      <div className="flex items-center gap-2">
                        <span>类型：{selectedVessel.type}</span>
                        <span>·</span>
                        <span>容量：{selectedVessel.capacity}人</span>
                        <span>·</span>
                        <span>船长：{selectedVessel.captain}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* 作业人员 */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    <span className="text-danger mr-1">*</span>
                    作业人员
                    <span className="text-xs text-slate-400 font-normal ml-2">
                      已选 {selectedPersonnel.length} 人
                    </span>
                  </label>
                  <div className="relative">
                    <Users className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                    <div
                      className={cn(
                        'min-h-[42px] pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-700/50 border cursor-pointer transition-all',
                        showPersonnelDropdown
                          ? 'border-primary ring-2 ring-primary/30'
                          : 'border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500'
                      )}
                      onClick={() => setShowPersonnelDropdown(!showPersonnelDropdown)}
                    >
                      {selectedPersonnel.length === 0 ? (
                        <span className="text-slate-400 text-sm">点击选择作业人员...</span>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {selectedPersonnel.map((id) => {
                            const p = personnel.find((per) => per.id === id);
                            return (
                              <span
                                key={id}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary/10 text-secondary text-xs font-medium border border-secondary/20"
                              >
                                {p?.name}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    removePersonnel(id);
                                  }}
                                  className="hover:text-danger transition-colors"
                                >
                                  <XIcon className="w-3 h-3" />
                                </button>
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                    {showPersonnelDropdown && (
                      <div className="absolute z-20 top-full left-0 right-0 mt-1 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-ocean-lg overflow-hidden">
                        <div className="p-2 border-b border-slate-100 dark:border-slate-700">
                          <input
                            type="text"
                            placeholder="搜索人员姓名、岗位、班组..."
                            value={personnelSearch}
                            onChange={(e) => setPersonnelSearch(e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-xs focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                          />
                        </div>
                        <div className="max-h-60 overflow-y-auto">
                          {filteredPersonnel.map((p) => (
                            <div
                              key={p.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                togglePersonnel(p.id);
                              }}
                              className={cn(
                                'flex items-center gap-3 px-3 py-2.5 cursor-pointer transition-colors',
                                selectedPersonnel.includes(p.id)
                                  ? 'bg-primary/5'
                                  : 'hover:bg-slate-50 dark:hover:bg-slate-700/30'
                              )}
                            >
                              <div
                                className={cn(
                                  'w-5 h-5 rounded flex items-center justify-center border transition-all',
                                  selectedPersonnel.includes(p.id)
                                    ? 'bg-primary border-primary text-white'
                                    : 'border-slate-300 dark:border-slate-600'
                                )}
                              >
                                {selectedPersonnel.includes(p.id) && (
                                  <Check className="w-3 h-3" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="text-sm font-medium text-slate-700 dark:text-slate-200">
                                  {p.name}
                                </div>
                                <div className="text-xs text-slate-400 truncate">
                                  {p.position} · {p.team}
                                </div>
                              </div>
                              <StatusBadge
                                variant={
                                  p.onBoardStatus === '在岗'
                                    ? 'approved'
                                    : p.onBoardStatus === '出海中'
                                    ? 'in_progress'
                                    : 'info'
                                }
                                size="sm"
                              >
                                {p.onBoardStatus}
                              </StatusBadge>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* 船长/负责人 */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    <span className="text-danger mr-1">*</span>
                    船长/负责人
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <select
                      value={captainId}
                      onChange={(e) => setCaptainId(e.target.value)}
                      className="w-full pl-9 pr-10 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all appearance-none cursor-pointer"
                    >
                      <option value="">请选择船长/负责人</option>
                      {selectedPersonnel.map((id) => {
                        const p = personnel.find((per) => per.id === id);
                        return (
                          <option key={id} value={id}>
                            {p?.name} - {p?.position}
                          </option>
                        );
                      })}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    请先从作业人员中选择，再选择船长/负责人
                  </p>
                </div>
              </div>
            </div>

            {/* 第三块：目标风机 */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-ocean-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center gap-2">
                <Wind className="w-5 h-5 text-ocean-teal" />
                <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                  目标风机
                </h3>
              </div>
              <div className="p-5">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    <span className="text-danger mr-1">*</span>
                    选择风机
                    <span className="text-xs text-slate-400 font-normal ml-2">
                      已选 {selectedTurbines.length} 台
                    </span>
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                    <div
                      className={cn(
                        'min-h-[42px] pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-700/50 border cursor-pointer transition-all',
                        showTurbineDropdown
                          ? 'border-primary ring-2 ring-primary/30'
                          : 'border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500'
                      )}
                      onClick={() => setShowTurbineDropdown(!showTurbineDropdown)}
                    >
                      {selectedTurbines.length === 0 ? (
                        <span className="text-slate-400 text-sm">点击选择目标风机...</span>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {selectedTurbines.map((id) => {
                            const t = turbines.find((tur) => tur.id === id);
                            return (
                              <span
                                key={id}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-ocean-teal/10 text-ocean-teal text-xs font-medium border border-ocean-teal/20"
                              >
                                {t?.code}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    removeTurbine(id);
                                  }}
                                  className="hover:text-danger transition-colors"
                                >
                                  <XIcon className="w-3 h-3" />
                                </button>
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                    {showTurbineDropdown && (
                      <div className="absolute z-20 top-full left-0 right-0 mt-1 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-ocean-lg overflow-hidden">
                        <div className="p-2 border-b border-slate-100 dark:border-slate-700">
                          <input
                            type="text"
                            placeholder="搜索风机编号、机位..."
                            value={turbineSearch}
                            onChange={(e) => setTurbineSearch(e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-xs focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                          />
                        </div>
                        <div className="max-h-60 overflow-y-auto">
                          {filteredTurbines.map((t) => (
                            <div
                              key={t.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleTurbine(t.id);
                              }}
                              className={cn(
                                'flex items-center gap-3 px-3 py-2.5 cursor-pointer transition-colors',
                                selectedTurbines.includes(t.id)
                                  ? 'bg-primary/5'
                                  : 'hover:bg-slate-50 dark:hover:bg-slate-700/30'
                              )}
                            >
                              <div
                                className={cn(
                                  'w-5 h-5 rounded flex items-center justify-center border transition-all',
                                  selectedTurbines.includes(t.id)
                                    ? 'bg-primary border-primary text-white'
                                    : 'border-slate-300 dark:border-slate-600'
                                )}
                              >
                                {selectedTurbines.includes(t.id) && (
                                  <Check className="w-3 h-3" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-bold text-slate-700 dark:text-slate-200">
                                    {t.code}
                                  </span>
                                  <StatusBadge
                                    variant={
                                      t.status === '运行'
                                        ? 'running'
                                        : t.status === '故障'
                                        ? 'fault'
                                        : t.status === '检修'
                                        ? 'maintenance'
                                        : 'info'
                                    }
                                    size="sm"
                                  >
                                    {t.status}
                                  </StatusBadge>
                                </div>
                                <div className="text-xs text-slate-400 truncate">
                                  {t.position} · {t.model}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* 第四块：作业信息 */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-ocean-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center gap-2">
                <Wrench className="w-5 h-5 text-warning" />
                <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                  作业信息
                </h3>
              </div>
              <div className="p-5 space-y-5">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    <span className="text-danger mr-1">*</span>
                    作业目的/内容
                  </label>
                  <textarea
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                    placeholder="请描述本次出海的作业目的和主要工作内容..."
                    rows={3}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all resize-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    携带设备/工具
                  </label>
                  <textarea
                    value={equipment}
                    onChange={(e) => setEquipment(e.target.value)}
                    placeholder="请列出需要携带的主要设备和工具，每行一项..."
                    rows={3}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all resize-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    备注
                  </label>
                  <textarea
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="其他需要说明的事项..."
                    rows={2}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all resize-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 右侧 - 天气窗口 */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-ocean-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-warning" />
                <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">
                  天气窗口
                </h3>
              </div>
              <div className="p-5">
                {weatherForDate ? (
                  <div className="space-y-4">
                    <div className="text-center">
                      <StatusBadge
                        variant={SAFETY_LEVEL_CONFIG[weatherForDate.safetyLevel].badge as any}
                        size="lg"
                        withDot
                      >
                        {weatherForDate.safetyLevel}级
                      </StatusBadge>
                    </div>
                    
                    <div className={cn(
                      'p-4 rounded-xl text-center',
                      SAFETY_LEVEL_CONFIG[weatherForDate.safetyLevel].bg,
                      SAFETY_LEVEL_CONFIG[weatherForDate.safetyLevel].text
                    )}>
                      <p className="text-sm font-medium">{weatherForDate.sailingAdvice}</p>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-700">
                        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                          <Wind className="w-4 h-4 text-secondary" />
                          <span>风速</span>
                        </div>
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                          {weatherForDate.windSpeed} m/s
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-700">
                        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                          <Waves className="w-4 h-4 text-ocean-teal" />
                          <span>浪高</span>
                        </div>
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                          {weatherForDate.waveHeight} m
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-700">
                        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                          <Info className="w-4 h-4 text-ocean-navy" />
                          <span>能见度</span>
                        </div>
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                          {weatherForDate.visibility} km
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-2">
                        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                          <FileText className="w-4 h-4 text-success" />
                          <span>安全等级</span>
                        </div>
                        <StatusBadge
                          variant={SAFETY_LEVEL_CONFIG[weatherForDate.safetyLevel].badge as any}
                          size="sm"
                        >
                          {SAFETY_LEVEL_CONFIG[weatherForDate.safetyLevel].label}
                        </StatusBadge>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-slate-400">
                    <AlertTriangle className="w-10 h-10 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">暂无该日期的天气数据</p>
                  </div>
                )}
              </div>
            </div>

            {/* 提交说明 */}
            <div className="bg-gradient-to-br from-primary/5 to-secondary/5 rounded-2xl border border-primary/10 p-5">
              <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3 flex items-center gap-2">
                <Info className="w-4 h-4 text-primary" />
                提交说明
              </h4>
              <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                  <span>保存后计划状态为「待审批」，需等待审批通过后方可执行</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                  <span>请确认天气条件满足作业要求后再提交</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                  <span>作业人员需持有相应的安全资质证书</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                  <span>登塔作业需额外办理登塔作业许可</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* 底部操作栏 */}
        <div className="sticky bottom-0 -mx-4 md:-mx-6 lg:-mx-8 px-4 md:px-6 lg:px-8 py-4 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-t border-slate-200 dark:border-slate-800">
          <div className="max-w-[1600px] mx-auto flex items-center justify-between">
            <div className="text-sm text-slate-500 dark:text-slate-400">
              <span className="text-danger">*</span> 为必填项
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleCancel}
                className="px-5 py-2.5 rounded-xl text-sm font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-danger hover:text-danger transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleSave}
                className="px-6 py-2.5 rounded-xl text-sm font-medium bg-primary text-white hover:bg-primary/90 transition-colors shadow-ocean-sm flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                保存计划
              </button>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
