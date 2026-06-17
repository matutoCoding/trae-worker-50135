import { create } from 'zustand';
import { workOrders, type WorkOrder, type WorkOrderStatus } from '@/data/workorders';
import { sailingPlans, type SailingPlan, type PlanStatus } from '@/data/sailing';
import { inspectionTasks, type InspectionTask, type InspectionStatus } from '@/data/inspection';

interface WorkOrdersState {
  workOrders: WorkOrder[];
  addWorkOrder: (workOrder: Omit<WorkOrder, 'id'>) => void;
  updateWorkOrderStatus: (id: string, status: WorkOrderStatus) => void;
  getWorkOrderById: (id: string) => WorkOrder | undefined;
}

interface SailingPlansState {
  sailingPlans: SailingPlan[];
  addSailingPlan: (plan: Omit<SailingPlan, 'id'>) => void;
  updateSailingPlanStatus: (id: string, status: PlanStatus) => void;
  getSailingPlanById: (id: string) => SailingPlan | undefined;
}

interface InspectionsState {
  inspections: InspectionTask[];
  updateInspectionTask: (id: string, updates: Partial<InspectionTask>) => void;
  getInspectionById: (id: string) => InspectionTask | undefined;
  completeInspection: (id: string) => void;
}

type AppStoreState = WorkOrdersState & SailingPlansState & InspectionsState;

export const useAppStore = create<AppStoreState>((set, get) => ({
  workOrders: workOrders,
  sailingPlans: sailingPlans,
  inspections: inspectionTasks,

  addWorkOrder: (workOrder) =>
    set((state) => ({
      workOrders: [
        {
          ...workOrder,
          id: `WO-${String(state.workOrders.length + 1).padStart(5, '0')}`,
        } as WorkOrder,
        ...state.workOrders,
      ],
    })),

  updateWorkOrderStatus: (id, status) =>
    set((state) => ({
      workOrders: state.workOrders.map((wo) =>
        wo.id === id ? { ...wo, status } : wo
      ),
    })),

  getWorkOrderById: (id) => get().workOrders.find((wo) => wo.id === id),

  addSailingPlan: (plan) =>
    set((state) => ({
      sailingPlans: [
        {
          ...plan,
          id: `SP-${String(state.sailingPlans.length + 1).padStart(5, '0')}`,
        } as SailingPlan,
        ...state.sailingPlans,
      ],
    })),

  updateSailingPlanStatus: (id, status) =>
    set((state) => ({
      sailingPlans: state.sailingPlans.map((sp) =>
        sp.id === id ? { ...sp, status } : sp
      ),
    })),

  getSailingPlanById: (id) => get().sailingPlans.find((sp) => sp.id === id),

  updateInspectionTask: (id, updates) =>
    set((state) => ({
      inspections: state.inspections.map((it) =>
        it.id === id ? { ...it, ...updates } : it
      ),
    })),

  getInspectionById: (id) => get().inspections.find((it) => it.id === id),

  completeInspection: (id) =>
    set((state) => ({
      inspections: state.inspections.map((it) =>
        it.id === id
          ? {
              ...it,
              status: '已完成' as InspectionStatus,
              completedItems: it.totalItems,
              actualEndDate: new Date().toISOString().split('T')[0],
            }
          : it
      ),
    })),
}));

export default useAppStore;
