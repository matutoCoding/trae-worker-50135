export type InspectionStatus = '待执行' | '执行中' | '已完成';
export type CheckStatus = '正常' | '异常' | '未检查';
export type InspectionType = '日常巡检' | '周度巡检' | '月度巡检' | '季度巡检' | '年度巡检' | '专项巡检';

export interface InspectionItem {
  id: string;
  name: string;
  description: string;
  checkStatus: CheckStatus;
  isAbnormal: boolean;
  remark?: string;
  photoRef?: string;
}

export interface BladeInspection {
  appearance: InspectionItem[];
  crack: InspectionItem[];
  lightningProtection: InspectionItem[];
}

export interface NacelleInspection {
  gearbox: InspectionItem[];
  generator: InspectionItem[];
  hydraulicStation: InspectionItem[];
  yawSystem: InspectionItem[];
}

export interface TowerInspection {
  weld: InspectionItem[];
  corrosion: InspectionItem[];
  ladder: InspectionItem[];
}

export interface ElectricalInspection {
  converter: InspectionItem[];
  transformer: InspectionItem[];
  switchgear: InspectionItem[];
}

export interface SubsystemInspection {
  blade: BladeInspection;
  nacelle: NacelleInspection;
  tower: TowerInspection;
  electrical: ElectricalInspection;
}

export interface InspectionTask {
  id: string;
  taskCode: string;
  turbineCode: string;
  turbineName: string;
  type: InspectionType;
  status: InspectionStatus;
  planDate: string;
  actualStartDate?: string;
  actualEndDate?: string;
  inspector: string;
  inspectorTeam: string;
  totalItems: number;
  completedItems: number;
  abnormalItems: number;
  subsystems: SubsystemInspection;
  overallRemark?: string;
  attachments?: string[];
  createTime: string;
}

function createItem(id: string, name: string, description: string, abnormalChance: number = 0.08): InspectionItem {
  const r = Math.random();
  const isAbnormal = r < abnormalChance;
  return {
    id,
    name,
    description,
    checkStatus: isAbnormal ? '异常' : '正常',
    isAbnormal,
    remark: isAbnormal ? '发现异常，需进一步处理' : undefined,
  };
}

function generateBladeInspection(): BladeInspection {
  return {
    appearance: [
      createItem('B-AP-01', '叶片1外观检查', '检查叶片1表面涂层、前缘腐蚀、后缘开裂情况', 0.12),
      createItem('B-AP-02', '叶片2外观检查', '检查叶片2表面涂层、前缘腐蚀、后缘开裂情况', 0.10),
      createItem('B-AP-03', '叶片3外观检查', '检查叶片3表面涂层、前缘腐蚀、后缘开裂情况', 0.11),
    ],
    crack: [
      createItem('B-CK-01', '叶片1裂纹检测', '使用超声波探伤仪检测叶片1主梁裂纹', 0.06),
      createItem('B-CK-02', '叶片2裂纹检测', '使用超声波探伤仪检测叶片2主梁裂纹', 0.05),
      createItem('B-CK-03', '叶片3裂纹检测', '使用超声波探伤仪检测叶片3主梁裂纹', 0.07),
    ],
    lightningProtection: [
      createItem('B-LP-01', '接闪器检查', '检查三支叶片接闪器外观及连接情况', 0.04),
      createItem('B-LP-02', '引下线测试', '测量叶片引下线导通电阻值(<1Ω)', 0.05),
      createItem('B-LP-03', '防雷系统接地测试', '测试机舱防雷接地系统完整性', 0.03),
    ],
  };
}

function generateNacelleInspection(): NacelleInspection {
  return {
    gearbox: [
      createItem('N-GB-01', '齿轮箱油温检查', '检查运行及停机时齿轮箱油温是否正常(60-75℃)', 0.15),
      createItem('N-GB-02', '齿轮箱油位检查', '检查油位计液位，确认无异常泄漏', 0.08),
      createItem('N-GB-03', '齿轮箱油质分析', '取样检测油中水分、酸值、清洁度', 0.10),
      createItem('N-GB-04', '齿轮箱异响检查', '听诊齿轮啮合及轴承运转声音', 0.07),
    ],
    generator: [
      createItem('N-GN-01', '发电机温度监测', '检查定子绕组、轴承温度(绕组<140℃,轴承<95℃)', 0.10),
      createItem('N-GN-02', '发电机绝缘测试', '测量定子绕组绝缘电阻(>1MΩ/kV)', 0.06),
      createItem('N-GN-03', '发电机冷却系统', '检查冷却风扇、散热片运行状态', 0.08),
    ],
    hydraulicStation: [
      createItem('N-HY-01', '液压油位检查', '检查液压油箱油位，低于下限补充', 0.09),
      createItem('N-HY-02', '液压系统压力', '检查蓄能器压力及系统保压情况', 0.12),
      createItem('N-HY-03', '液压阀组检查', '检查各电磁阀、溢流阀工作状态', 0.05),
    ],
    yawSystem: [
      createItem('N-YW-01', '偏航齿轮检查', '检查偏航大齿圈齿面磨损、润滑情况', 0.10),
      createItem('N-YW-02', '偏航电机测试', '测试偏航电机运转及刹车功能', 0.07),
      createItem('N-YW-03', '偏航计数器校准', '检查偏航圈数计及扭缆保护装置', 0.04),
    ],
  };
}

function generateTowerInspection(): TowerInspection {
  return {
    weld: [
      createItem('T-WD-01', '法兰焊缝检查', '检查塔筒各段法兰连接焊缝外观', 0.05),
      createItem('T-WD-02', '纵向焊缝探伤', '对关键焊缝进行超声波抽检', 0.04),
      createItem('T-WD-03', '焊缝防腐涂层', '检查焊缝区域防腐涂层完整性', 0.08),
    ],
    corrosion: [
      createItem('T-CR-01', '塔筒外壁防腐', '检查塔筒外壁涂层锈蚀情况', 0.12),
      createItem('T-CR-02', '塔筒内壁防腐', '检查内壁防腐层及凝水情况', 0.07),
      createItem('T-CR-03', '基础环防腐', '检查基础环及过渡段防腐状态', 0.10),
    ],
    ladder: [
      createItem('T-LD-01', '爬梯固定检查', '检查爬梯连接螺栓紧固情况', 0.04),
      createItem('T-LD-02', '安全锁导轨检查', '检查防坠器导轨完整性', 0.03),
      createItem('T-LD-03', '休息平台检查', '检查各层休息平台护栏完整性', 0.06),
    ],
  };
}

function generateElectricalInspection(): ElectricalInspection {
  return {
    converter: [
      createItem('E-CV-01', '变流器温度', '检查IGBT、电感、电容等温度', 0.10),
      createItem('E-CV-02', '变流器滤波电容', '测量电容容值，检查外观鼓包', 0.08),
      createItem('E-CV-03', '变流器参数校准', '校验电压电流采样精度', 0.05),
    ],
    transformer: [
      createItem('E-TR-01', '变压器油温油位', '检查箱变温度、油位指示', 0.09),
      createItem('E-TR-02', '变压器绝缘测试', '高低压绕组绝缘电阻测试', 0.06),
      createItem('E-TR-03', '变压器接地检查', '检查接地装置及连接可靠性', 0.04),
    ],
    switchgear: [
      createItem('E-SW-01', '开关柜温度监测', '检查母排、电缆接头运行温度', 0.11),
      createItem('E-SW-02', '断路器操作测试', '测试断路器分合闸功能', 0.05),
      createItem('E-SW-03', '保护装置校验', '校验继电保护整定值', 0.03),
    ],
  };
}

function generateSubsystems(): SubsystemInspection {
  return {
    blade: generateBladeInspection(),
    nacelle: generateNacelleInspection(),
    tower: generateTowerInspection(),
    electrical: generateElectricalInspection(),
  };
}

function countItems(subsystems: SubsystemInspection): { total: number; abnormal: number } {
  const all = [
    ...subsystems.blade.appearance, ...subsystems.blade.crack, ...subsystems.blade.lightningProtection,
    ...subsystems.nacelle.gearbox, ...subsystems.nacelle.generator, ...subsystems.nacelle.hydraulicStation, ...subsystems.nacelle.yawSystem,
    ...subsystems.tower.weld, ...subsystems.tower.corrosion, ...subsystems.tower.ladder,
    ...subsystems.electrical.converter, ...subsystems.electrical.transformer, ...subsystems.electrical.switchgear,
  ];
  return {
    total: all.length,
    abnormal: all.filter(i => i.isAbnormal).length,
  };
}

const inspectors = ['张伟', '李明', '王强', '刘洋', '陈刚', '赵军', '孙磊', '周涛', '吴峰', '郑雷'];
const teams = ['运维一队', '运维二队', '运维三队'];
const types: InspectionType[] = ['日常巡检', '周度巡检', '月度巡检', '季度巡检', '专项巡检'];
const statuses: InspectionStatus[] = ['已完成', '已完成', '已完成', '已完成', '执行中', '待执行'];

export const inspectionTasks: InspectionTask[] = Array.from({ length: 20 }, (_, i) => {
  const dateObj = new Date(2026, 5, 17 - Math.floor(i / 3));
  const planDate = dateObj.toISOString().split('T')[0];
  const status = statuses[i % statuses.length];
  const subsystems = generateSubsystems();
  const { total, abnormal } = countItems(subsystems);
  const isCompleted = status === '已完成';
  const isInProgress = status === '执行中';
  const turbineIdx = i % 15;

  return {
    id: `IT-${String(i + 1).padStart(5, '0')}`,
    taskCode: `INSP-2026-${String(6001 + i).padStart(4, '0')}`,
    turbineCode: `WTG-${String(turbineIdx + 1).padStart(3, '0')}`,
    turbineName: `${['A区', 'B区', 'C区'][Math.floor(turbineIdx / 5)]}-${String((turbineIdx % 5) + 1).padStart(2, '0')}号风机`,
    type: types[i % types.length],
    status,
    planDate,
    actualStartDate: (isCompleted || isInProgress) ? planDate : undefined,
    actualEndDate: isCompleted ? planDate : undefined,
    inspector: inspectors[i % inspectors.length],
    inspectorTeam: teams[i % teams.length],
    totalItems: total,
    completedItems: isCompleted ? total : isInProgress ? Math.floor(total * (0.4 + Math.random() * 0.4)) : 0,
    abnormalItems: abnormal,
    subsystems,
    overallRemark: abnormal > 0 ? `发现${abnormal}项异常，已记录并转工单处理` : '全部检查项正常',
    createTime: `${planDate} 08:${String(10 + i).padStart(2, '0')}:00`,
  };
});

export default inspectionTasks;
