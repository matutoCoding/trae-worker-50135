import { create } from 'zustand';
import { workOrders as mockWorkOrders, type WorkOrder, type WorkOrderStatus } from '@/data/workorders';
import { sailingPlans as mockSailingPlans, type SailingPlan, type PlanStatus } from '@/data/sailing';
import { inspectionTasks as mockInspectionTasks, type InspectionTask, type InspectionStatus, type CheckStatus, type InspectionItem } from '@/data/inspection';

const STORAGE_KEY = 'offshore-oms-store';

interface PersistedState {
  workOrders: WorkOrder[];
  sailingPlans: SailingPlan[];
  inspections: InspectionTask[];
}

function loadFromStorage(): PersistedState | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error('Failed to load state from localStorage:', e);
  }
  return null;
}

function saveToStorage(state: PersistedState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save state to localStorage:', e);
  }
}

function getDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

function generateNextSequence(existingCodes: string[], prefix: string, dateStr: string): number {
  const pattern = new RegExp(`^${prefix}${dateStr}(\\d{3})$`);
  let maxSeq = 0;
  existingCodes.forEach((code) => {
    const match = code.match(pattern);
    if (match) {
      const seq = parseInt(match[1], 10);
      if (seq > maxSeq) {
        maxSeq = seq;
      }
    }
  });
  return maxSeq + 1;
}

interface WorkOrdersState {
  workOrders: WorkOrder[];
  addWorkOrder: (workOrder: Omit<WorkOrder, 'id' | 'orderCode'>) => WorkOrder;
  updateWorkOrderStatus: (id: string, status: WorkOrderStatus) => void;
  getWorkOrderById: (id: string) => WorkOrder | undefined;
}

interface SailingPlansState {
  sailingPlans: SailingPlan[];
  addSailingPlan: (plan: Omit<SailingPlan, 'id' | 'planCode'>) => SailingPlan;
  updateSailingPlanStatus: (id: string, status: PlanStatus) => void;
  getSailingPlanById: (id: string) => SailingPlan | undefined;
}

interface InspectionsState {
  inspections: InspectionTask[];
  updateInspectionTask: (id: string, updates: Partial<InspectionTask>) => void;
  getInspectionById: (id: string) => InspectionTask | undefined;
  completeInspection: (id: string) => void;
  updateInspectionItemStatus: (taskId: string, itemId: string, status: CheckStatus) => void;
}

type AppStoreState = WorkOrdersState & SailingPlansState & InspectionsState;

const persisted = loadFromStorage();
const initialWorkOrders = persisted?.workOrders || mockWorkOrders;
const initialSailingPlans = persisted?.sailingPlans || mockSailingPlans;
const initialInspections = persisted?.inspections || mockInspectionTasks;

export const useAppStore = create<AppStoreState>((set, get) => ({
  workOrders: initialWorkOrders,
  sailingPlans: initialSailingPlans,
  inspections: initialInspections,

  addWorkOrder: (workOrder) => {
    const state = get();
    const dateStr = getDateString();
    const existingCodes = state.workOrders.map((wo) => wo.orderCode);
    const nextSeq = generateNextSequence(existingCodes, 'WO', dateStr);
    const orderCode = `WO${dateStr}${String(nextSeq).padStart(3, '0')}`;

    const newWorkOrder = {
      ...workOrder,
      id: orderCode,
      orderCode,
    } as WorkOrder;

    set((state) => {
      const newState = {
        workOrders: [newWorkOrder, ...state.workOrders],
      };
      saveToStorage({
        workOrders: newState.workOrders,
        sailingPlans: state.sailingPlans,
        inspections: state.inspections,
      });
      return newState;
    });

    return newWorkOrder;
  },

  updateWorkOrderStatus: (id, status) =>
    set((state) => {
      const newWorkOrders = state.workOrders.map((wo) =>
        wo.id === id ? { ...wo, status } : wo
      );
      saveToStorage({
        workOrders: newWorkOrders,
        sailingPlans: state.sailingPlans,
        inspections: state.inspections,
      });
      return { workOrders: newWorkOrders };
    }),

  getWorkOrderById: (id) => get().workOrders.find((wo) => wo.id === id),

  addSailingPlan: (plan) => {
    const state = get();
    const dateStr = getDateString();
    const existingCodes = state.sailingPlans.map((sp) => sp.planCode);
    const nextSeq = generateNextSequence(existingCodes, 'SP', dateStr);
    const planCode = `SP${dateStr}${String(nextSeq).padStart(3, '0')}`;

    const newPlan = {
      ...plan,
      id: planCode,
      planCode,
    } as SailingPlan;

    set((state) => {
      const newState = {
        sailingPlans: [newPlan, ...state.sailingPlans],
      };
      saveToStorage({
        workOrders: state.workOrders,
        sailingPlans: newState.sailingPlans,
        inspections: state.inspections,
      });
      return newState;
    });

    return newPlan;
  },

  updateSailingPlanStatus: (id, status) =>
    set((state) => {
      const newSailingPlans = state.sailingPlans.map((sp) =>
        sp.id === id ? { ...sp, status } : sp
      );
      saveToStorage({
        workOrders: state.workOrders,
        sailingPlans: newSailingPlans,
        inspections: state.inspections,
      });
      return { sailingPlans: newSailingPlans };
    }),

  getSailingPlanById: (id) => get().sailingPlans.find((sp) => sp.id === id),

  updateInspectionTask: (id, updates) =>
    set((state) => {
      const newInspections = state.inspections.map((it) =>
        it.id === id ? { ...it, ...updates } : it
      );
      saveToStorage({
        workOrders: state.workOrders,
        sailingPlans: state.sailingPlans,
        inspections: newInspections,
      });
      return { inspections: newInspections };
    }),

  getInspectionById: (id) => get().inspections.find((it) => it.id === id),

  completeInspection: (id) =>
    set((state) => {
      const newInspections = state.inspections.map((it) => {
        if (it.id !== id) return it;

        const allItems = flattenInspectionItems(it.subsystems);
        const completedItems = allItems.filter((item) => item.checkStatus !== '未检查').length;
        const abnormalItems = allItems.filter((item) => item.checkStatus === '异常').length;

        return {
          ...it,
          status: '已完成' as InspectionStatus,
          completedItems,
          abnormalItems,
          actualEndDate: new Date().toISOString().split('T')[0],
        };
      });
      saveToStorage({
        workOrders: state.workOrders,
        sailingPlans: state.sailingPlans,
        inspections: newInspections,
      });
      return { inspections: newInspections };
    }),

  updateInspectionItemStatus: (taskId, itemId, status) =>
    set((state) => {
      const newInspections = state.inspections.map((task) => {
        if (task.id !== taskId) return task;

        const updatedSubsystems = updateItemInSubsystems(task.subsystems, itemId, status);
        const allItems = flattenInspectionItems(updatedSubsystems);
        const completedItems = allItems.filter((item) => item.checkStatus !== '未检查').length;
        const abnormalItems = allItems.filter((item) => item.checkStatus === '异常').length;

        return {
          ...task,
          subsystems: updatedSubsystems,
          completedItems,
          abnormalItems,
        };
      });
      saveToStorage({
        workOrders: state.workOrders,
        sailingPlans: state.sailingPlans,
        inspections: newInspections,
      });
      return { inspections: newInspections };
    }),
}));

function flattenInspectionItems(subsystems: any): InspectionItem[] {
  const items: InspectionItem[] = [];
  const collect = (arr: InspectionItem[]) => items.push(...arr);
  
  if (subsystems.blade) {
    collect(subsystems.blade.appearance || []);
    collect(subsystems.blade.crack || []);
    collect(subsystems.blade.lightningProtection || []);
  }
  if (subsystems.nacelle) {
    collect(subsystems.nacelle.gearbox || []);
    collect(subsystems.nacelle.generator || []);
    collect(subsystems.nacelle.hydraulicStation || []);
    collect(subsystems.nacelle.yawSystem || []);
  }
  if (subsystems.tower) {
    collect(subsystems.tower.weld || []);
    collect(subsystems.tower.corrosion || []);
    collect(subsystems.tower.ladder || []);
  }
  if (subsystems.electrical) {
    collect(subsystems.electrical.converter || []);
    collect(subsystems.electrical.transformer || []);
    collect(subsystems.electrical.switchgear || []);
  }
  return items;
}

function updateItemInSubsystems(subsystems: any, itemId: string, status: CheckStatus): any {
  const updateInArray = (arr: InspectionItem[]): InspectionItem[] =>
    arr.map((item) =>
      item.id === itemId
        ? { ...item, checkStatus: status, isAbnormal: status === '异常' }
        : item
    );

  return {
    ...subsystems,
    blade: subsystems.blade
      ? {
          ...subsystems.blade,
          appearance: updateInArray(subsystems.blade.appearance || []),
          crack: updateInArray(subsystems.blade.crack || []),
          lightningProtection: updateInArray(subsystems.blade.lightningProtection || []),
        }
      : subsystems.blade,
    nacelle: subsystems.nacelle
      ? {
          ...subsystems.nacelle,
          gearbox: updateInArray(subsystems.nacelle.gearbox || []),
          generator: updateInArray(subsystems.nacelle.generator || []),
          hydraulicStation: updateInArray(subsystems.nacelle.hydraulicStation || []),
          yawSystem: updateInArray(subsystems.nacelle.yawSystem || []),
        }
      : subsystems.nacelle,
    tower: subsystems.tower
      ? {
          ...subsystems.tower,
          weld: updateInArray(subsystems.tower.weld || []),
          corrosion: updateInArray(subsystems.tower.corrosion || []),
          ladder: updateInArray(subsystems.tower.ladder || []),
        }
      : subsystems.tower,
    electrical: subsystems.electrical
      ? {
          ...subsystems.electrical,
          converter: updateInArray(subsystems.electrical.converter || []),
          transformer: updateInArray(subsystems.electrical.transformer || []),
          switchgear: updateInArray(subsystems.electrical.switchgear || []),
        }
      : subsystems.electrical,
  };
}

export default useAppStore;
