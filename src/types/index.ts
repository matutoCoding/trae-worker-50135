/* ================================================
 * 海上风电运维系统 - TypeScript 类型定义
 * ================================================ */

/* ---------- 基础通用类型 ---------- */

/** 通用唯一ID类型 */
export type ID = string | number;

/** 通用状态枚举 - 用于各种业务实体 */
export type GeneralStatus = "active" | "inactive" | "maintenance" | "fault";

/** 优先级枚举 */
export type PriorityLevel = "low" | "medium" | "high" | "critical";

/** 分页参数 */
export interface PaginationParams {
  page: number;
  pageSize: number;
}

/** 分页响应结果 */
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/** 通用API响应格式 */
export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
  timestamp: string;
}

/** 坐标点类型（经纬度） */
export interface Coordinates {
  latitude: number;
  longitude: number;
  altitude?: number;
}

/** 时间段 */
export interface TimeRange {
  startTime: string;
  endTime: string;
}

/** 文件/附件类型 */
export interface Attachment {
  id: ID;
  name: string;
  url: string;
  size: number;
  type: string;
  uploadedBy: ID;
  uploadedAt: string;
}

/* ================================================
 * 风机（Turbine）相关类型
 * ================================================ */

/** 风机运行状态 */
export type TurbineStatus =
  | "running"        // 运行中
  | "stopped"        // 停机
  | "idle"           // 待机
  | "maintenance"    // 维护中
  | "fault"          // 故障
  | "offline";       // 离线

/** 风机健康度等级 */
export type HealthLevel = "excellent" | "good" | "fair" | "poor" | "critical";

/** 风机型号信息 */
export interface TurbineModel {
  id: ID;
  name: string;
  manufacturer: string;
  ratedPower: number;           // 额定功率（MW）
  rotorDiameter: number;        // 风轮直径（m）
  hubHeight: number;            // 轮毂高度（m）
  cutInWindSpeed: number;       // 切入风速（m/s）
  ratedWindSpeed: number;       // 额定风速（m/s）
  cutOutWindSpeed: number;      // 切出风速（m/s）
}

/** 风机核心数据类型 */
export interface Turbine {
  id: ID;
  name: string;                 // 风机名称/编号，如 "WT-001"
  serialNumber: string;         // 序列号
  modelId: ID;
  model?: TurbineModel;         // 关联型号信息
  farmId: ID;                   // 所属风场ID
  farmName?: string;            // 所属风场名称
  location: Coordinates;        // 地理位置
  status: TurbineStatus;        // 运行状态
  healthLevel: HealthLevel;     // 健康度等级
  healthScore: number;          // 健康度评分（0-100）
  installationDate: string;     // 安装日期
  commissioningDate: string;    // 投运日期
  lastMaintenanceDate?: string; // 上次维护日期
  nextMaintenanceDate?: string; // 下次计划维护日期
  totalRunningHours: number;    // 累计运行小时数
  totalGeneration: number;      // 累计发电量（MWh）
  // 实时运行数据
  realtimeData?: TurbineRealtimeData;
  // 元数据
  createdAt: string;
  updatedAt: string;
  remark?: string;
}

/** 风机实时运行数据 */
export interface TurbineRealtimeData {
  turbineId: ID;
  timestamp: string;
  // 功率与发电量
  activePower: number;          // 有功功率（kW）
  reactivePower: number;        // 无功功率（kVar）
  powerFactor: number;          // 功率因数
  dailyGeneration: number;      // 当日发电量（MWh）
  monthlyGeneration: number;    // 当月发电量（MWh）
  yearlyGeneration: number;     // 当年发电量（MWh）
  // 风资源数据
  windSpeed: number;            // 风速（m/s）
  windDirection: number;        // 风向（°）
  airTemperature: number;       // 环境温度（°C）
  airPressure: number;          // 大气压（kPa）
  humidity: number;             // 湿度（%）
  // 转子与叶片
  rotorSpeed: number;           // 转子转速（rpm）
  bladePitchAngle1: number;     // 叶片1桨距角（°）
  bladePitchAngle2: number;     // 叶片2桨距角（°）
  bladePitchAngle3: number;     // 叶片3桨距角（°）
  // 发电机
  generatorSpeed: number;       // 发电机转速（rpm）
  generatorTemperature: number; // 发电机温度（°C）
  gearboxTemperature: number;   // 齿轮箱温度（°C）
  // 电气参数
  gridVoltage: number;          // 电网电压（V）
  gridFrequency: number;        // 电网频率（Hz）
  phaseCurrentA: number;        // A相电流（A）
  phaseCurrentB: number;        // B相电流（A）
  phaseCurrentC: number;        // C相电流（A）
  // 偏航
  nacellePosition: number;      // 机舱位置（°）
  yawAngle: number;             // 偏航角（°）
  // 振动
  towerVibration: number;       // 塔架振动（mm/s）
  nacelleVibration: number;     // 机舱振动（mm/s）
}

/** 风机故障记录 */
export interface TurbineFaultRecord {
  id: ID;
  turbineId: ID;
  turbineName?: string;
  faultCode: string;            // 故障代码
  faultDescription: string;     // 故障描述
  faultLevel: PriorityLevel;    // 故障等级
  component: string;            // 故障部件
  occurrenceTime: string;       // 发生时间
  recoveryTime?: string;        // 恢复时间
  duration?: number;            // 持续时长（分钟）
  status: "active" | "resolved" | "acknowledged";
  handledBy?: ID;
  resolutionNote?: string;
  attachments?: Attachment[];
}

/* ================================================
 * 航行计划（SailingPlan）相关类型
 * ================================================ */

/** 航行状态 */
export type SailingStatus =
  | "draft"          // 草稿
  | "pending"        // 待审批
  | "approved"       // 已批准
  | "in_progress"    // 执行中
  | "completed"      // 已完成
  | "cancelled";     // 已取消

/** 船舶信息 */
export interface Vessel {
  id: ID;
  name: string;                 // 船名
  vesselType: string;           // 船舶类型，如运维船、起重船等
  imoNumber?: string;           // IMO编号
  mmsi?: string;                // MMSI号
  capacity: number;             // 载客量
  cargoCapacity: number;        // 载重能力（吨）
  speed: number;                // 航速（节）
  status: GeneralStatus;
  currentLocation?: Coordinates;
  homePort: string;             // 母港
}

/** 航行计划核心类型 */
export interface SailingPlan {
  id: ID;
  planNumber: string;           // 计划编号
  title: string;                // 计划标题
  vesselId: ID;
  vessel?: Vessel;              // 关联船舶信息
  purpose: string;              // 航行目的
  departurePort: string;        // 出发港
  arrivalPort: string;          // 目的港
  waypoints?: Coordinates[];    // 途经航点
  // 时间
  plannedDepartureTime: string; // 计划出发时间
  plannedArrivalTime: string;   // 计划到达时间
  actualDepartureTime?: string; // 实际出发时间
  actualArrivalTime?: string;   // 实际到达时间
  // 人员与货物
  crew: Personnel[];            // 船员列表
  passengers: Personnel[];      // 乘客（运维人员）列表
  cargoList?: SparePart[];      // 运载备件清单
  totalCargoWeight: number;     // 总载重（吨）
  // 关联任务
  relatedTaskIds?: ID[];        // 关联巡检/维修任务ID
  relatedWorkOrderIds?: ID[];   // 关联工单ID
  // 状态
  status: SailingStatus;
  priority: PriorityLevel;
  approverId?: ID;
  approverName?: string;
  approvalTime?: string;
  // 安全信息
  weatherCondition?: string;    // 天气状况
  seaState?: string;            // 海况
  safetyBriefing?: string;      // 安全交底记录
  // 元数据
  createdBy: ID;
  createdByName?: string;
  createdAt: string;
  updatedAt: string;
  remark?: string;
  attachments?: Attachment[];
}

/** 航行日志记录 */
export interface SailingLog {
  id: ID;
  planId: ID;
  timestamp: string;
  location: Coordinates;
  speed: number;                // 当前航速
  heading: number;              // 航向（°）
  weather: string;
  seaState: string;
  eventType?: string;           // 事件类型：常规/异常/靠港/离港等
  eventDescription?: string;
  recordedBy: ID;
  recordedByName?: string;
}

/* ================================================
 * 巡检任务（InspectionTask）相关类型
 * ================================================ */

/** 巡检任务类型 */
export type InspectionType =
  | "routine"          // 日常巡检
  | "periodic"         // 定期巡检
  | "special"          // 专项巡检
  | "post_fault"       // 故障后巡检
  | "seasonal";        // 季节性巡检

/** 巡检任务状态 */
export type InspectionStatus =
  | "pending"          // 待分配
  | "assigned"         // 已分配
  | "in_progress"      // 进行中
  | "submitted"        // 已提交
  | "reviewed"         // 已审核
  | "completed"        // 已完成
  | "cancelled";       // 已取消

/** 巡检项定义 */
export interface InspectionItem {
  id: ID;
  category: string;             // 检查类别，如叶片、齿轮箱等
  name: string;                 // 检查项名称
  description?: string;         // 检查项描述
  checkMethod: string;          // 检查方法
  standardValue?: string;       // 标准值
  isRequired: boolean;          // 是否必检
  sortOrder: number;
}

/** 巡检结果项 */
export interface InspectionResultItem {
  itemId: ID;
  itemName?: string;
  result: "normal" | "abnormal" | "warning" | "skipped";
  measuredValue?: string;
  remark?: string;
  attachments?: Attachment[];   // 照片、视频等
}

/** 巡检发现的问题 */
export interface InspectionIssue {
  id: ID;
  taskId: ID;
  title: string;                // 问题标题
  description: string;          // 详细描述
  component: string;            // 相关部件
  severity: PriorityLevel;      // 严重程度
  status: "open" | "processing" | "resolved" | "closed";
  relatedWorkOrderId?: ID;      // 关联工单
  attachments?: Attachment[];
  discoveredBy: ID;
  discoveredByName?: string;
  discoveredAt: string;
  resolvedAt?: string;
  resolution?: string;
}

/** 巡检任务核心类型 */
export interface InspectionTask {
  id: ID;
  taskNumber: string;           // 任务编号
  title: string;                // 任务标题
  type: InspectionType;
  // 巡检对象
  turbineIds: ID[];             // 巡检风机列表
  turbines?: Turbine[];
  farmId: ID;
  farmName?: string;
  // 时间安排
  planStartTime: string;        // 计划开始时间
  planEndTime: string;          // 计划结束时间
  actualStartTime?: string;     // 实际开始时间
  actualEndTime?: string;       // 实际结束时间
  // 人员
  assigneeIds: ID[];            // 执行人ID列表
  assignees?: Personnel[];
  leaderId?: ID;                // 负责人
  leaderName?: string;
  // 巡检清单
  inspectionItemIds?: ID[];     // 自定义巡检项ID
  defaultItems?: InspectionItem[];
  // 状态
  status: InspectionStatus;
  priority: PriorityLevel;
  progress: number;             // 完成进度（0-100）
  // 结果与问题
  results?: InspectionResultItem[];
  issues?: InspectionIssue[];
  abnormalCount: number;        // 发现异常数量
  // 关联信息
  sailingPlanId?: ID;           // 关联航行计划
  relatedPlan?: SailingPlan;
  // 审核
  reviewerId?: ID;
  reviewerName?: string;
  reviewComment?: string;
  reviewTime?: string;
  // 元数据
  createdBy: ID;
  createdByName?: string;
  createdAt: string;
  updatedAt: string;
  summary?: string;             // 巡检总结
  remark?: string;
  attachments?: Attachment[];
}

/* ================================================
 * 工单（WorkOrder）相关类型
 * ================================================ */

/** 工单类型 */
export type WorkOrderType =
  | "corrective"       // 故障维修
  | "preventive"       // 预防性维护
  | "predictive"       // 预测性维护
  | "condition_based"  // 状态检修
  | "overhaul"         // 大修
  | "upgrade"          // 升级改造
  | "emergency";       // 紧急抢修

/** 工单状态 */
export type WorkOrderStatus =
  | "created"          // 新建
  | "assigned"         // 已分配
  | "accepted"         // 已接收
  | "in_progress"      // 处理中
  | "pending_parts"    // 待备件
  | "on_hold"          // 暂停
  | "completed"        // 已完成
  | "verified"         // 已验证
  | "closed"           // 已关闭
  | "cancelled";       // 已取消

/** 工单工时记录 */
export interface WorkTimeLog {
  id: ID;
  workOrderId: ID;
  personnelId: ID;
  personnelName?: string;
  date: string;
  hours: number;               // 工时（小时）
  workDescription: string;     // 工作内容描述
  createdAt: string;
}

/** 工单备件使用记录 */
export interface PartUsageRecord {
  id: ID;
  workOrderId: ID;
  sparePartId: ID;
  sparePart?: SparePart;
  quantity: number;
  unitPrice?: number;
  totalCost?: number;
  usedAt: string;
  usedBy: ID;
  usedByName?: string;
  remark?: string;
}

/** 工单核心类型 */
export interface WorkOrder {
  id: ID;
  orderNumber: string;          // 工单编号
  title: string;                // 工单标题
  description: string;          // 详细描述
  type: WorkOrderType;
  // 维修对象
  turbineId: ID;
  turbine?: Turbine;
  farmId: ID;
  farmName?: string;
  component: string;            // 维修部件
  faultCode?: string;           // 关联故障代码
  faultRecordId?: ID;           // 关联故障记录
  // 时间
  createdAt: string;
  dueDate: string;              // 截止日期
  assignedAt?: string;
  startedAt?: string;
  completedAt?: string;
  closedAt?: string;
  // 人员
  createdBy: ID;
  createdByName?: string;
  assigneeIds: ID[];
  assignees?: Personnel[];
  supervisorId?: ID;            // 监督人
  supervisorName?: string;
  // 状态
  status: WorkOrderStatus;
  priority: PriorityLevel;
  progress: number;             // 进度（0-100）
  // 材料与费用
  partUsage?: PartUsageRecord[];
  timeLogs?: WorkTimeLog[];
  totalLaborHours: number;      // 总工时
  totalPartsCost: number;       // 备件总费用
  totalCost: number;            // 总费用
  // 关联信息
  parentWorkOrderId?: ID;       // 父工单
  childWorkOrders?: WorkOrder[];
  inspectionTaskId?: ID;        // 来源巡检任务
  sailingPlanId?: ID;           // 关联航行计划
  inspectionIssueId?: ID;       // 关联巡检问题
  sourceInspectionId?: string;  // 来源巡检任务ID
  sourceInspectionItems?: string[]; // 异常项名称列表
  sourceInspectionRemark?: string;  // 来源备注
  // 维修结果
  resolution?: string;          // 维修方案/解决措施
  rootCause?: string;           // 根本原因分析
  preventiveActions?: string;   // 预防措施
  verificationResult?: "pass" | "fail" | "pending";
  verifiedBy?: ID;
  verifiedByName?: string;
  verifiedAt?: string;
  // 元数据
  updatedAt: string;
  remark?: string;
  attachments?: Attachment[];
}

/* ================================================
 * 备件（SparePart）相关类型
 * ================================================ */

/** 备件分类 */
export type PartCategory =
  | "blade"            // 叶片系统
  | "hub"              // 轮毂系统
  | "gearbox"          // 齿轮箱
  | "generator"        // 发电机
  | "converter"        // 变流器
  | "transformer"      // 变压器
  | "yaw_system"       // 偏航系统
  | "pitch_system"     // 变桨系统
  | "tower"            // 塔架/基础
  | "nacelle"          // 机舱
  | "controller"       // 控制系统
  | "sensor"           // 传感器
  | "lubricant"        // 润滑油脂
  | "consumable"       // 消耗品
  | "tool"             // 工具
  | "safety"           // 安全用品
  | "other";           // 其他

/** 备件库存状态 */
export type StockStatus = "in_stock" | "low_stock" | "out_of_stock" | "reserved" | "on_order";

/** 备件供应商信息 */
export interface Supplier {
  id: ID;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  rating: number;               // 供应商评级
  status: GeneralStatus;
}

/** 备件核心类型 */
export interface SparePart {
  id: ID;
  partNumber: string;           // 备件编号
  name: string;                 // 备件名称
  aliasName?: string;           // 别名
  category: PartCategory;
  description?: string;
  // 规格参数
  specification: string;        // 规格型号
  brand?: string;
  unit: string;                 // 计量单位
  weight?: number;              // 单件重量（kg）
  dimensions?: string;          // 尺寸
  // 库存信息
  currentStock: number;         // 当前库存
  minimumStock: number;         // 安全库存
  reservedStock: number;        // 已预留库存
  availableStock: number;       // 可用库存
  onOrderStock: number;         // 在途库存
  stockStatus: StockStatus;
  // 位置
  warehouseId?: ID;             // 仓库ID
  warehouseName?: string;
  locationCode?: string;        // 库位编号
  // 价格
  unitPrice: number;            // 单价
  currency: string;             // 币种
  lastPurchasePrice?: number;   // 上次采购价
  // 供应商
  preferredSupplierId?: ID;
  preferredSupplier?: Supplier;
  alternativeSupplierIds?: ID[];
  // 兼容性
  compatibleModels?: ID[];      // 兼容的风机型号ID
  compatibleTurbineIds?: ID[];  // 兼容的风机ID
  // 寿命与保养
  shelfLife?: number;           // 保质期（月）
  maintenanceCycle?: number;    // 维护周期（天）
  // 元数据
  createdBy: ID;
  createdAt: string;
  updatedAt: string;
  remark?: string;
  images?: Attachment[];
  attachments?: Attachment[];
}

/** 备件入库记录 */
export interface StockInRecord {
  id: ID;
  recordNumber: string;
  sparePartId: ID;
  sparePart?: SparePart;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  supplierId?: ID;
  supplierName?: string;
  purchaseOrderId?: ID;
  batchNumber?: string;
  productionDate?: string;
  expiryDate?: string;
  warehouseId: ID;
  locationCode: string;
  receivedBy: ID;
  receivedByName?: string;
  receivedAt: string;
  remark?: string;
  attachments?: Attachment[];
}

/** 备件出库记录 */
export interface StockOutRecord {
  id: ID;
  recordNumber: string;
  sparePartId: ID;
  sparePart?: SparePart;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  workOrderId?: ID;             // 关联工单
  workOrderNumber?: string;
  sailingPlanId?: ID;           // 关联航行计划
  recipientId: ID;
  recipientName?: string;
  issuedBy: ID;
  issuedByName?: string;
  issuedAt: string;
  warehouseId: ID;
  remark?: string;
}

/** 库存盘点记录 */
export interface StockCheckRecord {
  id: ID;
  recordNumber: string;
  checkDate: string;
  warehouseId: ID;
  warehouseName?: string;
  items: StockCheckItem[];
  totalItems: number;
  abnormalItems: number;
  status: "draft" | "completed" | "approved";
  checkerId: ID;
  checkerName?: string;
  approverId?: ID;
  approverName?: string;
  remark?: string;
  createdAt: string;
}

export interface StockCheckItem {
  sparePartId: ID;
  sparePartName?: string;
  systemStock: number;
  actualStock: number;
  difference: number;
  reason?: string;
}

/* ================================================
 * 人员（Personnel）相关类型
 * ================================================ */

/** 人员岗位/角色 */
export type PersonnelRole =
  | "admin"            // 系统管理员
  | "manager"          // 运维经理
  | "engineer"         // 运维工程师
  | "technician"       // 运维技师
  | "electrician"      // 电工
  | "mechanic"         // 机械工
  | "captain"          // 船长
  | "sailor"           // 船员
  | "safety_officer"   // 安全员
  | "inspector"        // 质检员
  | "warehouse_keeper" // 仓库管理员
  | "dispatcher"       // 调度员
  | "visitor";         // 访客

/** 人员状态 */
export type PersonnelStatus =
  | "on_duty"          // 在岗
  | "off_duty"         // 休息
  | "on_leave"         // 休假
  | "on_business"      // 出差
  | "training"         // 培训中
  | "sick_leave"       // 病假
  | "suspended"        // 停职
  | "resigned";        // 已离职

/** 资质证书 */
export interface Certificate {
  id: ID;
  personnelId: ID;
  name: string;                 // 证书名称
  number: string;               // 证书编号
  issuingAuthority: string;     // 发证机关
  issueDate: string;            // 发证日期
  expiryDate: string;           // 到期日期
  level?: string;               // 等级
  status: "valid" | "expiring" | "expired";
  attachment?: Attachment;
}

/** 人员核心类型 */
export interface Personnel {
  id: ID;
  employeeNumber: string;       // 工号
  name: string;                 // 姓名
  gender: "male" | "female" | "other";
  birthDate?: string;
  idCardNumber?: string;
  phone: string;
  email?: string;
  // 岗位信息
  role: PersonnelRole;
  department: string;           // 所属部门
  position: string;             // 职位
  teamId?: ID;                  // 所属班组
  teamName?: string;
  reportToId?: ID;              // 直属上级
  hireDate: string;             // 入职日期
  status: PersonnelStatus;
  // 安全信息
  lastSafetyTraining?: string;  // 上次安全培训日期
  nextSafetyTraining?: string;  // 下次安全培训日期
  totalWorkingHours: number;    // 累计工时
  offshoreWorkingHours: number; // 海上工时
  // 健康信息
  lastPhysicalDate?: string;    // 上次体检日期
  nextPhysicalDate?: string;    // 下次体检日期
  bloodType?: string;
  allergies?: string;           // 过敏史
  emergencyContact: string;     // 紧急联系人
  emergencyPhone: string;       // 紧急联系电话
  // 资质
  certificates?: Certificate[];
  skills?: string[];            // 技能标签
  // 关联信息
  currentTaskIds?: ID[];        // 当前进行中的任务
  currentLocation?: Coordinates;
  // 账户信息
  avatarUrl?: string;
  // 元数据
  createdBy: ID;
  createdAt: string;
  updatedAt: string;
  remark?: string;
}

/** 考勤记录 */
export interface AttendanceRecord {
  id: ID;
  personnelId: ID;
  personnelName?: string;
  date: string;
  checkInTime?: string;
  checkOutTime?: string;
  workLocation?: string;
  status: "normal" | "late" | "early_leave" | "absent" | "leave" | "business_trip";
  workingHours?: number;
  overtimeHours?: number;
  remark?: string;
}

/** 人员排班 */
export interface WorkSchedule {
  id: ID;
  personnelId: ID;
  personnelName?: string;
  date: string;
  shiftType: "morning" | "afternoon" | "night" | "full" | "off";
  startTime?: string;
  endTime?: string;
  location?: string;
  taskAssignment?: string;
  createdBy: ID;
  createdAt: string;
}

/* ================================================
 * 发电记录（GenerationRecord）相关类型
 * ================================================ */

/** 统计周期 */
export type StatisticsPeriod = "hourly" | "daily" | "weekly" | "monthly" | "yearly";

/** 单风机发电记录 */
export interface GenerationRecord {
  id: ID;
  turbineId: ID;
  turbineName?: string;
  farmId: ID;
  farmName?: string;
  // 时间维度
  period: StatisticsPeriod;
  timestamp: string;            // 记录时间点
  date: string;                 // 日期（YYYY-MM-DD）
  hour?: number;                // 小时（0-23）
  week?: number;                // 周
  month?: number;               // 月
  year: number;
  // 发电量
  grossGeneration: number;      // 毛发电量（kWh）
  netGeneration: number;        // 净发电量（kWh）
  auxiliaryPower: number;       // 厂用电量（kWh）
  selfConsumption: number;      // 自用电量（kWh）
  // 运行时间
  totalRunningHours: number;    // 总运行小时
  availableHours: number;       // 可用小时
  gridConnectedHours: number;   // 并网小时
  downtimeHours: number;        // 停机小时
  maintenanceHours: number;     // 维护小时
  faultHours: number;           // 故障小时
  // 性能指标
  availability: number;         // 可用率（%）
  capacityFactor: number;       // 容量因子（%）
  powerCurveDeviation: number;  // 功率曲线偏差（%）
  // 能量统计
  totalEnergySold?: number;     // 售电量
  revenue?: number;             // 发电收益
  // 对比数据
  vsTargetGeneration: number;   // 较目标发电量（%）
  vsLastPeriodGeneration: number; // 较上期（%）
  vsSamePeriodLastYear: number; // 较去年同期（%）
  // 气象数据（聚合）
  avgWindSpeed: number;         // 平均风速
  maxWindSpeed: number;         // 最大风速
  avgAirTemperature: number;    // 平均温度
  // 质量指标
  alarmCount: number;           // 告警次数
  faultCount: number;           // 故障次数
  mtbf: number;                 // 平均无故障时间（小时）
  mttr: number;                 // 平均修复时间（小时）
  createdBy?: ID;
  createdAt: string;
}

/** 风场级发电汇总 */
export interface FarmGenerationSummary {
  farmId: ID;
  farmName: string;
  period: StatisticsPeriod;
  timestamp: string;
  // 发电总量
  totalGrossGeneration: number;
  totalNetGeneration: number;
  totalAuxiliaryPower: number;
  // 平均指标
  avgAvailability: number;
  avgCapacityFactor: number;
  // 风机统计
  totalTurbines: number;
  runningTurbines: number;
  faultTurbines: number;
  maintenanceTurbines: number;
  offlineTurbines: number;
  // 收益
  totalRevenue: number;
  // 对比
  vsTarget: number;
  vsLastPeriod: number;
  vsSamePeriodLastYear: number;
  // 明细
  turbineRecords?: GenerationRecord[];
}

/** 实时功率曲线数据点 */
export interface PowerCurvePoint {
  windSpeed: number;
  actualPower: number;
  theoreticalPower: number;
  timestamp?: string;
}

/* ================================================
 * 系统通用 - 导航与UI相关类型
 * ================================================ */

/** 导航菜单项 */
export interface NavMenuItem {
  id: string;
  label: string;                // 菜单显示名称
  path: string;                 // 路由路径
  icon: string;                 // lucide图标名称
  badge?: string | number;      // 角标
  children?: NavMenuItem[];     // 子菜单
  permission?: string[];        // 所需权限
  order: number;                // 排序
}

/** 面包屑项 */
export interface BreadcrumbItem {
  label: string;
  path?: string;
  icon?: string;
}

/** 通知消息 */
export interface Notification {
  id: ID;
  type: "info" | "success" | "warning" | "error" | "system";
  title: string;
  content: string;
  relatedType?: string;         // 关联业务类型
  relatedId?: ID;               // 关联业务ID
  isRead: boolean;
  senderId?: ID;
  senderName?: string;
  createdAt: string;
  readAt?: string;
}

/** 用户信息（系统登录用户） */
export interface UserProfile {
  id: ID;
  username: string;
  personnelId?: ID;
  personnel?: Personnel;
  displayName: string;
  avatarUrl?: string;
  email: string;
  phone?: string;
  role: PersonnelRole;
  permissions: string[];
  preferredTheme: "light" | "dark" | "system";
  language: "zh-CN" | "en-US";
  lastLoginAt?: string;
  lastLoginIp?: string;
}

/** 通用筛选条件 */
export interface CommonFilters {
  keyword?: string;
  status?: string | string[];
  dateRange?: [string, string];
  farmId?: ID;
  priority?: PriorityLevel;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}
