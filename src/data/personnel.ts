export type Position = '项目经理' | '运维主管' | '运维工程师' | '高级技术员' | '技术员' | '安全管理员' | '质量工程师' | '船务调度' | '仓管员' | '资料员';
export type Team = '运维一队' | '运维二队' | '运维三队' | '安全部' | '技术部' | '物资部' | '综合管理部';

export interface Qualification {
  id: string;
  name: string;
  certificateNumber: string;
  issuingAuthority: string;
  issueDate: string;
  expiryDate: string;
  status: '有效' | '即将过期' | '已过期';
  daysRemaining: number;
}

export interface InsurancePolicy {
  id: string;
  type: '意外险' | '医疗险' | '工伤保险' | '雇主责任险';
  policyNumber: string;
  insurer: string;
  coverageAmount: number;
  premium: number;
  effectiveDate: string;
  expiryDate: string;
  status: '有效' | '即将到期' | '已失效';
}

export interface Personnel {
  id: string;
  employeeCode: string;
  name: string;
  gender: '男' | '女';
  age: number;
  position: Position;
  team: Team;
  phone: string;
  email: string;
  idCard: string;
  joinDate: string;
  workYears: number;
  emergencyContact: string;
  emergencyPhone: string;
  bloodType: 'A' | 'B' | 'O' | 'AB';
  medicalHistory?: string;
  qualifications: Qualification[];
  insurancePolicies: InsurancePolicy[];
  onBoardStatus: '在岗' | '出海中' | '休假' | '培训' | '借调';
  lastLeaveDate?: string;
  workLocation: string;
  remark?: string;
}

const lastNames = ['张', '李', '王', '刘', '陈', '杨', '赵', '黄', '周', '吴', '徐', '孙', '马', '朱', '胡', '郭', '何', '高', '林', '罗', '郑', '梁', '谢', '宋', '唐'];
const firstNames = ['伟', '芳', '娜', '敏', '静', '强', '磊', '军', '洋', '勇', '艳', '杰', '娟', '涛', '明', '超', '秀英', '霞', '平', '刚', '桂英', '东', '文', '华', '丽', '飞', '鑫', '斌', '波', '宇'];
const positions: Position[] = ['运维工程师', '运维工程师', '运维工程师', '高级技术员', '高级技术员', '技术员', '技术员', '技术员', '安全管理员', '质量工程师', '船务调度', '仓管员', '资料员', '运维主管', '项目经理'];
const teams: Team[] = ['运维一队', '运维一队', '运维二队', '运维二队', '运维三队', '运维三队', '安全部', '技术部', '物资部', '综合管理部'];
const locations = ['项目现场', '海上平台', '办公大楼', '中心仓库', 'A区运维船'];

const qualTemplates = [
  { name: '高空作业证', authority: '应急管理部', baseMonths: 36 },
  { name: '低压电工证', authority: '应急管理部', baseMonths: 36 },
  { name: '高压电工证', authority: '应急管理部', baseMonths: 36 },
  { name: '焊工证', authority: '应急管理部', baseMonths: 36 },
  { name: '起重机械作业证', authority: '市场监督管理局', baseMonths: 48 },
  { name: '登高架设作业证', authority: '应急管理部', baseMonths: 36 },
  { name: '海上作业安全培训证', authority: '海事局', baseMonths: 24 },
  { name: '救生艇筏操作证', authority: '海事局', baseMonths: 24 },
  { name: '急救员证', authority: '红十字会', baseMonths: 36 },
  { name: '有限空间作业证', authority: '应急管理部', baseMonths: 36 },
];

function randomDate(baseYear: number, varianceMonths: number): string {
  const base = new Date(baseYear, Math.floor(Math.random() * 12), 1 + Math.floor(Math.random() * 28));
  const variance = Math.floor((Math.random() - 0.5) * varianceMonths * 30);
  base.setDate(base.getDate() + variance);
  return base.toISOString().split('T')[0];
}

function addMonths(dateStr: string, months: number): string {
  const d = new Date(dateStr);
  d.setMonth(d.getMonth() + months);
  return d.toISOString().split('T')[0];
}

function calcStatus(dateStr: string): { status: '有效' | '即将过期' | '已过期'; days: number } {
  const exp = new Date(dateStr);
  const now = new Date('2026-06-17');
  const ms = exp.getTime() - now.getTime();
  const days = Math.floor(ms / 86400000);
  if (days < 0) return { status: '已过期', days };
  if (days < 60) return { status: '即将过期', days };
  return { status: '有效', days };
}

function generateQualifications(empIdx: number): Qualification[] {
  const quals: Qualification[] = [];
  const baseCount = 2 + (empIdx % 4);
  const usedTypes = new Set<number>();

  for (let i = 0; i < baseCount; i++) {
    let idx = Math.floor(Math.random() * qualTemplates.length);
    while (usedTypes.has(idx)) idx = Math.floor(Math.random() * qualTemplates.length);
    usedTypes.add(idx);

    const tmpl = qualTemplates[idx];
    const issueDate = randomDate(2020 + (empIdx % 3), 18);
    const expiryDate = addMonths(issueDate, tmpl.baseMonths);
    const { status, days } = calcStatus(expiryDate);

    quals.push({
      id: `Q-${empIdx + 1}-${i + 1}`,
      name: tmpl.name,
      certificateNumber: `${['GJ', 'LD', 'DL', 'HQ', 'JT'][idx % 5]}${202000 + Math.floor(Math.random() * 999999)}`,
      issuingAuthority: tmpl.authority,
      issueDate,
      expiryDate,
      status,
      daysRemaining: days,
    });
  }
  return quals.sort((a, b) => b.daysRemaining - a.daysRemaining);
}

function generateInsurance(empIdx: number): InsurancePolicy[] {
  const insurers = ['中国人保财险', '平安保险', '太平洋保险', '中国人寿', '泰康保险'];
  const types: { type: InsurancePolicy['type']; coverage: number; premium: number }[] = [
    { type: '意外险', coverage: 2000000, premium: 1280 },
    { type: '医疗险', coverage: 500000, premium: 860 },
    { type: '工伤保险', coverage: 800000, premium: 0 },
    { type: '雇主责任险', coverage: 1500000, premium: 980 },
  ];

  return types.slice(0, empIdx % 2 === 0 ? 4 : 3).map((t, i) => {
    const effective = `2026-0${1 + (i % 6)}-01`;
    const expiry = `2027-0${1 + (i % 6)}-01`;
    const { status } = calcStatus(expiry);
    const stat: InsurancePolicy['status'] = status === '有效' ? '有效' : status === '即将过期' ? '即将到期' : '已失效';
    return {
      id: `INS-${empIdx + 1}-${i + 1}`,
      type: t.type,
      policyNumber: `${['PICC', 'PINGAN', 'CPIC', 'CHINALIFE'][i % 4]}2026${String(10000 + empIdx * 10 + i).padStart(6, '0')}`,
      insurer: insurers[(empIdx + i) % insurers.length],
      coverageAmount: t.coverage,
      premium: t.premium,
      effectiveDate: effective,
      expiryDate: expiry,
      status: stat,
    };
  });
}

const onBoardStatuses: Personnel['onBoardStatus'][] = ['在岗', '在岗', '在岗', '出海中', '出海中', '休假', '培训', '在岗', '在岗', '在岗'];

export const personnel: Personnel[] = Array.from({ length: 25 }, (_, i) => {
  const lastName = lastNames[i % lastNames.length];
  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)] + (i % 5 === 0 ? firstNames[Math.floor(Math.random() * 10)] : '');
  const fullName = lastName + firstName;
  const isFemale = [1, 3, 7, 13, 16, 21, 24].includes(i);
  const posIdx = Math.min(positions.length - 1, i < 2 ? 13 + i : Math.floor((i - 2) / 2));
  const pos = positions[posIdx];
  const team = i < 18 ? teams[i % 6] : teams[6 + (i % 4)];
  const age = 24 + Math.floor((i % 20) + Math.random() * 10);
  const joinYear = 2019 + (i % 7);
  const joinDate = `${joinYear}-${String(1 + (i % 12)).padStart(2, '0')}-${String(1 + (i % 27)).padStart(2, '0')}`;
  const bloodTypes: Personnel['bloodType'][] = ['A', 'B', 'O', 'AB'];

  return {
    id: `EMP-${String(i + 1).padStart(4, '0')}`,
    employeeCode: `OP-${String(20200 + i).padStart(5, '0')}`,
    name: fullName,
    gender: isFemale ? '女' : '男',
    age,
    position: pos,
    team,
    phone: `138${String(10000000 + i * 111111 + Math.floor(Math.random() * 99999)).padStart(8, '0')}`,
    email: `${fullName}@offshore-wind.com`,
    idCard: `320${String(100 + i % 20).padStart(3, '0')}${1985 + (i % 20)}${String((i * 3) % 12 + 1).padStart(2, '0')}${String((i * 7) % 27 + 1).padStart(2, '0')}${String(1000 + i * 7).padStart(4, '0')}`,
    joinDate,
    workYears: 2026 - joinYear,
    emergencyContact: lastNames[(i + 3) % lastNames.length] + (isFemale ? '先生' : '女士'),
    emergencyPhone: `139${String(20000000 + i * 222222 + Math.floor(Math.random() * 99999)).padStart(8, '0')}`,
    bloodType: bloodTypes[i % 4],
    medicalHistory: i % 11 === 0 ? '过敏性鼻炎' : undefined,
    qualifications: generateQualifications(i),
    insurancePolicies: generateInsurance(i),
    onBoardStatus: onBoardStatuses[i % onBoardStatuses.length],
    lastLeaveDate: i % 4 === 0 ? `2026-0${1 + (i % 5)}-${10 + (i % 18)}` : undefined,
    workLocation: locations[i % locations.length],
    remark: i === 0 ? '运维一队队长' : i === 5 ? '持有海上风电专业资质' : i === 12 ? '英语流利，可对接国外技术' : undefined,
  };
});

export default personnel;
