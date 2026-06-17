import { cn } from "@/lib/utils";

/* ================================================
 * 状态标签组件 - StatusBadge
 * 用于展示各种业务实体的状态，支持多种颜色变体
 * ================================================ */

/** 状态标签变体类型 */
export type StatusBadgeVariant =
  | "primary"        // 主色 - 蓝色系
  | "secondary"      // 次色 - 天蓝色
  | "success"        // 成功 - 青色
  | "warning"        // 警告 - 黄色
  | "danger"         // 危险 - 红色
  | "info"           // 信息 - 灰色
  | "neutral"        // 中性 - 灰蓝色
  | "running"        // 运行中 - 绿色
  | "stopped"        // 已停止 - 暗红色
  | "maintenance"    // 维护中 - 橙色
  | "fault"          // 故障 - 红色闪烁
  | "offline"        // 离线 - 灰色
  | "pending"        // 待处理 - 橙黄色
  | "approved"       // 已批准 - 绿色
  | "completed"      // 已完成 - 深青色
  | "in_progress"    // 进行中 - 蓝色动态
  | "cancelled";     // 已取消 - 灰色

/** 状态标签尺寸 */
export type StatusBadgeSize = "sm" | "md" | "lg";

/** 状态标签组件属性 */
export interface StatusBadgeProps {
  /** 显示的状态文本 */
  children: React.ReactNode;
  /** 颜色变体 */
  variant?: StatusBadgeVariant;
  /** 尺寸大小 */
  size?: StatusBadgeSize;
  /** 是否显示状态圆点指示器 */
  withDot?: boolean;
  /** 是否显示脉冲效果（仅部分变体支持） */
  pulse?: boolean;
  /** 是否显示边框 */
  outlined?: boolean;
  /** 自定义额外类名 */
  className?: string;
  /** 点击事件 */
  onClick?: () => void;
}

/* ---------- 变体样式映射表 ---------- */
const variantStyles: Record<StatusBadgeVariant, { base: string; dot: string }> = {
  /* 基础色板变体 */
  primary: {
    base: "bg-primary/10 text-primary border-primary/20",
    dot: "bg-primary",
  },
  secondary: {
    base: "bg-secondary/10 text-secondary border-secondary/20",
    dot: "bg-secondary",
  },
  success: {
    base: "bg-success/10 text-success border-success/20",
    dot: "bg-success",
  },
  warning: {
    base: "bg-warning/10 text-warning-700 border-warning/30",
    dot: "bg-warning",
  },
  danger: {
    base: "bg-danger/10 text-danger border-danger/20",
    dot: "bg-danger",
  },
  info: {
    base: "bg-slate-100 text-slate-600 border-slate-200",
    dot: "bg-slate-400",
  },
  neutral: {
    base: "bg-slate-500/10 text-slate-600 border-slate-500/20",
    dot: "bg-slate-500",
  },

  /* 风机运行状态变体 */
  running: {
    base: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
  },
  stopped: {
    base: "bg-rose-50 text-rose-700 border-rose-200",
    dot: "bg-rose-500",
  },
  maintenance: {
    base: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
  },
  fault: {
    base: "bg-red-50 text-red-700 border-red-200",
    dot: "bg-red-500",
  },
  offline: {
    base: "bg-gray-100 text-gray-500 border-gray-200",
    dot: "bg-gray-400",
  },

  /* 任务/工单流程状态变体 */
  pending: {
    base: "bg-orange-50 text-orange-700 border-orange-200",
    dot: "bg-orange-500",
  },
  approved: {
    base: "bg-green-50 text-green-700 border-green-200",
    dot: "bg-green-500",
  },
  completed: {
    base: "bg-teal-50 text-teal-700 border-teal-200",
    dot: "bg-teal-500",
  },
  in_progress: {
    base: "bg-blue-50 text-blue-700 border-blue-200",
    dot: "bg-blue-500",
  },
  cancelled: {
    base: "bg-slate-50 text-slate-500 border-slate-200 line-through",
    dot: "bg-slate-400",
  },
};

/* ---------- 尺寸样式映射表 ---------- */
const sizeStyles: Record<StatusBadgeSize, { container: string; dot: string; text: string }> = {
  sm: {
    container: "px-1.5 py-0.5 text-[10px] gap-1",
    dot: "w-1.5 h-1.5",
    text: "",
  },
  md: {
    container: "px-2.5 py-1 text-xs gap-1.5",
    dot: "w-2 h-2",
    text: "",
  },
  lg: {
    container: "px-3 py-1.5 text-sm gap-2",
    dot: "w-2.5 h-2.5",
    text: "font-medium",
  },
};

/**
 * 状态标签组件
 *
 * @example
 * // 基础用法
 * <StatusBadge variant="success">正常运行</StatusBadge>
 *
 * @example
 * // 带圆点指示器和脉冲效果
 * <StatusBadge variant="running" withDot pulse>运行中</StatusBadge>
 *
 * @example
 * // 大尺寸+边框样式
 * <StatusBadge variant="warning" size="lg" outlined>待处理</StatusBadge>
 */
export function StatusBadge({
  children,
  variant = "primary",
  size = "md",
  withDot = false,
  pulse = false,
  outlined = false,
  className,
  onClick,
}: StatusBadgeProps) {
  const styles = variantStyles[variant];
  const sizes = sizeStyles[size];

  return (
    <span
      className={cn(
        // 基础样式
        "inline-flex items-center rounded-full font-medium border transition-all duration-200",
        // 变体样式
        styles.base,
        // 尺寸样式
        sizes.container,
        sizes.text,
        // 边框模式调整
        outlined && "bg-transparent border-2",
        // 可点击样式
        onClick && "cursor-pointer hover:opacity-80 active:scale-95",
        // 自定义类名
        className
      )}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {/* 状态圆点指示器 */}
      {withDot && (
        <span
          className={cn(
            // 基础圆点样式
            "inline-block rounded-full shrink-0",
            // 圆点颜色
            styles.dot,
            // 圆点尺寸
            sizes.dot,
            // 脉冲动画效果（运行中/进行中/故障状态）
            pulse &&
              (variant === "running" ||
                variant === "in_progress" ||
                variant === "fault") &&
              "animate-blink-dot"
          )}
        />
      )}

      {/* 状态文本 */}
      <span className="whitespace-nowrap">{children}</span>
    </span>
  );
}

/* ================================================
 * 状态标签预设 - 常用业务状态快捷方式
 * ================================================ */

/** 风机状态标签预设属性 */
export interface TurbineStatusBadgeProps {
  status: "running" | "stopped" | "idle" | "maintenance" | "fault" | "offline";
  size?: StatusBadgeSize;
  withDot?: boolean;
  pulse?: boolean;
  className?: string;
}

/**
 * 风机状态标签预设
 * 根据风机状态自动匹配对应的标签样式和中文文本
 */
export function TurbineStatusBadge({
  status,
  size = "md",
  withDot = true,
  pulse = true,
  className,
}: TurbineStatusBadgeProps) {
  const statusMap: Record<TurbineStatusBadgeProps["status"], { variant: StatusBadgeVariant; label: string }> = {
    running: { variant: "running", label: "运行中" },
    stopped: { variant: "stopped", label: "已停机" },
    idle: { variant: "info", label: "待机" },
    maintenance: { variant: "maintenance", label: "维护中" },
    fault: { variant: "fault", label: "故障" },
    offline: { variant: "offline", label: "离线" },
  };

  const config = statusMap[status];

  return (
    <StatusBadge
      variant={config.variant}
      size={size}
      withDot={withDot}
      pulse={pulse && (status === "running" || status === "fault")}
      className={className}
    >
      {config.label}
    </StatusBadge>
  );
}

/** 工单状态标签预设属性 */
export interface WorkOrderStatusBadgeProps {
  status:
    | "created"
    | "assigned"
    | "accepted"
    | "in_progress"
    | "pending_parts"
    | "on_hold"
    | "completed"
    | "verified"
    | "closed"
    | "cancelled";
  size?: StatusBadgeSize;
  withDot?: boolean;
  className?: string;
}

/**
 * 工单状态标签预设
 * 根据工单状态自动匹配对应的标签样式和中文文本
 */
export function WorkOrderStatusBadge({
  status,
  size = "md",
  withDot = false,
  className,
}: WorkOrderStatusBadgeProps) {
  const statusMap: Record<WorkOrderStatusBadgeProps["status"], { variant: StatusBadgeVariant; label: string }> = {
    created: { variant: "info", label: "新建" },
    assigned: { variant: "primary", label: "已分配" },
    accepted: { variant: "secondary", label: "已接收" },
    in_progress: { variant: "in_progress", label: "处理中" },
    pending_parts: { variant: "pending", label: "待备件" },
    on_hold: { variant: "warning", label: "暂停" },
    completed: { variant: "completed", label: "已完成" },
    verified: { variant: "success", label: "已验证" },
    closed: { variant: "neutral", label: "已关闭" },
    cancelled: { variant: "cancelled", label: "已取消" },
  };

  const config = statusMap[status];

  return (
    <StatusBadge
      variant={config.variant}
      size={size}
      withDot={withDot}
      pulse={status === "in_progress"}
      className={className}
    >
      {config.label}
    </StatusBadge>
  );
}

/** 优先级标签预设属性 */
export interface PriorityBadgeProps {
  priority: "low" | "medium" | "high" | "critical";
  size?: StatusBadgeSize;
  withDot?: boolean;
  pulse?: boolean;
  className?: string;
}

/**
 * 优先级标签预设
 * 根据优先级自动匹配对应的标签样式和中文文本
 */
export function PriorityBadge({
  priority,
  size = "md",
  withDot = true,
  pulse,
  className,
}: PriorityBadgeProps) {
  const priorityMap: Record<PriorityBadgeProps["priority"], { variant: StatusBadgeVariant; label: string }> = {
    low: { variant: "info", label: "低" },
    medium: { variant: "secondary", label: "中" },
    high: { variant: "warning", label: "高" },
    critical: { variant: "danger", label: "紧急" },
  };

  const config = priorityMap[priority];
  const usePulse = pulse ?? priority === "critical";

  return (
    <StatusBadge
      variant={config.variant}
      size={size}
      withDot={withDot}
      pulse={usePulse}
      className={className}
    >
      {config.label}
    </StatusBadge>
  );
}

export default StatusBadge;
