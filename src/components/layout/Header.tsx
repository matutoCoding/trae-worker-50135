import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Search,
  Bell,
  ChevronRight,
  Menu,
  Moon,
  Sun,
  Settings,
  LogOut,
  User,
  MessageSquare,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  Wind,
  Wrench,
  Users,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { BreadcrumbItem, Notification, ID } from "@/types";

/* ================================================
 * 顶部导航栏组件 - Header
 * 包含面包屑、全局搜索、通知中心、用户头像菜单
 * ================================================ */

/** 顶部导航栏组件属性 */
export interface HeaderProps {
  /** 自定义面包屑数据（不提供则根据路由自动生成） */
  breadcrumbs?: BreadcrumbItem[];
  /** 当前用户显示名称 */
  userName?: string;
  /** 当前用户头像URL */
  userAvatar?: string;
  /** 用户角色标签 */
  userRole?: string;
  /** 侧边栏菜单切换按钮点击事件（移动端用） */
  onToggleSidebar?: () => void;
  /** 自定义额外类名 */
  className?: string;
}

/* ---------- 路径到面包屑的映射表 ---------- */
const PATH_BREADCRUMB_MAP: Record<string, BreadcrumbItem[]> = {
  "/": [{ label: "首页概览" }],
  "/turbines": [
    { label: "首页", path: "/" },
    { label: "风机管理" },
  ],
  "/inspections": [
    { label: "首页", path: "/" },
    { label: "巡检任务" },
  ],
  "/workorders": [
    { label: "首页", path: "/" },
    { label: "工单管理" },
  ],
  "/sailing": [
    { label: "首页", path: "/" },
    { label: "航行调度" },
  ],
  "/spareparts": [
    { label: "首页", path: "/" },
    { label: "备件仓库" },
  ],
  "/personnel": [
    { label: "首页", path: "/" },
    { label: "人员管理" },
  ],
  "/generation": [
    { label: "首页", path: "/" },
    { label: "发电统计" },
  ],
};

/* ---------- 模拟通知数据 ---------- */
const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: 1,
    type: "warning",
    title: "风机 WT-003 告警",
    content: "齿轮箱温度异常升高，当前温度 78°C",
    relatedType: "turbine",
    relatedId: "WT-003",
    isRead: false,
    createdAt: "2026-06-17 14:32:00",
  },
  {
    id: 2,
    type: "error",
    title: "工单紧急提醒",
    content: "工单 WO-20260617-008 即将超时，请尽快处理",
    relatedType: "workorder",
    relatedId: "WO-20260617-008",
    isRead: false,
    createdAt: "2026-06-17 13:15:00",
  },
  {
    id: 3,
    type: "success",
    title: "航行计划已批准",
    content: "「海巡1号-日常运维」航行计划已通过审批",
    relatedType: "sailing",
    relatedId: "SP-20260618-001",
    isRead: false,
    createdAt: "2026-06-17 11:45:00",
  },
  {
    id: 4,
    type: "info",
    title: "备件库存预警",
    content: "齿轮箱润滑油库存低于安全阈值，请及时采购",
    relatedType: "sparepart",
    isRead: true,
    createdAt: "2026-06-17 10:20:00",
  },
  {
    id: 5,
    type: "system",
    title: "系统维护通知",
    content: "系统将于 6月18日 22:00-23:00 进行例行维护",
    isRead: true,
    createdAt: "2026-06-16 18:00:00",
  },
];

/* ---------- 通知类型图标映射 ---------- */
const notificationIconMap: Record<Notification["type"], LucideIcon> = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  error: AlertTriangle,
  system: Settings,
};

/* ---------- 通知类型样式映射 ---------- */
const notificationStyleMap: Record<Notification["type"], string> = {
  info: "bg-secondary/10 text-secondary",
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  error: "bg-danger/10 text-danger",
  system: "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300",
};

/**
 * 顶部导航栏组件
 *
 * 功能特性：
 * - 面包屑导航（根据路由自动生成）
 * - 全局搜索框（带下拉建议）
 * - 通知中心（未读数量角标）
 * - 主题切换（亮色/深色模式）
 * - 用户头像菜单（个人中心/设置/退出）
 *
 * @example
 * // 基础用法
 * <Header />
 *
 * @example
 * // 自定义用户信息
 * <Header
 *   userName="张工"
 *   userRole="运维工程师"
 *   onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
 * />
 */
export function Header({
  breadcrumbs,
  userName = "张工程师",
  userAvatar,
  userRole = "运维管理员",
  onToggleSidebar,
  className,
}: HeaderProps) {
  const location = useLocation();

  // 主题状态
  const [isDark, setIsDark] = useState(false);

  // 搜索框状态
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchValue, setSearchValue] = useState("");

  // 通知面板状态
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);

  // 用户菜单状态
  const [showUserMenu, setShowUserMenu] = useState(false);

  // 外部点击关闭下拉
  const searchRef = useRef<HTMLDivElement>(null);
  const notifyRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
      if (notifyRef.current && !notifyRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // 根据路由生成面包屑
  const currentBreadcrumbs = breadcrumbs ?? PATH_BREADCRUMB_MAP[location.pathname] ?? [
    { label: "首页", path: "/" },
    { label: "当前页面" },
  ];

  // 未读通知数量
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  // 主题切换
  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle("dark", !isDark);
  };

  // 标记所有通知已读
  const markAllAsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, isRead: true })));
  };

  // 标记单条通知已读
  const markAsRead = (id: ID) => {
    setNotifications(
      notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  // 格式化时间（相对时间）
  const formatRelativeTime = (timeStr: string) => {
    const diff = Date.now() - new Date(timeStr).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "刚刚";
    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return `${hours}小时前`;
    return `${days}天前`;
  };

  return (
    <header
      className={cn(
        // 基础布局
        "relative h-20 flex items-center",
        "px-4 md:px-6 lg:px-8",
        // 玻璃态背景
        "bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl",
        // 底部边框
        "border-b border-slate-100 dark:border-slate-700",
        // 阴影
        "shadow-[0_1px_0_rgba(2,48,71,0.04)]",
        // 层级
        "z-30",
        className
      )}
    >
      {/* ========== 左侧区域：面包屑 + 移动端菜单 ========== */}
      <div className="flex items-center gap-4 flex-1 min-w-0">
        {/* 移动端菜单按钮 */}
        {onToggleSidebar && (
          <button
            onClick={onToggleSidebar}
            className="lg:hidden p-2 rounded-lg text-slate-500 hover:text-primary hover:bg-primary/5 transition-colors"
            aria-label="切换菜单"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        {/* 面包屑导航 */}
        <nav aria-label="面包屑" className="min-w-0">
          <ol className="flex items-center gap-2 text-sm">
            {currentBreadcrumbs.map((item, index) => {
              const isLast = index === currentBreadcrumbs.length - 1;
              return (
                <li key={index} className="flex items-center gap-2 min-w-0">
                  {index > 0 && (
                    <ChevronRight className="w-4 h-4 text-slate-300 dark:text-slate-600 shrink-0" />
                  )}

                  {item.path && !isLast ? (
                    <Link
                      to={item.path}
                      className="text-slate-400 hover:text-primary transition-colors truncate"
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <span
                      className={cn(
                        "font-medium truncate",
                        isLast
                          ? "text-slate-800 dark:text-slate-100"
                          : "text-slate-500 dark:text-slate-400"
                      )}
                    >
                      {item.label}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </nav>
      </div>

      {/* ========== 中间区域：搜索框 ========== */}
      <div ref={searchRef} className="hidden md:block relative mx-8 w-80 max-w-md">
        <div
          className={cn(
            "relative transition-all duration-200",
            searchFocused && "scale-[1.02]"
          )}
        >
          {/* 搜索图标 */}
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400 pointer-events-none" />

          <input
            type="text"
            placeholder="搜索风机、工单、人员..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            className={cn(
              // 基础样式
              "w-full pl-11 pr-4 py-2.5 rounded-xl text-sm",
              "bg-slate-50 dark:bg-slate-700/50",
              "border border-transparent",
              "text-slate-700 dark:text-slate-200 placeholder:text-slate-400",
              // 聚焦样式
              "focus:outline-none",
              searchFocused && [
                "bg-white dark:bg-slate-700",
                "border-secondary/50 shadow-[0_0_0_4px_rgba(62,146,204,0.1)]",
              ],
              "transition-all duration-200"
            )}
          />

          {/* 快捷键提示 */}
          {!searchFocused && !searchValue && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
              <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-[10px] font-medium text-slate-500">
                Ctrl K
              </kbd>
            </div>
          )}
        </div>

        {/* 搜索下拉建议 */}
        {searchFocused && (
          <div className="absolute top-full left-0 right-0 mt-2 p-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 shadow-ocean-lg animate-fade-in-up">
            {searchValue ? (
              <div className="py-4 text-center text-sm text-slate-400">
                正在搜索「{searchValue}」...
              </div>
            ) : (
              <div className="space-y-1">
                <p className="px-3 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wide">
                  快捷访问
                </p>
                {[
                  { icon: Wind, label: "WT-001 风机详情", desc: "状态：运行中" },
                  { icon: Wrench, label: "WO-20260617-008 工单", desc: "待处理 · 紧急" },
                  { icon: Users, label: "李工 人员档案", desc: "运维技师 · 在岗" },
                ].map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={i}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 text-left transition-colors"
                    >
                      <Icon className="w-4 h-4 text-secondary shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">
                          {item.label}
                        </p>
                        <p className="text-xs text-slate-400 truncate">
                          {item.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ========== 右侧区域：功能按钮 ========== */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* 移动端搜索按钮 */}
        <button
          className="md:hidden p-2 rounded-lg text-slate-500 hover:text-primary hover:bg-primary/5 transition-colors"
          aria-label="搜索"
        >
          <Search className="w-5 h-5" />
        </button>

        {/* 主题切换按钮 */}
        <button
          onClick={toggleTheme}
          className="p-2.5 rounded-xl text-slate-500 hover:text-primary hover:bg-primary/5 dark:text-slate-400 dark:hover:text-secondary dark:hover:bg-secondary/10 transition-all"
          aria-label={isDark ? "切换到亮色模式" : "切换到深色模式"}
        >
          {isDark ? (
            <Sun className="w-5 h-5" />
          ) : (
            <Moon className="w-5 h-5" />
          )}
        </button>

        {/* 消息按钮 */}
        <button
          className="relative p-2.5 rounded-xl text-slate-500 hover:text-primary hover:bg-primary/5 dark:text-slate-400 dark:hover:text-secondary dark:hover:bg-secondary/10 transition-all"
          aria-label="消息"
        >
          <MessageSquare className="w-5 h-5" />
        </button>

        {/* 通知中心按钮 */}
        <div ref={notifyRef} className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className={cn(
              "relative p-2.5 rounded-xl transition-all",
              "text-slate-500 hover:text-primary hover:bg-primary/5 dark:text-slate-400 dark:hover:text-secondary dark:hover:bg-secondary/10",
              showNotifications && "bg-primary/10 text-primary dark:bg-secondary/10 dark:text-secondary"
            )}
            aria-label="通知"
          >
            <Bell className="w-5 h-5" />

            {/* 未读数量角标 */}
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-danger text-white text-[10px] font-bold shadow-lg shadow-danger/30 animate-pulse">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {/* 通知下拉面板 */}
          {showNotifications && (
            <div className="absolute right-0 top-full mt-2 w-[380px] max-w-[92vw] rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 shadow-ocean-xl overflow-hidden animate-fade-in-up">
              {/* 面板头部 */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-700">
                <div>
                  <h3 className="font-semibold text-slate-800 dark:text-slate-100">
                    通知中心
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {unreadCount} 条未读消息
                  </p>
                </div>
                <button
                  onClick={markAllAsRead}
                  className="text-xs font-medium text-secondary hover:text-primary transition-colors"
                >
                  全部已读
                </button>
              </div>

              {/* 通知列表 */}
              <div className="max-h-[400px] overflow-y-auto no-scrollbar">
                {notifications.length === 0 ? (
                  <div className="py-12 text-center">
                    <Bell className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                    <p className="text-sm text-slate-400">暂无通知</p>
                  </div>
                ) : (
                  <ul className="divide-y divide-slate-50 dark:divide-slate-700/50">
                    {notifications.map((notification) => {
                      const Icon = notificationIconMap[notification.type];
                      return (
                        <li
                          key={notification.id}
                          onClick={() => markAsRead(notification.id)}
                          className={cn(
                            "flex gap-3 px-5 py-4 cursor-pointer transition-colors",
                            "hover:bg-slate-50 dark:hover:bg-slate-700/30",
                            !notification.isRead && "bg-primary/[0.02] dark:bg-secondary/[0.05]"
                          )}
                        >
                          {/* 图标 */}
                          <div
                            className={cn(
                              "shrink-0 w-9 h-9 rounded-xl flex items-center justify-center",
                              notificationStyleMap[notification.type]
                            )}
                          >
                            <Icon className="w-4.5 h-4.5" />
                          </div>

                          {/* 内容 */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <p
                                className={cn(
                                  "text-sm font-medium truncate",
                                  notification.isRead
                                    ? "text-slate-600 dark:text-slate-300"
                                    : "text-slate-800 dark:text-slate-100"
                                )}
                              >
                                {notification.title}
                              </p>
                              {!notification.isRead && (
                                <span className="shrink-0 w-2 h-2 mt-1.5 rounded-full bg-danger" />
                              )}
                            </div>
                            <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                              {notification.content}
                            </p>
                            <p className="text-[10px] text-slate-400 mt-1.5">
                              {formatRelativeTime(notification.createdAt)}
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {/* 面板底部 */}
              <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-700">
                <Link
                  to="/notifications"
                  className="block text-center text-sm font-medium text-secondary hover:text-primary transition-colors"
                >
                  查看全部通知 →
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* 分隔线 */}
        <div className="hidden sm:block w-px h-8 bg-slate-200 dark:bg-slate-700 mx-1" />

        {/* ========== 用户头像菜单 ========== */}
        <div ref={userMenuRef} className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className={cn(
              "flex items-center gap-3 p-1.5 pr-3 rounded-xl transition-all",
              "hover:bg-slate-100 dark:hover:bg-slate-700",
              showUserMenu && "bg-slate-100 dark:bg-slate-700"
            )}
          >
            {/* 用户头像 */}
            <div className="relative">
              {userAvatar ? (
                <img
                  src={userAvatar}
                  alt={userName}
                  className="w-9 h-9 rounded-xl object-cover ring-2 ring-white dark:ring-slate-800"
                />
              ) : (
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-secondary to-ocean-teal flex items-center justify-center ring-2 ring-white dark:ring-slate-800 shadow-ocean-sm">
                  <User className="w-4.5 h-4.5 text-white" />
                </div>
              )}
              {/* 在线状态点 */}
              <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-success border-2 border-white dark:border-slate-800" />
            </div>

            {/* 用户信息（仅md+显示） */}
            <div className="hidden sm:block text-left min-w-0">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
                {userName}
              </p>
              <p className="text-[10px] text-slate-400 truncate">{userRole}</p>
            </div>
          </button>

          {/* 用户下拉菜单 */}
          {showUserMenu && (
            <div className="absolute right-0 top-full mt-2 w-56 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 shadow-ocean-xl overflow-hidden animate-fade-in-up">
              {/* 用户信息卡片 */}
              <div className="px-5 py-4 bg-gradient-to-br from-primary/5 to-secondary/5 dark:from-primary/10 dark:to-secondary/10 border-b border-slate-100 dark:border-slate-700">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-secondary to-ocean-teal flex items-center justify-center shadow-ocean-sm">
                    <User className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                      {userName}
                    </p>
                    <p className="text-xs text-slate-500 truncate">{userRole}</p>
                  </div>
                </div>
              </div>

              {/* 菜单项 */}
              <div className="p-2">
                {[
                  { icon: User, label: "个人中心", path: "/profile" },
                  { icon: Settings, label: "系统设置", path: "/settings" },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.label}
                      to={item.path}
                      onClick={() => setShowUserMenu(false)}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 hover:text-primary dark:hover:text-secondary transition-colors"
                    >
                      <Icon className="w-4.5 h-4.5" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>

              {/* 分隔线 */}
              <div className="px-2">
                <div className="divider" />
              </div>

              {/* 退出登录 */}
              <div className="p-2">
                <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-danger hover:bg-danger/5 transition-colors">
                  <LogOut className="w-4.5 h-4.5" />
                  <span>退出登录</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 关闭面板遮罩（点击外部关闭） */}
        {(showNotifications || showUserMenu) && (
          <button
            className="fixed inset-0 z-[-1]"
            onClick={() => {
              setShowNotifications(false);
              setShowUserMenu(false);
            }}
            aria-label="关闭面板"
          >
            <X className="hidden" />
          </button>
        )}
      </div>
    </header>
  );
}

export default Header;
