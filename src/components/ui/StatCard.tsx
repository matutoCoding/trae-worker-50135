import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  TrendingUp,
  TrendingDown,
  Minus,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

/* ================================================
 * 数据统计卡片组件 - StatCard
 * 用于展示关键业务指标，支持数字滚动动画、趋势指示、图标等
 * ================================================ */

/** 卡片颜色变体类型 */
export type StatCardVariant =
  | "default"       // 默认白色
  | "primary"       // 深海蓝主题
  | "secondary"     // 天蓝色
  | "success"       // 成功青色
  | "warning"       // 警告黄色
  | "danger"        // 危险红色
  | "ocean"         // 海洋渐变
  | "sky";          // 天空渐变

/** 趋势方向类型 */
export type TrendDirection = "up" | "down" | "flat";

/** 数据统计卡片组件属性 */
export interface StatCardProps {
  /** 卡片标题 */
  title: string;
  /** 统计数值 */
  value: number;
  /** 数值单位 */
  unit?: string;
  /** 数值前缀 */
  prefix?: string;
  /** 显示的小数位数 */
  decimals?: number;
  /** 是否启用数字滚动动画 */
  animated?: boolean;
  /** 动画持续时间（毫秒） */
  animationDuration?: number;
  /** 图标（lucide-react组件） */
  icon?: LucideIcon;
  /** 自定义图标节点（优先级高于icon） */
  iconNode?: ReactNode;
  /** 颜色变体 */
  variant?: StatCardVariant;
  /** 趋势变化百分比（如12.5表示+12.5%） */
  trendValue?: number;
  /** 趋势标签文本 */
  trendLabel?: string;
  /** 自定义趋势方向（不设置时自动根据trendValue判断） */
  trendDirection?: TrendDirection;
  /** 底部附加内容 */
  footer?: ReactNode;
  /** 进度条进度（0-100），设置后显示进度条 */
  progress?: number;
  /** 进度条标签 */
  progressLabel?: string;
  /** 是否显示悬浮效果 */
  hoverable?: boolean;
  /** 是否显示边框 */
  bordered?: boolean;
  /** 点击事件 */
  onClick?: () => void;
  /** 自定义额外类名 */
  className?: string;
  /** 自定义内容区域类名 */
  contentClassName?: string;
}

/* ---------- 卡片变体样式映射 ---------- */
const variantStyles: Record<
  StatCardVariant,
  {
    card: string;
    title: string;
    value: string;
    unit: string;
    iconWrapper: string;
    icon: string;
    trendUp: string;
    trendDown: string;
    trendFlat: string;
    progress: string;
  }
> = {
  default: {
    card: "bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700",
    title: "text-slate-500 dark:text-slate-400",
    value: "text-slate-900 dark:text-white",
    unit: "text-slate-500 dark:text-slate-400",
    iconWrapper: "bg-primary/10 text-primary",
    icon: "text-primary",
    trendUp: "text-success bg-success/10",
    trendDown: "text-danger bg-danger/10",
    trendFlat: "text-slate-500 bg-slate-100 dark:bg-slate-700",
    progress: "bg-primary",
  },
  primary: {
    card: "bg-primary/5 border-primary/20 dark:bg-primary/10 dark:border-primary/30",
    title: "text-primary/70",
    value: "text-primary",
    unit: "text-primary/60",
    iconWrapper: "bg-primary text-white",
    icon: "text-white",
    trendUp: "text-success bg-success/15",
    trendDown: "text-danger bg-danger/15",
    trendFlat: "text-primary/60 bg-primary/10",
    progress: "bg-primary",
  },
  secondary: {
    card: "bg-secondary/5 border-secondary/20 dark:bg-secondary/10 dark:border-secondary/30",
    title: "text-secondary/70",
    value: "text-secondary",
    unit: "text-secondary/60",
    iconWrapper: "bg-secondary text-white",
    icon: "text-white",
    trendUp: "text-success bg-success/15",
    trendDown: "text-danger bg-danger/15",
    trendFlat: "text-secondary/60 bg-secondary/10",
    progress: "bg-secondary",
  },
  success: {
    card: "bg-success/5 border-success/20 dark:bg-success/10 dark:border-success/30",
    title: "text-success/70",
    value: "text-success",
    unit: "text-success/60",
    iconWrapper: "bg-success text-white",
    icon: "text-white",
    trendUp: "text-success bg-white/60",
    trendDown: "text-danger bg-danger/15",
    trendFlat: "text-success/60 bg-success/10",
    progress: "bg-success",
  },
  warning: {
    card: "bg-warning/5 border-warning/20 dark:bg-warning/10 dark:border-warning/30",
    title: "text-warning-700 dark:text-warning/70",
    value: "text-warning-700 dark:text-warning",
    unit: "text-warning-600 dark:text-warning/60",
    iconWrapper: "bg-warning text-white",
    icon: "text-white",
    trendUp: "text-success bg-success/15",
    trendDown: "text-danger bg-danger/15",
    trendFlat: "text-warning-600 bg-warning/10",
    progress: "bg-warning",
  },
  danger: {
    card: "bg-danger/5 border-danger/20 dark:bg-danger/10 dark:border-danger/30",
    title: "text-danger/70",
    value: "text-danger",
    unit: "text-danger/60",
    iconWrapper: "bg-danger text-white",
    icon: "text-white",
    trendUp: "text-danger bg-white/60",
    trendDown: "text-success bg-success/15",
    trendFlat: "text-danger/60 bg-danger/10",
    progress: "bg-danger",
  },
  ocean: {
    card: "bg-gradient-to-br from-ocean-navy via-primary to-ocean-deep text-white border-ocean-navy/30",
    title: "text-white/70",
    value: "text-white",
    unit: "text-white/60",
    iconWrapper: "bg-white/15 text-white backdrop-blur-sm",
    icon: "text-white",
    trendUp: "text-success bg-success/20",
    trendDown: "text-danger bg-danger/20",
    trendFlat: "text-white/60 bg-white/10",
    progress: "bg-gradient-to-r from-ocean-teal to-secondary",
  },
  sky: {
    card: "bg-gradient-to-br from-ocean-sky via-ocean-teal to-secondary text-white border-secondary/30",
    title: "text-white/80",
    value: "text-white",
    unit: "text-white/70",
    iconWrapper: "bg-white/20 text-white backdrop-blur-sm",
    icon: "text-white",
    trendUp: "text-white bg-white/20",
    trendDown: "text-warning-100 bg-warning/30",
    trendFlat: "text-white/70 bg-white/15",
    progress: "bg-gradient-to-r from-white/80 to-white",
  },
};

/* ---------- 数字格式化工具 ---------- */
function formatNumber(num: number, decimals: number = 0): string {
  return num.toLocaleString("zh-CN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/* ---------- 数字滚动动画Hook ---------- */
function useCountUp(
  endValue: number,
  duration: number = 1500,
  start: boolean = true
): number {
  const [value, setValue] = useState(0);
  const startTimeRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const isStartedRef = useRef(false);

  useEffect(() => {
    if (!start || isStartedRef.current) return;

    isStartedRef.current = true;
    startTimeRef.current = null;

    const step = (timestamp: number) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const progress = Math.min((timestamp - startTimeRef.current) / duration, 1);

      // 缓动函数：easeOutCubic
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      setValue(easedProgress * endValue);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step);
      }
    };

    rafRef.current = requestAnimationFrame(step);

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [endValue, duration, start]);

  return value;
}

/**
 * 数据统计卡片组件
 *
 * @example
 * // 基础用法
 * <StatCard
 *   title="总装机容量"
 *   value={500}
 *   unit="MW"
 *   icon={Zap}
 * />
 *
 * @example
 * // 带趋势指示和动画
 * <StatCard
 *   title="月发电量"
 *   value={12580.56}
 *   unit="MWh"
 *   decimals={2}
 *   icon={Gauge}
 *   variant="success"
 *   trendValue={12.5}
 *   trendLabel="较上月"
 *   animated
 * />
 *
 * @example
 * // 渐变海洋主题+进度条
 * <StatCard
 *   title="风机可用率"
 *   value={96.8}
 *   unit="%"
 *   decimals={1}
 *   icon={Wind}
 *   variant="ocean"
 *   progress={96.8}
 *   progressLabel="目标 95%"
 *   hoverable
 * />
 */
export function StatCard({
  title,
  value,
  unit,
  prefix,
  decimals = 0,
  animated = true,
  animationDuration = 1500,
  icon: Icon,
  iconNode,
  variant = "default",
  trendValue,
  trendLabel,
  trendDirection,
  footer,
  progress,
  progressLabel,
  hoverable = true,
  bordered = true,
  onClick,
  className,
  contentClassName,
}: StatCardProps) {
  const styles = variantStyles[variant];

  // 数字滚动动画
  const displayValue = useCountUp(value, animationDuration, animated);
  const finalValue = animated ? displayValue : value;

  // 自动判断趋势方向
  const actualTrendDirection: TrendDirection =
    trendDirection ??
    (trendValue === undefined
      ? "flat"
      : trendValue > 0
      ? "up"
      : trendValue < 0
      ? "down"
      : "flat");

  // 趋势样式
  const trendStyles =
    actualTrendDirection === "up"
      ? styles.trendUp
      : actualTrendDirection === "down"
      ? styles.trendDown
      : styles.trendFlat;

  // 趋势图标
  const TrendIcon =
    actualTrendDirection === "up"
      ? TrendingUp
      : actualTrendDirection === "down"
      ? TrendingDown
      : Minus;

  return (
    <div
      className={cn(
        // 基础样式
        "relative rounded-2xl p-5 overflow-hidden transition-all duration-300",
        // 边框
        bordered && "border",
        // 变体样式
        styles.card,
        // 悬浮效果
        hoverable && "card-hover",
        // 可点击样式
        onClick && "cursor-pointer",
        // 自定义类名
        className
      )}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {/* 顶部区域：标题 + 图标 */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1 min-w-0">
          <p
            className={cn(
              "text-sm font-medium mb-1 truncate",
              styles.title
            )}
          >
            {title}
          </p>
        </div>

        {/* 图标区域 */}
        {(Icon || iconNode) && (
          <div
            className={cn(
              "flex items-center justify-center w-11 h-11 rounded-xl shrink-0 ml-3 transition-transform duration-300",
              styles.iconWrapper,
              hoverable && "group-hover:scale-110"
            )}
          >
            {iconNode ? (
              iconNode
            ) : Icon ? (
              <Icon className={cn("w-5 h-5", styles.icon)} />
            ) : null}
          </div>
        )}
      </div>

      {/* 中部区域：数值 */}
      <div className={cn("mb-3", contentClassName)}>
        <div className="flex items-baseline gap-1">
          {prefix && (
            <span
              className={cn(
                "text-lg font-medium",
                styles.unit
              )}
            >
              {prefix}
            </span>
          )}
          <span
            className={cn(
              "font-display font-bold tracking-tight tabular-nums",
              "text-3xl md:text-4xl",
              animated && "number-scroll",
              styles.value
            )}
          >
            {formatNumber(finalValue, decimals)}
          </span>
          {unit && (
            <span
              className={cn(
                "text-base font-medium ml-1",
                styles.unit
              )}
            >
              {unit}
            </span>
          )}
        </div>
      </div>

      {/* 趋势指示区域 */}
      {trendValue !== undefined && (
        <div className="flex items-center gap-2 mb-3">
          <span
            className={cn(
              "inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-semibold",
              trendStyles
            )}
          >
            <TrendIcon className="w-3.5 h-3.5" />
            <span>
              {actualTrendDirection === "flat"
                ? "持平"
                : `${actualTrendDirection === "up" ? "+" : ""}${Math.abs(trendValue).toFixed(1)}%`}
            </span>
          </span>
          {trendLabel && (
            <span className={cn("text-xs", styles.title)}>
              {trendLabel}
            </span>
          )}
        </div>
      )}

      {/* 进度条区域 */}
      {progress !== undefined && (
        <div className="mb-3">
          <div className="flex items-center justify-between mb-1.5">
            {progressLabel && (
              <span className={cn("text-xs", styles.title)}>
                {progressLabel}
              </span>
            )}
            <span className={cn("text-xs font-medium", styles.value)}>
              {progress.toFixed(1)}%
            </span>
          </div>
          <div
            className={cn(
              "h-2 rounded-full overflow-hidden",
              variant === "ocean" || variant === "sky"
                ? "bg-white/15"
                : "bg-slate-100 dark:bg-slate-700/50"
            )}
          >
            <div
              className={cn(
                "h-full rounded-full transition-all duration-1000 ease-out",
                styles.progress
              )}
              style={{
                width: `${Math.min(Math.max(progress, 0), 100)}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* 底部附加内容 */}
      {footer && (
        <div
          className={cn(
            "pt-3 mt-2 border-t border-dashed",
            variant === "ocean" || variant === "sky"
              ? "border-white/20"
              : "border-slate-100 dark:border-slate-700"
          )}
        >
          {footer}
        </div>
      )}

      {/* 装饰性背景元素 */}
      {(variant === "ocean" || variant === "sky") && (
        <div className="absolute -right-8 -bottom-8 w-32 h-32 rounded-full bg-white/5 pointer-events-none" />
      )}
    </div>
  );
}

/* ================================================
 * 数据统计卡片组 - StatCardGroup
 * 用于展示一组相关的统计卡片，支持响应式布局
 * ================================================ */

export interface StatCardGroupProps {
  children: ReactNode;
  /** 列数配置 */
  columns?: 1 | 2 | 3 | 4 | 6 | 7;
  /** 卡片间距 */
  gap?: "sm" | "md" | "lg";
  /** 自定义类名 */
  className?: string;
}

/**
 * 数据统计卡片组组件
 *
 * @example
 * <StatCardGroup columns={4}>
 *   <StatCard title="..." value={...} />
 *   <StatCard title="..." value={...} />
 *   ...
 * </StatCardGroup>
 */
export function StatCardGroup({
  children,
  columns = 4,
  gap = "md",
  className,
}: StatCardGroupProps) {
  const gapMap = {
    sm: "gap-3",
    md: "gap-4",
    lg: "gap-6",
  };

  const columnsMap: Record<NonNullable<StatCardGroupProps["columns"]>, string> = {
    1: "grid-cols-1",
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
    6: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6",
    7: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7",
  };

  return (
    <div
      className={cn(
        "grid w-full",
        columnsMap[columns],
        gapMap[gap],
        className
      )}
    >
      {children}
    </div>
  );
}

export default StatCard;
