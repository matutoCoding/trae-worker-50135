export type PartCategory = '电气' | '机械' | '液压' | '耗材';
export type TransactionType = '入库' | '出库';

export interface StockTransaction {
  id: string;
  date: string;
  type: TransactionType;
  quantity: number;
  relatedOrder?: string;
  operator: string;
  remark?: string;
}

export interface SparePart {
  id: string;
  partNumber: string;
  name: string;
  category: PartCategory;
  specification: string;
  manufacturer: string;
  unit: string;
  stockQuantity: number;
  safetyStock: number;
  warehouse: string;
  location: string;
  unitPrice: number;
  totalValue: number;
  isWarning: boolean;
  warningType?: '低于安全库存' | '即将过期' | '长期未动';
  transactions: StockTransaction[];
  lastUsedDate?: string;
  expiryDate?: string;
  supplier?: string;
}

const electricalParts: Partial<SparePart>[] = [
  { partNumber: 'SP-EL-0001', name: 'IGBT模块', specification: 'FF450R12ME4', manufacturer: 'Infineon', unit: '个', safetyStock: 4, unitPrice: 28500, warehouse: '中心仓库', location: 'A-02-03', supplier: '西门子电气' },
  { partNumber: 'SP-EL-0002', name: '变桨驱动器', specification: 'S120 6SL3120', manufacturer: 'Siemens', unit: '台', safetyStock: 3, unitPrice: 18200, warehouse: '中心仓库', location: 'A-02-05', supplier: '西门子电气' },
  { partNumber: 'SP-EL-0003', name: '工业以太网交换机', specification: 'SCALANCE X204-2', manufacturer: 'Siemens', unit: '台', safetyStock: 5, unitPrice: 6800, warehouse: '中心仓库', location: 'A-01-08', supplier: '西门子电气' },
  { partNumber: 'SP-EL-0004', name: '风速风向传感器', specification: 'Thies Clima 4.3820', manufacturer: 'Thies', unit: '套', safetyStock: 6, unitPrice: 12500, warehouse: '中心仓库', location: 'A-03-02', supplier: '德国Thies' },
  { partNumber: 'SP-EL-0005', name: '航空障碍灯', specification: 'ZH-878-3/L', manufacturer: '中光高科', unit: '个', safetyStock: 12, unitPrice: 2100, warehouse: '分仓库1', location: 'B-01-05', supplier: '中光高科' },
  { partNumber: 'SP-EL-0006', name: '发电机轴承加热器', specification: '24V/800W', manufacturer: 'STEGO', unit: '台', safetyStock: 2, unitPrice: 4500, warehouse: '中心仓库', location: 'A-03-07', supplier: '上海电气' },
  { partNumber: 'SP-EL-0007', name: '变流器电容', specification: '4700uF/450V', manufacturer: 'EPCOS', unit: '个', safetyStock: 10, unitPrice: 1280, warehouse: '中心仓库', location: 'A-01-12', supplier: 'EPCOS中国' },
  { partNumber: 'SP-EL-0008', name: '浪涌保护器', specification: 'DEHN DEHNguard', manufacturer: 'DEHN', unit: '组', safetyStock: 6, unitPrice: 3600, warehouse: '分仓库1', location: 'B-02-03', supplier: 'DEHN中国' },
  { partNumber: 'SP-EL-0009', name: '断路器', specification: '3VA2225-5HL32-0AA0', manufacturer: 'Siemens', unit: '个', safetyStock: 4, unitPrice: 5800, warehouse: '分仓库2', location: 'C-01-06', supplier: '西门子电气' },
  { partNumber: 'SP-EL-0010', name: '温度传感器', specification: 'PT100 -50~200℃', manufacturer: 'JUMO', unit: '支', safetyStock: 15, unitPrice: 380, warehouse: '分仓库1', location: 'B-03-10', supplier: 'JUMO久茂' },
  { partNumber: 'SP-EL-0011', name: 'PLC控制器模块', specification: 'S7-1500 CPU1515', manufacturer: 'Siemens', unit: '块', safetyStock: 2, unitPrice: 28500, warehouse: '中心仓库', location: 'A-02-09', supplier: '西门子电气' },
  { partNumber: 'SP-EL-0012', name: '控制继电器', specification: '3RT2026-1BB40', manufacturer: 'Siemens', unit: '个', safetyStock: 20, unitPrice: 320, warehouse: '分仓库2', location: 'C-02-04', supplier: '西门子电气' },
  { partNumber: 'SP-EL-0013', name: '光纤模块', specification: 'SFP 1000Base-LX', manufacturer: '华为', unit: '个', safetyStock: 8, unitPrice: 680, warehouse: '中心仓库', location: 'A-01-05', supplier: '华为技术' },
  { partNumber: 'SP-EL-0014', name: 'UPS电源', specification: '3KVA/在线式', manufacturer: '山特', unit: '台', safetyStock: 1, unitPrice: 9600, warehouse: '分仓库1', location: 'B-02-08', supplier: '山特电子' },
  { partNumber: 'SP-EL-0015', name: '编码器', specification: 'RHI90N 增量式', manufacturer: 'P+F', unit: '个', safetyStock: 3, unitPrice: 6200, warehouse: '中心仓库', location: 'A-03-11', supplier: '倍加福' },
];

const mechanicalParts: Partial<SparePart>[] = [
  { partNumber: 'SP-ME-0001', name: '偏航刹车片', specification: '300*120*30mm', manufacturer: 'Svendborg', unit: '片', safetyStock: 20, unitPrice: 1850, warehouse: '中心仓库', location: 'D-01-03', supplier: 'Svendborg中国' },
  { partNumber: 'SP-ME-0002', name: '齿轮箱滤芯', specification: 'HC8300FKS39H', manufacturer: 'PALL', unit: '个', safetyStock: 12, unitPrice: 3200, warehouse: '分仓库1', location: 'D-02-05', supplier: '颇尔中国' },
  { partNumber: 'SP-ME-0003', name: '主轴轴承润滑脂', specification: 'Klüberplex BEM 41-132', manufacturer: 'Klüber', unit: 'KG', safetyStock: 50, unitPrice: 480, warehouse: '中心仓库', location: 'D-03-02', supplier: '克鲁勃中国' },
  { partNumber: 'SP-ME-0004', name: '偏航大齿圈润滑脂', specification: 'Molykote G-4500', manufacturer: 'Molykote', unit: 'KG', safetyStock: 40, unitPrice: 320, warehouse: '分仓库2', location: 'D-01-08', supplier: '道康宁' },
  { partNumber: 'SP-ME-0005', name: '联轴器弹性体', specification: 'BIPEX BWN 142', manufacturer: 'FLENDER', unit: '件', safetyStock: 5, unitPrice: 2800, warehouse: '中心仓库', location: 'D-02-02', supplier: '弗兰德' },
  { partNumber: 'SP-ME-0006', name: '变桨轴承密封件', specification: '定制双唇密封', manufacturer: 'Simrit', unit: '套', safetyStock: 6, unitPrice: 4200, warehouse: '分仓库1', location: 'D-03-06', supplier: '特瑞堡' },
  { partNumber: 'SP-ME-0007', name: '液压滤芯', specification: 'HC9801FDT8H', manufacturer: 'PALL', unit: '个', safetyStock: 15, unitPrice: 1650, warehouse: '中心仓库', location: 'D-01-06', supplier: '颇尔中国' },
  { partNumber: 'SP-ME-0008', name: '塔筒法兰螺栓', specification: 'M42*500 10.9级', manufacturer: '东风金标', unit: '套', safetyStock: 40, unitPrice: 285, warehouse: '分仓库2', location: 'D-02-09', supplier: '金标紧固件' },
  { partNumber: 'SP-ME-0009', name: '叶片螺栓', specification: 'M36*1200 10.9级', manufacturer: '一汽富奥', unit: '套', safetyStock: 50, unitPrice: 420, warehouse: '中心仓库', location: 'D-03-04', supplier: '富奥紧固件' },
  { partNumber: 'SP-ME-0010', name: '高速轴油封', specification: '380*420*20 双唇', manufacturer: 'NOK', unit: '个', safetyStock: 6, unitPrice: 1580, warehouse: '分仓库1', location: 'D-01-10', supplier: 'NOK中国' },
  { partNumber: 'SP-ME-0011', name: '齿轮呼吸器滤芯', specification: 'HC0293SEE5', manufacturer: 'PALL', unit: '个', safetyStock: 10, unitPrice: 880, warehouse: '分仓库2', location: 'D-02-12', supplier: '颇尔中国' },
  { partNumber: 'SP-ME-0012', name: '制动器弹簧组', specification: '偏航制动器专用', manufacturer: 'Svendborg', unit: '组', safetyStock: 4, unitPrice: 3600, warehouse: '中心仓库', location: 'D-03-08', supplier: 'Svendborg中国' },
  { partNumber: 'SP-ME-0013', name: '发电机减震垫', specification: '抗剪型 橡胶金属', manufacturer: 'EMK', unit: '件', safetyStock: 20, unitPrice: 680, warehouse: '分仓库1', location: 'D-01-12', supplier: 'EMK中国' },
];

const hydraulicParts: Partial<SparePart>[] = [
  { partNumber: 'SP-HY-0001', name: '抗磨液压油', specification: 'Shell Tellus S2 MX 46', manufacturer: 'Shell', unit: 'L', safetyStock: 500, unitPrice: 55, warehouse: '中心仓库', location: 'E-01-01', supplier: '壳牌中国' },
  { partNumber: 'SP-HY-0002', name: '齿轮箱润滑油', specification: 'Mobilgear SHC XMP 320', manufacturer: 'ExxonMobil', unit: 'L', safetyStock: 600, unitPrice: 88, warehouse: '中心仓库', location: 'E-01-02', supplier: '美孚中国' },
  { partNumber: 'SP-HY-0003', name: '蓄能器皮囊', specification: '25L NBR', manufacturer: 'HYDAC', unit: '个', safetyStock: 6, unitPrice: 2800, warehouse: '分仓库1', location: 'E-02-03', supplier: '贺德克中国' },
  { partNumber: 'SP-HY-0004', name: 'O型圈密封套件', specification: '液压系统全套', manufacturer: 'Parker', unit: '套', safetyStock: 15, unitPrice: 680, warehouse: '分仓库1', location: 'E-02-06', supplier: '派克汉尼汾' },
  { partNumber: 'SP-HY-0005', name: '液压电磁阀', specification: '4WE6D62/EG24N9K4', manufacturer: 'Bosch Rexroth', unit: '个', safetyStock: 4, unitPrice: 2200, warehouse: '中心仓库', location: 'E-02-08', supplier: '博世力士乐' },
  { partNumber: 'SP-HY-0006', name: '溢流阀', specification: 'DBW20B1-52/200-6EG24N9K4', manufacturer: 'Bosch Rexroth', unit: '个', safetyStock: 3, unitPrice: 4800, warehouse: '中心仓库', location: 'E-03-02', supplier: '博世力士乐' },
  { partNumber: 'SP-HY-0007', name: '压力传感器', specification: 'HDA 4745-A-250-000', manufacturer: 'HYDAC', unit: '个', safetyStock: 5, unitPrice: 1850, warehouse: '分仓库2', location: 'E-01-08', supplier: '贺德克中国' },
  { partNumber: 'SP-HY-0008', name: '高压油管总成', specification: '2SN DN25 定制长度', manufacturer: 'Parker', unit: '根', safetyStock: 8, unitPrice: 1200, warehouse: '分仓库2', location: 'E-03-05', supplier: '派克汉尼汾' },
];

const consumableParts: Partial<SparePart>[] = [
  { partNumber: 'SP-CN-0001', name: '耐高温工业擦拭布', specification: '30*30cm 100片/包', manufacturer: ' Kimberly-Clark', unit: '包', safetyStock: 100, unitPrice: 85, warehouse: '中心仓库', location: 'F-01-02', supplier: '金佰利' },
  { partNumber: 'SP-CN-0002', name: '一次性丁腈手套', specification: '100只/盒 无粉', manufacturer: 'Ansell', unit: '盒', safetyStock: 120, unitPrice: 45, warehouse: '分仓库1', location: 'F-01-05', supplier: '安思尔' },
  { partNumber: 'SP-CN-0003', name: '防锈润滑喷剂', specification: 'WD-40 400ml', manufacturer: 'WD-40', unit: '瓶', safetyStock: 80, unitPrice: 35, warehouse: '分仓库2', location: 'F-02-01', supplier: 'WD-40中国' },
  { partNumber: 'SP-CN-0004', name: '电缆终端绝缘胶带', specification: 'Scotch Super 33+', manufacturer: '3M', unit: '卷', safetyStock: 150, unitPrice: 28, warehouse: '中心仓库', location: 'F-02-03', supplier: '3M中国' },
  { partNumber: 'SP-CN-0005', name: '记号笔套装', specification: '耐高温防水', manufacturer: 'Sharpie', unit: '套', safetyStock: 60, unitPrice: 55, warehouse: '分仓库1', location: 'F-02-08', supplier: '锐意' },
  { partNumber: 'SP-CN-0006', name: '尼龙扎带', specification: '8*400mm 100根/包', manufacturer: '海尔曼太通', unit: '包', safetyStock: 100, unitPrice: 32, warehouse: '分仓库2', location: 'F-03-01', supplier: '海尔曼太通' },
  { partNumber: 'SP-CN-0007', name: '防坠器专用润滑油', specification: 'SKF专用', manufacturer: 'SKF', unit: '瓶', safetyStock: 30, unitPrice: 180, warehouse: '中心仓库', location: 'F-03-05', supplier: '斯凯孚中国' },
];

const allPartTemplates: Partial<SparePart>[] = [...electricalParts, ...mechanicalParts, ...hydraulicParts, ...consumableParts];

const operators = ['仓管员-王芳', '仓管员-刘敏', '仓管员-李杰', '仓管员-赵丹'];
const inRemarks = ['采购入库', '供应商送货', '调拨入库', '盘盈入库'];
const outRemarks = ['维修领用', '预防性维护领用', '故障工单领用', '调拨出库'];
const workOrders = ['WO-2026-06001', 'WO-2026-06002', 'WO-2026-06003', 'WO-2026-06004', 'WO-2026-06005', 'WO-2026-06006'];

function generateTransactions(partNumber: string, safetyStock: number): { transactions: StockTransaction[]; stock: number } {
  const transactions: StockTransaction[] = [];
  let runningStock = safetyStock * (2 + Math.floor(Math.random() * 3));
  const count = 10;

  for (let i = 0; i < count; i++) {
    const dateObj = new Date(2026, 5, 17 - i * 4 - Math.floor(Math.random() * 3));
    const date = dateObj.toISOString().split('T')[0];
    const isInbound = Math.random() < 0.35;
    const qty = isInbound
      ? safetyStock + Math.floor(Math.random() * safetyStock * 2)
      : 1 + Math.floor(Math.random() * Math.max(1, safetyStock / 2));

    if (!isInbound) {
      runningStock = Math.max(0, runningStock - qty);
    } else {
      runningStock += qty;
    }

    transactions.push({
      id: `${partNumber}-TR-${count - i}`,
      date,
      type: isInbound ? '入库' : '出库',
      quantity: qty,
      relatedOrder: !isInbound ? workOrders[Math.floor(Math.random() * workOrders.length)] : `PO-2026-${String(100 + i).padStart(3, '0')}`,
      operator: operators[Math.floor(Math.random() * operators.length)],
      remark: isInbound ? inRemarks[Math.floor(Math.random() * inRemarks.length)] : outRemarks[Math.floor(Math.random() * outRemarks.length)],
    });
  }

  transactions.reverse();

  if (runningStock < safetyStock) {
    runningStock = safetyStock + Math.floor(Math.random() * safetyStock);
  }

  return { transactions, stock: runningStock };
}

function assignCategory(idx: number): PartCategory {
  if (idx < 15) return '电气';
  if (idx < 28) return '机械';
  if (idx < 36) return '液压';
  return '耗材';
}

export const spareParts: SparePart[] = allPartTemplates.slice(0, 40).map((template, i) => {
  const partNumber = template.partNumber || `SP-${i + 1}`;
  const safetyStock = template.safetyStock || 5;
  const { transactions, stock } = generateTransactions(partNumber, safetyStock);
  const isWarning = stock < safetyStock || Math.random() < 0.15;
  const warningTypes: NonNullable<SparePart['warningType']>[] = ['低于安全库存', '即将过期', '长期未动'];

  return {
    id: `P-${String(i + 1).padStart(5, '0')}`,
    partNumber,
    name: template.name || `备件-${i + 1}`,
    category: assignCategory(i),
    specification: template.specification || '见技术文档',
    manufacturer: template.manufacturer || '通用厂商',
    unit: template.unit || '个',
    stockQuantity: isWarning && Math.random() < 0.7 ? Math.floor(safetyStock * 0.6) : stock,
    safetyStock,
    warehouse: template.warehouse || '中心仓库',
    location: template.location || `${String.fromCharCode(65 + (i % 5))}-01-01`,
    unitPrice: template.unitPrice || 100,
    totalValue: stock * (template.unitPrice || 100),
    isWarning,
    warningType: isWarning ? warningTypes[Math.floor(Math.random() * warningTypes.length)] : undefined,
    transactions,
    lastUsedDate: transactions.filter(t => t.type === '出库')[0]?.date,
    expiryDate: i % 10 === 3 ? '2027-03-15' : undefined,
    supplier: template.supplier || '指定供应商',
  };
});

export const stockWarnings = spareParts.filter(p => p.isWarning);

export default spareParts;
