export type TurbineStatus = '运行' | '待机' | '故障' | '检修';
export type TurbineModel = '6.25MW' | '8MW' | '10MW';

export interface MaintenanceRecord {
  id: string;
  date: string;
  type: string;
  description: string;
  technician: string;
  duration: number;
  result: string;
}

export interface TurbineParams {
  hubHeight: number;
  rotorDiameter: number;
  ratedWindSpeed: number;
}

export interface Turbine {
  id: string;
  code: string;
  position: string;
  model: TurbineModel;
  capacity: number;
  commissionDate: string;
  status: TurbineStatus;
  totalGeneration: number;
  operationHours: number;
  params: TurbineParams;
  maintenanceRecords: MaintenanceRecord[];
}

const maintenanceTypes = ['定期巡检', '预防性维护', '故障检修', '润滑保养', '电气检测', '叶片检查', '齿轮箱检查'];
const technicians = ['张伟', '李明', '王强', '刘洋', '陈刚', '赵军', '孙磊', '周涛'];
const results = ['正常', '发现问题已处理', '需持续观察', '更换部件', '调整参数'];

function generateMaintenanceRecords(baseDate: string, count: number = 5): MaintenanceRecord[] {
  const records: MaintenanceRecord[] = [];
  const [year, month, day] = baseDate.split('-').map(Number);
  for (let i = 0; i < count; i++) {
    const dateObj = new Date(year, month - 1, day - i * 30 - Math.floor(Math.random() * 15));
    records.push({
      id: `MR-${Date.now()}-${i}`,
      date: dateObj.toISOString().split('T')[0],
      type: maintenanceTypes[Math.floor(Math.random() * maintenanceTypes.length)],
      description: maintenanceTypes[Math.floor(Math.random() * maintenanceTypes.length)] + '作业，检查各项运行参数',
      technician: technicians[Math.floor(Math.random() * technicians.length)],
      duration: 2 + Math.floor(Math.random() * 10),
      result: results[Math.floor(Math.random() * results.length)],
    });
  }
  return records;
}

const baseModels: TurbineModel[] = ['6.25MW', '8MW', '10MW'];
const baseCapacities: Record<TurbineModel, number> = { '6.25MW': 6.25, '8MW': 8, '10MW': 10 };
const positions = [
  'A区-01号机位', 'A区-02号机位', 'A区-03号机位', 'A区-04号机位', 'A区-05号机位',
  'B区-01号机位', 'B区-02号机位', 'B区-03号机位', 'B区-04号机位', 'B区-05号机位',
  'C区-01号机位', 'C区-02号机位', 'C区-03号机位', 'C区-04号机位', 'C区-05号机位',
];
const statuses: TurbineStatus[] = ['运行', '运行', '运行', '运行', '运行', '运行', '运行', '待机', '待机', '故障', '检修'];

export const turbines: Turbine[] = Array.from({ length: 15 }, (_, i) => {
  const model = baseModels[i % 3];
  const capacity = baseCapacities[model];
  const commissionYear = 2020 + (i % 4);
  const commissionMonth = 1 + (i % 12);
  const commissionDate = `${commissionYear}-${String(commissionMonth).padStart(2, '0')}-${String(1 + (i % 28)).padStart(2, '0')}`;
  const status = statuses[Math.floor(Math.random() * statuses.length)];
  const yearsActive = 2026 - commissionYear;
  const totalGeneration = Math.round(capacity * 1800 * yearsActive * (0.8 + Math.random() * 0.4));
  const operationHours = Math.round(yearsActive * 365 * 24 * (0.7 + Math.random() * 0.15));

  const hubHeightMap: Record<TurbineModel, number> = { '6.25MW': 110, '8MW': 120, '10MW': 135 };
  const rotorDiameterMap: Record<TurbineModel, number> = { '6.25MW': 178, '8MW': 190, '10MW': 220 };
  const ratedWindSpeedMap: Record<TurbineModel, number> = { '6.25MW': 12.5, '8MW': 13, '10MW': 13.5 };

  return {
    id: `T-${String(i + 1).padStart(3, '0')}`,
    code: `WTG-${String(i + 1).padStart(3, '0')}`,
    position: positions[i],
    model,
    capacity,
    commissionDate,
    status,
    totalGeneration,
    operationHours,
    params: {
      hubHeight: hubHeightMap[model],
      rotorDiameter: rotorDiameterMap[model],
      ratedWindSpeed: ratedWindSpeedMap[model],
    },
    maintenanceRecords: generateMaintenanceRecords('2026-06-15', 5),
  };
});

export default turbines;
