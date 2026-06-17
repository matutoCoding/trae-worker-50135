export type Priority = '低' | '中' | '高' | '紧急';
export type WorkOrderStatus = '待受理' | '已分派' | '处理中' | '待验收' | '已关闭';
export type FaultCategory = '机械' | '电气' | '液压' | '控制' | '其他';

export interface SparePartUsed {
  partNumber: string;
  partName: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  totalPrice: number;
}

export interface WorkLog {
  id: string;
  time: string;
  operator: string;
  action: string;
  description: string;
}

export interface WorkOrder {
  id: string;
  orderCode: string;
  turbineCode: string;
  turbineName: string;
  priority: Priority;
  status: WorkOrderStatus;
  category: FaultCategory;
  faultCode: string;
  faultTitle: string;
  faultDescription: string;
  occurrenceTime: string;
  reportTime: string;
  reporter: string;
  assignee?: string;
  assigneeTeam?: string;
  assignTime?: string;
  repairPlan?: string;
  startProcessTime?: string;
  finishProcessTime?: string;
  actualWorkHours?: number;
  sparePartsUsed?: SparePartUsed[];
  acceptanceComment?: string;
  acceptanceTime?: string;
  acceptor?: string;
  closeTime?: string;
  workLogs: WorkLog[];
  attachments?: string[];
  sourceInspectionId?: string;
  sourceInspectionItems?: string[];
  sourceInspectionRemark?: string;
}

const priorityWeights: Priority[] = ['低', '中', '中', '中', '高', '高', '紧急'];
const statusWeights: WorkOrderStatus[] = ['已关闭', '已关闭', '已关闭', '已关闭', '待验收', '处理中', '已分派', '待受理'];
const categories: FaultCategory[] = ['机械', '机械', '电气', '电气', '电气', '液压', '控制', '其他'];

const faultTemplates: { category: FaultCategory; code: string; title: string; desc: string; repair: string }[] = [
  { category: '机械', code: 'M-001', title: '齿轮箱油温异常偏高', desc: 'SCADA系统报警，齿轮箱油温达到85℃，持续偏高，超过正常范围60-75℃', repair: '检查冷却系统管路及散热片，更换滤芯，更换齿轮箱润滑油，清理冷却器' },
  { category: '机械', code: 'M-002', title: '偏航刹车异响', desc: '偏航动作时刹车片有金属摩擦异响，怀疑磨损严重', repair: '拆卸偏航刹车片，检查磨损量，厚度小于5mm则更换，涂抹高温润滑脂' },
  { category: '机械', code: 'M-003', title: '主轴振动值超限', desc: '主轴X/Y方向振动值超过6mm/s，接近报警阈值', repair: '检查主轴轴承润滑情况，对中检测，必要时更换轴承润滑脂' },
  { category: '电气', code: 'E-001', title: '变流器IGBT过温', desc: '1号变流器IGBT模块温度告警，达到88℃，风扇转速异常', repair: '检查散热风扇运行状态，清理散热器积尘，更换故障风扇，检查IGBT驱动板' },
  { category: '电气', code: 'E-002', title: '发电机绝缘电阻偏低', desc: '预防性试验检测发电机定子绕组绝缘电阻0.5MΩ，低于规范要求', repair: '使用干燥热风对发电机绕组进行烘干处理，处理后复测绝缘电阻' },
  { category: '电气', code: 'E-003', title: '箱变低压侧开关跳闸', desc: '低压侧断路器跳闸，故障录波显示过流，怀疑电缆或变压器故障', repair: '检查低压电缆绝缘，测试变压器油色谱，排除短路故障后复位' },
  { category: '电气', code: 'E-004', title: '变桨电机驱动器故障', desc: '3号变桨电机驱动器报过流故障，变桨角度异常', repair: '检查变桨电机及编码器，更换变桨驱动器，做变桨系统校准' },
  { category: '液压', code: 'H-001', title: '液压系统压力不足', desc: '液压站系统压力维持不住，蓄能器压力下降过快', repair: '检查液压系统各接头密封，更换漏油O型圈，补充液压油，检查蓄能器皮囊' },
  { category: '液压', code: 'H-002', title: '偏航液压锁无法打开', desc: '偏航液压锁无法正常打开，电磁阀动作声音异常', repair: '清洗液压锁电磁阀阀芯，更换液压油，检查控制回路信号' },
  { category: '控制', code: 'C-001', title: 'SCADA通讯中断', desc: '风机与SCADA系统通讯频繁中断，数据无法上传', repair: '检查光纤通讯链路，更换工业交换机，测试通讯模块信号' },
  { category: '控制', code: 'C-002', title: '风速风向仪数据异常', desc: '风速风向读数跳变，与周边风机数据偏差较大', repair: '更换风速风向传感器，重新校准风向标方位，检查防雷保护' },
  { category: '控制', code: 'C-003', title: '安全链误触发', desc: '无明显故障情况下安全链触发，风机紧急停机', repair: '逐一排查安全链各节点，更换老化继电器，紧固接线端子' },
  { category: '其他', code: 'O-001', title: '塔筒照明故障', desc: '航空障碍灯不亮，塔筒内部照明部分熄灭', repair: '更换故障灯珠及驱动电源，检查航空灯控制器' },
  { category: '其他', code: 'O-002', title: '视频监控离线', desc: '机舱及塔筒底部摄像头全部离线', repair: '检查PoE交换机供电，复位摄像头，测试网络连接' },
];

const sparePartPool: SparePartUsed[] = [
  { partNumber: 'SP-EL-001', partName: 'IGBT模块', quantity: 1, unit: '个', unitPrice: 28500, totalPrice: 28500 },
  { partNumber: 'SP-EL-002', partName: '变桨驱动器', quantity: 1, unit: '台', unitPrice: 18200, totalPrice: 18200 },
  { partNumber: 'SP-EL-003', partName: '工业交换机', quantity: 1, unit: '台', unitPrice: 6800, totalPrice: 6800 },
  { partNumber: 'SP-EL-004', partName: '风速风向仪', quantity: 1, unit: '套', unitPrice: 12500, totalPrice: 12500 },
  { partNumber: 'SP-EL-005', partName: '航空障碍灯', quantity: 3, unit: '个', unitPrice: 2100, totalPrice: 6300 },
  { partNumber: 'SP-ME-001', partName: '偏航刹车片', quantity: 4, unit: '片', unitPrice: 1850, totalPrice: 7400 },
  { partNumber: 'SP-ME-002', partName: '齿轮箱滤芯', quantity: 2, unit: '个', unitPrice: 3200, totalPrice: 6400 },
  { partNumber: 'SP-ME-003', partName: '主轴润滑脂', quantity: 5, unit: 'KG', unitPrice: 480, totalPrice: 2400 },
  { partNumber: 'SP-HY-001', partName: '液压油', quantity: 20, unit: 'L', unitPrice: 55, totalPrice: 1100 },
  { partNumber: 'SP-HY-002', partName: '蓄能器皮囊', quantity: 1, unit: '个', unitPrice: 2800, totalPrice: 2800 },
  { partNumber: 'SP-HY-003', partName: 'O型圈密封套件', quantity: 1, unit: '套', unitPrice: 680, totalPrice: 680 },
  { partNumber: 'SP-CO-001', partName: '控制继电器', quantity: 5, unit: '个', unitPrice: 320, totalPrice: 1600 },
  { partNumber: 'SP-CO-002', partName: 'PLC模块', quantity: 1, unit: '块', unitPrice: 8500, totalPrice: 8500 },
];

const reporters = ['系统自动告警', '张伟', '李明', '王强', '刘洋', '陈刚', '赵军'];
const assignees = ['张伟', '李明', '王强', '刘洋', '陈刚', '赵军', '孙磊', '周涛'];
const teams = ['运维一队', '运维二队', '运维三队'];

function generateLogs(wo: Partial<WorkOrder>, index: number): WorkLog[] {
  const logs: WorkLog[] = [];
  let step = 0;
  logs.push({
    id: `L-${index}-${++step}`,
    time: wo.reportTime || '',
    operator: wo.reporter || '系统',
    action: '创建工单',
    description: `提交故障工单：${wo.faultTitle}`,
  });
  if (wo.status !== '待受理') {
    logs.push({
      id: `L-${index}-${++step}`,
      time: wo.assignTime || '',
      operator: '调度中心',
      action: '分派工单',
      description: `分派给 ${wo.assigneeTeam} ${wo.assignee} 处理`,
    });
  }
  if (['处理中', '待验收', '已关闭'].includes(wo.status || '')) {
    logs.push({
      id: `L-${index}-${++step}`,
      time: wo.startProcessTime || '',
      operator: wo.assignee || '',
      action: '开始处理',
      description: `现场排查确认，开始执行维修方案：${wo.repairPlan}`,
    });
  }
  if (['待验收', '已关闭'].includes(wo.status || '')) {
    logs.push({
      id: `L-${index}-${++step}`,
      time: wo.finishProcessTime || '',
      operator: wo.assignee || '',
      action: '完成维修',
      description: `维修完成，实际耗时 ${wo.actualWorkHours} 小时，消耗备件 ${(wo.sparePartsUsed || []).length} 项`,
    });
  }
  if (wo.status === '已关闭') {
    logs.push({
      id: `L-${index}-${++step}`,
      time: wo.acceptanceTime || '',
      operator: wo.acceptor || '',
      action: '验收通过',
      description: wo.acceptanceComment || '验收合格，恢复运行正常',
    });
    logs.push({
      id: `L-${index}-${++step}`,
      time: wo.closeTime || '',
      operator: '系统',
      action: '关闭工单',
      description: '工单归档关闭',
    });
  }
  return logs;
}

export const workOrders: WorkOrder[] = Array.from({ length: 25 }, (_, i) => {
  const template = faultTemplates[i % faultTemplates.length];
  const turbineIdx = i % 15;
  const priority = priorityWeights[Math.floor(Math.random() * priorityWeights.length)];
  const status = statusWeights[i % statusWeights.length];
  const category = template.category;

  const dayOffset = Math.floor(i / 2);
  const reportDate = new Date(2026, 5, 17 - dayOffset);
  const occurrenceDate = new Date(reportDate.getTime() - (1 + Math.random() * 24) * 3600000);

  const occurrenceTime = occurrenceDate.toISOString().replace('T', ' ').slice(0, 19);
  const reportTime = reportDate.toISOString().replace('T', ' ').slice(0, 19);

  const assignDate = new Date(reportDate.getTime() + 0.5 * 3600000);
  const assignTime = status !== '待受理' ? assignDate.toISOString().replace('T', ' ').slice(0, 19) : undefined;

  const startDate = new Date(assignDate.getTime() + 2 * 3600000);
  const startProcessTime = ['处理中', '待验收', '已关闭'].includes(status) ? startDate.toISOString().replace('T', ' ').slice(0, 19) : undefined;

  const actualHours = 2 + Math.floor(Math.random() * 20);
  const finishDate = new Date(startDate.getTime() + actualHours * 3600000);
  const finishProcessTime = ['待验收', '已关闭'].includes(status) ? finishDate.toISOString().replace('T', ' ').slice(0, 19) : undefined;

  const acceptanceDate = new Date(finishDate.getTime() + 1 * 3600000);
  const acceptanceTime = status === '已关闭' ? acceptanceDate.toISOString().replace('T', ' ').slice(0, 19) : undefined;

  const closeDate = new Date(acceptanceDate.getTime() + 0.5 * 3600000);
  const closeTime = status === '已关闭' ? closeDate.toISOString().replace('T', ' ').slice(0, 19) : undefined;

  const assignee = ['已分派', '处理中', '待验收', '已关闭'].includes(status) ? assignees[i % assignees.length] : undefined;
  const assigneeTeam = assignee ? teams[i % teams.length] : undefined;

  const spareCount = Math.floor(Math.random() * 3) + (['待验收', '已关闭'].includes(status) ? 1 : 0);
  const sparePartsUsed = ['处理中', '待验收', '已关闭'].includes(status) && spareCount > 0
    ? sparePartPool.sort(() => Math.random() - 0.5).slice(0, spareCount)
    : undefined;

  const wo: Partial<WorkOrder> = {
    faultTitle: template.title,
    reporter: reporters[i % reporters.length],
    reportTime,
    assignee,
    assigneeTeam,
    assignTime,
    repairPlan: template.repair,
    startProcessTime,
    finishProcessTime,
    actualWorkHours: ['处理中', '待验收', '已关闭'].includes(status) ? actualHours : undefined,
    sparePartsUsed,
    acceptanceTime,
    closeTime,
  };

  return {
    id: `WO-${String(i + 1).padStart(5, '0')}`,
    orderCode: `WO-2026-${String(6001 + i).padStart(4, '0')}`,
    turbineCode: `WTG-${String(turbineIdx + 1).padStart(3, '0')}`,
    turbineName: `${['A区', 'B区', 'C区'][Math.floor(turbineIdx / 5)]}-${String((turbineIdx % 5) + 1).padStart(2, '0')}号风机`,
    priority,
    status,
    category,
    faultCode: template.code,
    faultTitle: template.title,
    faultDescription: template.desc,
    occurrenceTime,
    reportTime,
    reporter: wo.reporter,
    assignee,
    assigneeTeam,
    assignTime,
    repairPlan: template.repair,
    startProcessTime,
    finishProcessTime,
    actualWorkHours: wo.actualWorkHours,
    sparePartsUsed,
    acceptanceComment: status === '已关闭' ? '现场验收通过，故障已消除，设备运行恢复正常，各项参数稳定' : undefined,
    acceptanceTime,
    acceptor: status === '已关闭' ? '王监理' : undefined,
    closeTime,
    workLogs: generateLogs(wo, i + 1),
    attachments: i % 3 === 0 ? [`/attachments/wo-${i + 1}-1.jpg`, `/attachments/wo-${i + 1}-2.jpg`] : undefined,
  };
});

export default workOrders;
