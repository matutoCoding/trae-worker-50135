import { useState, type ComponentType } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  Home,
  Wind,
  ClipboardList,
  Wrench,
  Ship,
  Package,
  Users,
  Gauge,
  ChevronLeft,
  ChevronRight,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

/* ================================================
 * 左侧导航栏组件 - Sidebar
 * 深色海洋风格背景，包含首页+7个功能页面导航项
 * ================================================ */

/** 导航菜单项配置 */
export interface NavItem {
  /** 唯一标识 */
  id: string;
  /** 显示标签 */
  label: string;
  /** 路由路径 */
  path: string;
  /** 图标组件 */
  icon: LucideIcon | ComponentType<{ className?: string }>;
  /** 角标数字/文本 */
  badge?: number | string;
  /** 角标颜色 */
  badgeVariant?: "primary" | "success" | "warning" | "danger";
  /** 是否禁用 */
  disabled?: boolean;
}

/** 侧边栏组件属性 */
export interface SidebarProps {
  /** 是否默认展开 */
  defaultCollapsed?: boolean;
  /** 是否允许折叠 */
  collapsible?: boolean;
  /** 自定义额外类名 */
  className?: string;
  /** 自定义菜单项（不提供则使用默认菜单） */
  menuItems?: NavItem[];
}

/* ---------- 默认导航菜单配置 ---------- */
/** 默认导航菜单项：首页 + 7个功能页面 */
const DEFAULT_MENU_ITEMS: NavItem[] = [
  {
    id: "home",
    label: "首页概览",
    path: "/",
    icon: Home,
  },
  {
    id: "turbines",
    label: "风机管理",
    path: "/turbines",
    icon: Wind,
    badge: 3,
    badgeVariant: "warning",
  },
  {
    id: "inspections",
    label: "巡检任务",
    path: "/inspections",
    icon: ClipboardList,
    badge: 12,
    badgeVariant: "primary",
  },
  {
    id: "workorders",
    label: "工单管理",
    path: "/workorders",
    icon: Wrench,
    badge: 5,
    badgeVariant: "danger",
  },
  {
    id: "sailing",
    label: "航行调度",
    path: "/sailing",
    icon: Ship,
  },
  {
    id: "spareparts",
    label: "备件仓库",
    path: "/spareparts",
    icon: Package,
    badge: "缺货",
    badgeVariant: "warning",
  },
  {
    id: "personnel",
    label: "人员管理",
    path: "/personnel",
    icon: Users,
  },
  {
    id: "generation",
    label: "发电统计",
    path: "/generation",
    icon: Gauge,
  },
];

/** 角标颜色映射 */
const badgeVariantStyles: Record<
  NonNullable<NavItem["badgeVariant"]>,
  string
> = {
  primary: "bg-secondary text-white",
  success: "bg-success text-white",
  warning: "bg-warning text-white",
  danger: "bg-danger text-white",
};

/**
 * 左侧导航栏组件
 *
 * 功能特性：
 * - 深色海洋风格渐变背景
 * - 支持折叠/展开（带动画）
 * - 8个导航项（首页 + 7个功能页面）
 * - 自动高亮当前路由
 * - 支持导航项角标提示
 * - 使用 lucide-react 图标库
 *
 * @example
 * // 基础用法
 * <Sidebar />
 *
 * @example
 * // 默认折叠
 * <Sidebar defaultCollapsed />
 */
export function Sidebar({
  defaultCollapsed = false,
  collapsible = true,
  className,
  menuItems = DEFAULT_MENU_ITEMS,
}: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);
  const location = useLocation();

  /** 切换折叠状态 */
  const toggleCollapsed = () => {
    if (collapsible) {
      setIsCollapsed(!isCollapsed);
    }
  };

  return (
    <aside
      className={cn(
        // 基础定位与尺寸
        "relative h-full flex flex-col shrink-0",
        // 宽度：展开260px，折叠80px（含过渡动画）
        isCollapsed ? "w-20" : "w-64",
        "transition-all duration-300 ease-in-out",
        // 深色海洋渐变背景
        "bg-gradient-to-b from-ocean-navy via-primary-700 to-ocean-deep",
        // 右侧阴影分隔
        "shadow-[4px_0_24px_rgba(2,48,71,0.3)]",
        // 自定义类名
        className
      )}
    >
      {/* 顶部装饰渐变 */}
      <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-ocean-teal/20 to-transparent pointer-events-none" />
      <div className="absolute top-20 right-0 w-40 h-40 rounded-full bg-secondary/5 blur-3xl pointer-events-none" />

      {/* ========== Logo区域 ========== */}
      <div
        className={cn(
          "relative z-10 flex items-center h-20 px-5 border-b border-white/10",
          isCollapsed ? "justify-center px-2" : "justify-between"
        )}
      >
        {/* Logo内容 */}
        <div
          className={cn(
            "flex items-center gap-3 overflow-hidden",
            isCollapsed && "flex-col gap-1"
          )}
        >
          {/* Logo图标 */}
          <div className="relative shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-ocean-teal to-secondary flex items-center justify-center shadow-lg shadow-secondary/30">
              <Wind className="w-6 h-6 text-white animate-spin-slow" />
            </div>
            {/* 状态指示点 */}
            <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-success border-2 border-ocean-navy animate-blink-dot" />
          </div>

          {/* Logo文字（展开时显示） */}
          {!isCollapsed && (
            <div className="flex flex-col min-w-0 animate-fade-in-left">
              <span className="font-display font-bold text-lg text-white tracking-wide truncate">
                海风运维
              </span>
              <span className="text-[10px] text-ocean-sky/70 font-medium tracking-widest uppercase truncate">
                Offshore OMS
              </span>
            </div>
          )}
        </div>
      </div>

      {/* ========== 导航菜单区域 ========== */}
      <nav className="relative z-10 flex-1 overflow-y-auto overflow-x-hidden py-4 no-scrollbar">
        <ul className="flex flex-col gap-1.5 px-3">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            const isActive =
              item.path === "/"
                ? location.pathname === "/"
                : location.pathname.startsWith(item.path);

            return (
              <li
                key={item.id}
                style={{ animationDelay: `${index * 50}ms` }}
                className={cn(
                  "animate-fade-in-up",
                  item.disabled && "opacity-50 pointer-events-none"
                )}
              >
                <NavLink
                  to={item.path}
                  className={({ isPending }) =>
                    cn(
                      // 基础样式
                      "group relative flex items-center gap-3 rounded-xl px-3.5 py-3",
                      "transition-all duration-250 ease-out",
                      "text-white/70 hover:text-white",
                      // 折叠时居中
                      isCollapsed && "justify-center px-2",
                      // 激活态样式
                      (isActive || isPending) && [
                        "text-white",
                        "bg-gradient-to-r from-secondary/30 via-ocean-teal/20 to-transparent",
                        "shadow-[inset_3px_0_0_0_var(--color-ocean-teal)]",
                      ],
                      // 悬浮样式
                      !isActive &&
                        !isPending &&
                        "hover:bg-white/10"
                    )
                  }
                  title={isCollapsed ? item.label : undefined}
                >
                  {/* 左侧激活态装饰条（非折叠时） */}
                  {!isCollapsed && isActive && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full bg-gradient-to-b from-ocean-teal to-secondary shadow-[0_0_12px_var(--color-ocean-teal)]" />
                  )}

                  {/* 图标 */}
                  <div
                    className={cn(
                      "relative shrink-0 transition-transform duration-200",
                      isActive ? "scale-110" : "group-hover:scale-105"
                    )}
                  >
                    <Icon
                      className={cn(
                        "w-5 h-5",
                        isActive
                          ? "text-ocean-teal drop-shadow-[0_0_8px_rgba(46,196,182,0.6)]"
                          : "text-white/80 group-hover:text-white"
                      )}
                    />
                  </div>

                  {/* 菜单文本（展开时显示） */}
                  {!isCollapsed && (
                    <span
                      className={cn(
                        "flex-1 text-sm font-medium min-w-0 truncate",
                        isActive && "tracking-wide"
                      )}
                    >
                      {item.label}
                    </span>
                  )}

                  {/* 角标提示 */}
                  {item.badge !== undefined && !item.disabled && (
                    <span
                      className={cn(
                        // 基础样式
                        "inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full",
                        "text-[10px] font-bold leading-none",
                        // 颜色变体
                        badgeVariantStyles[item.badgeVariant ?? "primary"],
                        // 折叠时调整位置
                        isCollapsed &&
                          "absolute -top-1 -right-1 shadow-lg",
                        // 激活态特殊效果
                        isActive && "shadow-md animate-pulse"
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              </li>
            );
          })}
        </ul>

        {/* 菜单分组标签（展开时显示） */}
        {!isCollapsed && (
          <div className="mt-6 mb-2 px-6">
            <div className="divider mb-4" />
            <p className="text-[10px] text-white/30 font-semibold uppercase tracking-widest">
              系统版本 v2.1.0
            </p>
          </div>
        )}
      </nav>

      {/* ========== 底部区域：折叠按钮 ========== */}
      {collapsible && (
        <div className="relative z-10 border-t border-white/10 p-3">
          <button
            onClick={toggleCollapsed}
            className={cn(
              // 基础样式
              "w-full flex items-center justify-center gap-2 rounded-xl",
              "px-3 py-2.5 text-white/60 hover:text-white",
              "bg-white/5 hover:bg-white/10 backdrop-blur-sm",
              "border border-white/10 hover:border-white/20",
              "transition-all duration-200 active:scale-95"
            )}
            title={isCollapsed ? "展开侧边栏" : "折叠侧边栏"}
          >
            {isCollapsed ? (
              <ChevronRight className="w-5 h-5" />
            ) : (
              <>
                <ChevronLeft className="w-5 h-5" />
                <span className="text-xs font-medium">收起菜单</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* 底部海洋装饰 */}
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-ocean-deep/80 to-transparent pointer-events-none" />
    </aside>
  );
}

export default Sidebar;
