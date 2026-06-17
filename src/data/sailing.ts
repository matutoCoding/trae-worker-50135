export type SafetyLevel = '优' | '良' | '一般' | '较差' | '危险';
export type VesselStatus = '在港' | '航行中' | '作业中' | '检修中';
export type PlanStatus = '待审批' | '已批准' | '执行中' | '已完成' | '已取消';
export type ApprovalStatus = '待提交' | '审批中' | '已批准' | '已驳回';

export interface WeatherDay {
  date: string;
  windSpeed: number;
  windDirection: string;
  waveHeight: number;
  rainfall: number;
  visibility: number;
  temperature: number;
  humidity: number;
  safetyLevel: SafetyLevel;
  sailingAdvice: string;
}

export interface MaintenanceVessel {
  id: string;
  name: string;
  imoNumber: string;
  type: string;
  length: number;
  width: number;
  draft: number;
  speed: number;
  capacity: number;
  homePort: string;
  status: VesselStatus;
  currentPosition?: string;
  captain: string;
  crewCount: number;
  lastMaintenanceDate: string;
  nextMaintenanceDate: string;
}

export interface SailingPlan {
  id: string;
  planCode: string;
  planDate: string;
  departureTime: string;
  returnTime: string;
  vesselId: string;
  vesselName: string;
  destinationTurbines: string[];
  purpose: string;
  personnel: string[];
  equipment: string[];
  status: PlanStatus;
  actualDepartureTime?: string;
  actualReturnTime?: string;
  creator: string;
  createTime: string;
  approver?: string;
  approvalTime?: string;
  remarks?: string;
}

export interface ElectronicSeal {
  signatory: string;
  position: string;
  sealId: string;
  signTime: string;
  signatureHash: string;
}

export interface TowerWorkPermit {
  id: string;
  permitCode: string;
  turbineCode: string;
  applicant: string;
  applicantTeam: string;
  workType: string;
  workContent: string;
  plannedDate: string;
  plannedDuration: number;
  personnelList: string[];
  safetyMeasures: string[];
  emergencyPlan: string;
  approvalFlow: {
    step: number;
    role: string;
    approver?: string;
    status: ApprovalStatus;
    comment?: string;
    approveTime?: string;
  }[];
  electronicSeals: ElectronicSeal[];
  overallStatus: ApprovalStatus;
  createTime: string;
}

const windDirections = ['东北风', '东风', '东南风', '南风', '西南风', '西风', '西北风', '北风'];

function calcSafetyLevel(windSpeed: number, waveHeight: number, visibility: number): SafetyLevel {
  if (windSpeed > 20 || waveHeight > 3.5 || visibility < 0.5) return '危险';
  if (windSpeed > 15 || waveHeight > 2.5 || visibility < 1) return '较差';
  if (windSpeed > 10 || waveHeight > 1.8 || visibility < 3) return '一般';
  if (windSpeed > 6 || waveHeight > 1.2) return '良';
  return '优';
}

function calcAdvice(level: SafetyLevel): string {
  switch (level) {
    case '优': return '海况良好，适合出海作业';
    case '良': return '海况较好，可以正常出海';
    case '一般': return '海况一般，小型船舶谨慎出海';
    case '较差': return '海况较差，建议暂停出海作业';
    case '危险': return '海况危险，严禁任何出海作业';
  }
}

export const weatherData: WeatherDay[] = Array.from({ length: 7 }, (_, i) => {
  const dateObj = new Date(2026, 5, 17 - i);
  const date = dateObj.toISOString().split('T')[0];
  const windSpeed = +(3 + Math.random() * 18).toFixed(1);
  const waveHeight = +(0.5 + Math.random() * 3.5).toFixed(1);
  const rainfall = +(Math.random() * 30).toFixed(1);
  const visibility = +(0.5 + Math.random() * 9.5).toFixed(1);
  const temperature = +(15 + Math.random() * 15).toFixed(1);
  const humidity = Math.round(60 + Math.random() * 35);
  const safetyLevel = calcSafetyLevel(windSpeed, waveHeight, visibility);

  return {
    date,
    windSpeed,
    windDirection: windDirections[Math.floor(Math.random() * windDirections.length)],
    waveHeight,
    rainfall,
    visibility,
    temperature,
    humidity,
    safetyLevel,
    sailingAdvice: calcAdvice(safetyLevel),
  };
}).reverse();

export const maintenanceVessels: MaintenanceVessel[] = [
  {
    id: 'V-001',
    name: '海运维1号',
    imoNumber: 'IMO9876543',
    type: '专业运维船',
    length: 45,
    width: 12,
    draft: 2.8,
    speed: 28,
    capacity: 24,
    homePort: '连云港港口',
    status: '作业中',
    currentPosition: 'A区-02号机位附近',
    captain: '李海洋',
    crewCount: 6,
    lastMaintenanceDate: '2026-05-10',
    nextMaintenanceDate: '2026-08-10',
  },
  {
    id: 'V-002',
    name: '海运维2号',
    imoNumber: 'IMO9876544',
    type: '专业运维船',
    length: 42,
    width: 11,
    draft: 2.6,
    speed: 26,
    capacity: 20,
    homePort: '连云港港口',
    status: '航行中',
    currentPosition: '返回港口途中',
    captain: '王航海',
    crewCount: 5,
    lastMaintenanceDate: '2026-04-22',
    nextMaintenanceDate: '2026-07-22',
  },
  {
    id: 'V-003',
    name: '海运维3号',
    imoNumber: 'IMO9876545',
    type: '交通辅助船',
    length: 35,
    width: 10,
    draft: 2.2,
    speed: 22,
    capacity: 16,
    homePort: '连云港港口',
    status: '在港',
    captain: '张远航',
    crewCount: 4,
    lastMaintenanceDate: '2026-06-01',
    nextMaintenanceDate: '2026-09-01',
  },
];

const purposes = ['定期巡检', '故障维修', '备件更换', '叶片检查', '年度检修', '电气试验', '升级改造'];
const equipmentList = ['工具箱', '液压扳手', '检测仪', '高空作业装备', '润滑设备', '电气测试仪', '内窥镜', '探伤仪'];
const personnelNames = ['张伟', '李明', '王强', '刘洋', '陈刚', '赵军', '孙磊', '周涛', '吴峰', '郑雷'];

function randomItems<T>(arr: T[], min: number, max: number): T[] {
  const count = min + Math.floor(Math.random() * (max - min + 1));
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

const planStatuses: PlanStatus[] = ['待审批', '已批准', '执行中', '已完成', '已完成', '已完成', '已取消'];

export const sailingPlans: SailingPlan[] = Array.from({ length: 5 }, (_, i) => {
  const dateObj = new Date(2026, 5, 17 + i - 2);
  const date = dateObj.toISOString().split('T')[0];
  const vessel = maintenanceVessels[i % 3];
  const status = planStatuses[i % planStatuses.length];
  const isPast = new Date(date) < new Date(2026, 5, 17);

  return {
    id: `SP-${String(i + 1).padStart(5, '0')}`,
    planCode: `PLAN-2026-${String(i + 101).padStart(3, '0')}`,
    planDate: date,
    departureTime: `${String(7 + (i % 3)).padStart(2, '0')}:30`,
    returnTime: `${String(16 + (i % 2)).padStart(2, '0')}:00`,
    vesselId: vessel.id,
    vesselName: vessel.name,
    destinationTurbines: Array.from({ length: 2 + (i % 3) }, (_, j) => `WTG-${String((i * 3 + j) % 15 + 1).padStart(3, '0')}`),
    purpose: purposes[i % purposes.length],
    personnel: randomItems(personnelNames, 3, 6),
    equipment: randomItems(equipmentList, 2, 5),
    status: isPast && status === '执行中' ? '已完成' : status,
    actualDepartureTime: (isPast || status === '执行中') ? `${String(7 + (i % 3)).padStart(2, '0')}:${String(20 + Math.floor(Math.random() * 30)).padStart(2, '0')}` : undefined,
    actualReturnTime: isPast ? `${String(16 + (i % 2)).padStart(2, '0')}:${String(10 + Math.floor(Math.random() * 30)).padStart(2, '0')}` : undefined,
    creator: personnelNames[i % personnelNames.length],
    createTime: `2026-06-${String(10 + i).padStart(2, '0')} 10:${String(10 + i * 5).padStart(2, '0')}:00`,
    approver: status !== '待审批' ? '李主任' : undefined,
    approvalTime: status !== '待审批' ? `2026-06-${String(11 + i).padStart(2, '0')} 09:30:00` : undefined,
    remarks: status === '已取消' ? '因天气原因取消出海' : undefined,
  };
});

const workTypes = ['叶片维修', '齿轮箱检修', '电气故障处理', '定期登塔检查', '液压系统维护', '偏航系统检修'];
const safetyMeasureList = [
  '佩戴安全帽和安全带',
  '风速小于15m/s方可作业',
  '两人以上同时作业',
  '配备救生衣和救生艇',
  '作业前办理工作票',
  '设置安全警示区域',
  '确认消防设备完好',
  '携带通讯设备保持联系',
  '检查攀登装备安全可靠',
  '进行安全技术交底',
];

export const towerWorkPermits: TowerWorkPermit[] = [
  {
    id: 'WP-001',
    permitCode: 'TWP-2026-0601',
    turbineCode: 'WTG-003',
    applicant: '张伟',
    applicantTeam: '运维一队',
    workType: '叶片维修',
    workContent: 'B区-03号风机3#叶片前缘裂纹修复，进行打磨、补涂处理',
    plannedDate: '2026-06-18',
    plannedDuration: 8,
    personnelList: ['张伟', '李明', '王强', '刘洋'],
    safetyMeasures: randomItems(safetyMeasureList, 5, 8),
    emergencyPlan: '发生紧急情况立即停止作业，撤离至安全区域，联系海运维1号接应，应急电话：138****8888',
    approvalFlow: [
      { step: 1, role: '工作负责人', approver: '张伟', status: '已批准', comment: '资料齐全，安全措施到位', approveTime: '2026-06-16 09:15:00' },
      { step: 2, role: '现场监理', approver: '王监理', status: '已批准', comment: '同意作业，需全程旁站监督', approveTime: '2026-06-16 11:30:00' },
      { step: 3, role: '安全经理', status: '审批中', comment: '审核中' },
      { step: 4, role: '项目经理', status: '待提交' },
    ],
    electronicSeals: [
      { signatory: '张伟', position: '工作负责人', sealId: 'SEAL-001-ZW', signTime: '2026-06-16 09:15:00', signatureHash: '0xa1b2c3d4e5f6...' },
      { signatory: '王监理', position: '现场监理', sealId: 'SEAL-010-JL', signTime: '2026-06-16 11:30:00', signatureHash: '0xf6e5d4c3b2a1...' },
    ],
    overallStatus: '审批中',
    createTime: '2026-06-16 08:30:00',
  },
  {
    id: 'WP-002',
    permitCode: 'TWP-2026-0602',
    turbineCode: 'WTG-007',
    applicant: '陈刚',
    applicantTeam: '运维二队',
    workType: '齿轮箱检修',
    workContent: '齿轮箱油温异常偏高，检查冷却系统、油质分析、滤芯更换',
    plannedDate: '2026-06-19',
    plannedDuration: 12,
    personnelList: ['陈刚', '赵军', '孙磊'],
    safetyMeasures: randomItems(safetyMeasureList, 5, 8),
    emergencyPlan: '紧急情况通过应急通道撤离至塔筒底部，呼叫运维船接应，紧急联络人：吴经理 139****6666',
    approvalFlow: [
      { step: 1, role: '工作负责人', approver: '陈刚', status: '已批准', comment: '准备工作就绪', approveTime: '2026-06-17 10:00:00' },
      { step: 2, role: '现场监理', status: '待提交' },
      { step: 3, role: '安全经理', status: '待提交' },
      { step: 4, role: '项目经理', status: '待提交' },
    ],
    electronicSeals: [
      { signatory: '陈刚', position: '工作负责人', sealId: 'SEAL-002-CG', signTime: '2026-06-17 10:00:00', signatureHash: '0xc3d4e5f6a1b2...' },
    ],
    overallStatus: '审批中',
    createTime: '2026-06-17 09:00:00',
  },
  {
    id: 'WP-003',
    permitCode: 'TWP-2026-0598',
    turbineCode: 'WTG-001',
    applicant: '周涛',
    applicantTeam: '运维一队',
    workType: '定期登塔检查',
    workContent: '月度例行登塔检查，含叶片外观、机舱设备、塔筒焊缝等',
    plannedDate: '2026-06-15',
    plannedDuration: 6,
    personnelList: ['周涛', '吴峰', '郑雷'],
    safetyMeasures: randomItems(safetyMeasureList, 5, 8),
    emergencyPlan: '按应急预案执行，联络人：赵队长 137****5555',
    approvalFlow: [
      { step: 1, role: '工作负责人', approver: '周涛', status: '已批准', approveTime: '2026-06-14 09:00:00' },
      { step: 2, role: '现场监理', approver: '王监理', status: '已批准', approveTime: '2026-06-14 10:30:00' },
      { step: 3, role: '安全经理', approver: '李安全', status: '已批准', approveTime: '2026-06-14 14:00:00' },
      { step: 4, role: '项目经理', approver: '刘总', status: '已批准', approveTime: '2026-06-14 16:30:00' },
    ],
    electronicSeals: [
      { signatory: '周涛', position: '工作负责人', sealId: 'SEAL-003-ZT', signTime: '2026-06-14 09:00:00', signatureHash: '0xd4e5f6a1b2c3...' },
      { signatory: '王监理', position: '现场监理', sealId: 'SEAL-010-JL', signTime: '2026-06-14 10:30:00', signatureHash: '0xe5f6a1b2c3d4...' },
      { signatory: '李安全', position: '安全经理', sealId: 'SEAL-020-AQ', signTime: '2026-06-14 14:00:00', signatureHash: '0xf6a1b2c3d4e5...' },
      { signatory: '刘总', position: '项目经理', sealId: 'SEAL-099-XM', signTime: '2026-06-14 16:30:00', signatureHash: '0xa1b2c3d4e5f6...' },
    ],
    overallStatus: '已批准',
    createTime: '2026-06-14 08:00:00',
  },
];

export default { weatherData, maintenanceVessels, sailingPlans, towerWorkPermits };
