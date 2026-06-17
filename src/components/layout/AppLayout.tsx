import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Sidebar, type NavItem } from "./Sidebar";
import { Header, type HeaderProps } from "./Header";

/* ================================================
 * 主应用布局组件 - AppLayout
 * 整合左侧导航栏(Sidebar) + 顶部导航栏(Header) + 页面内容区域
 * ================================================ */

/** 主布局组件属性 */
export interface AppLayoutProps {
  /** 子页面内容 */
  children: ReactNode;
  /** 是否显示侧边栏 */
  showSidebar?: boolean;
  /** 是否显示顶部导航栏 */
  showHeader?: boolean;
  /** 侧边栏默认折叠状态 */
  sidebarCollapsed?: boolean;
  /** 自定义侧边栏菜单项 */
  menuItems?: NavItem[];
  /** 顶部导航栏Props透传 */
  headerProps?: Partial<HeaderProps>;
  /** 内容区域自定义类名 */
  contentClassName?: string;
  /** 主容器自定义类名 */
  className?: string;
}

/**
 * 主应用布局组件
 *
 * 布局结构：
 * ┌─────────────────────────────────────────────┐
 * │ Sidebar │  Header (面包屑/搜索/通知/用户) │
 * │         │───────────────────────────────────│
 * │  导航   │                                   │
 * │  菜单   │         页面内容区域               │
 * │         │                                   │
 * │         │                                   │
 * └─────────┴───────────────────────────────────┘
 *
 * 功能特性：
 * - 整合 Sidebar + Header 两大布局组件
 * - 支持移动端抽屉式侧边栏
 * - 响应式自适应布局
 * - 海洋风格装饰背景
 * - 平滑过渡动画
 *
 * @example
 * // 在路由中使用
 * <Route path="/" element={
 *   <AppLayout>
 *     <HomePage />
 *   </AppLayout>
 * } />
 *
 * @example
 * // 自定义配置
 * <AppLayout
 *   sidebarCollapsed={true}
 *   headerProps={{ userName: "王经理", userRole: "运维总监" }}
 * >
 *   <CustomPage />
 * </AppLayout>
 */
export function AppLayout({
  children,
  showSidebar = true,
  showHeader = true,
  sidebarCollapsed = false,
  menuItems,
  headerProps,
  contentClassName,
  className,
}: AppLayoutProps) {
  // 移动端侧边栏显示状态
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  /** 切换移动端侧边栏 */
  const toggleMobileSidebar = () => {
    setMobileSidebarOpen(!mobileSidebarOpen);
  };

  return (
    <div
      className={cn(
        // 基础布局
        "relative flex h-screen w-screen overflow-hidden",
        // 全局背景
        "bg-gradient-to-br from-slate-50 via-white to-primary/[0.02]",
        "dark:from-slate-900 dark:via-slate-900 dark:to-slate-800",
        className
      )}
    >
      {/* ========== 背景装饰元素 ========== */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        {/* 海洋波纹装饰1 */}
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-secondary/[0.06] to-transparent blur-3xl" />
        {/* 海洋波纹装饰2 */}
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-ocean-teal/[0.05] to-transparent blur-3xl" />
        {/* 网格纹理 */}
        <div
          className="absolute inset-0 opacity-[0.015]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, var(--color-primary) 1px, transparent 0)",
            backgroundSize: "40px 40px",
          }}
        />
      </div>

      {/* ========== 左侧侧边栏（桌面端） ========== */}
      {showSidebar && (
        <>
          {/* 桌面端侧边栏 */}
          <div className="hidden lg:block relative z-20 shrink-0">
            <Sidebar
              defaultCollapsed={sidebarCollapsed}
              menuItems={menuItems}
            />
          </div>

          {/* 移动端侧边栏遮罩 */}
          {mobileSidebarOpen && (
            <div
              className="lg:hidden fixed inset-0 bg-ocean-deep/60 backdrop-blur-sm z-40 animate-fade-in-up"
              onClick={() => setMobileSidebarOpen(false)}
              aria-hidden="true"
            />
          )}

          {/* 移动端抽屉式侧边栏 */}
          <div
            className={cn(
              "lg:hidden fixed top-0 left-0 h-full z-50",
              "transition-transform duration-300 ease-in-out",
              mobileSidebarOpen
                ? "translate-x-0"
                : "-translate-x-full"
            )}
          >
            <Sidebar
              defaultCollapsed={false}
              collapsible={false}
              menuItems={menuItems}
              className="shadow-2xl"
            />
          </div>
        </>
      )}

      {/* ========== 右侧主内容区域 ========== */}
      <div className="relative z-10 flex flex-1 flex-col min-w-0 min-h-0">
        {/* ---------- 顶部导航栏 ---------- */}
        {showHeader && (
          <div className="shrink-0">
            <Header
              onToggleSidebar={showSidebar ? toggleMobileSidebar : undefined}
              {...headerProps}
            />
          </div>
        )}

        {/* ---------- 页面内容区域 ---------- */}
        <main
          className={cn(
            // 基础布局
            "flex-1 overflow-auto relative",
            // 内容内边距
            "p-4 md:p-6 lg:p-8",
            // 滚动平滑
            "scroll-smooth",
            contentClassName
          )}
        >
          {/* 内容包装器 - 最大宽度限制 */}
          <div className="w-full max-w-[1600px] mx-auto">
            {children}
          </div>
        </main>

        {/* ---------- 底部页脚 ---------- */}
        <footer className="shrink-0 border-t border-slate-100 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm">
          <div className="px-4 md:px-6 lg:px-8 py-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2 max-w-[1600px] mx-auto">
              <p className="text-xs text-slate-400">
                © 2026 海风运维系统 Offshore OMS · 版本 v2.1.0
              </p>
              <div className="flex items-center gap-4 text-xs text-slate-400">
                <a href="#" className="hover:text-secondary transition-colors">
                  帮助中心
                </a>
                <a href="#" className="hover:text-secondary transition-colors">
                  隐私政策
                </a>
                <a href="#" className="hover:text-secondary transition-colors">
                  服务条款
                </a>
              </div>
            </div>
          </div>
        </footer>
      </div>

      {/* ========== 移动端侧边栏关闭按钮（浮层） ========== */}
      {showSidebar && mobileSidebarOpen && (
        <button
          className="lg:hidden fixed top-6 left-[calc(100%-64px)] z-[60] w-10 h-10 rounded-full bg-white dark:bg-slate-800 shadow-ocean-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-primary dark:hover:text-secondary transition-all animate-fade-in-right"
          onClick={() => setMobileSidebarOpen(false)}
          aria-label="关闭菜单"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      )}
    </div>
  );
}

/* ================================================
 * 嵌套布局 - 带标签页/详情页的布局
 * ================================================ */

/** 详情页布局属性 */
export interface DetailLayoutProps {
  /** 页面标题 */
  title: string;
  /** 页面副标题/描述 */
  subtitle?: string;
  /** 头部操作按钮区域 */
  headerActions?: ReactNode;
  /** 标签页导航（可选） */
  tabs?: {
    key: string;
    label: string;
    icon?: ReactNode;
    badge?: string | number;
  }[];
  /** 当前激活的标签页key */
  activeTab?: string;
  /** 标签页切换回调 */
  onTabChange?: (key: string) => void;
  /** 主内容 */
  children: ReactNode;
  /** 侧边栏内容（详情面板等） */
  sidebar?: ReactNode;
  /** 侧边栏位置 */
  sidebarPosition?: "left" | "right";
  /** 自定义类名 */
  className?: string;
}

/**
 * 详情页布局组件
 * 适用于需要详情展示、标签页切换的页面，如风机详情、工单详情等
 *
 * @example
 * <DetailLayout
 *   title="WT-001 风机详情"
 *   subtitle="额定功率 5.0MW · 状态：运行中"
 *   headerActions={<Button>导出数据</Button>}
 *   tabs={[
 *     { key: "overview", label: "概览" },
 *     { key: "realtime", label: "实时数据" },
 *     { key: "maintenance", label: "维护记录" },
 *   ]}
 *   activeTab={activeTab}
 *   onTabChange={setActiveTab}
 *   sidebar={<DetailPanel />}
 * >
 *   <TabContent />
 * </DetailLayout>
 */
export function DetailLayout({
  title,
  subtitle,
  headerActions,
  tabs,
  activeTab,
  onTabChange,
  children,
  sidebar,
  sidebarPosition = "right",
  className,
}: DetailLayoutProps) {
  return (
    <div
      className={cn(
        "flex flex-col h-full gap-6",
        className
      )}
    >
      {/* ---------- 页面头部 ---------- */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800 dark:text-slate-100 animate-fade-in-up">
            {title}
          </h1>
          {subtitle && (
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 animate-fade-in-up" style={{ animationDelay: "50ms" }}>
              {subtitle}
            </p>
          )}
        </div>

        {headerActions && (
          <div className="flex items-center gap-2 shrink-0 animate-fade-in-right">
            {headerActions}
          </div>
        )}
      </div>

      {/* ---------- 标签页导航 ---------- */}
      {tabs && tabs.length > 0 && (
        <div className="shrink-0 -mx-4 md:-mx-6 lg:-mx-8 px-4 md:px-6 lg:px-8 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar -mb-px">
            {tabs.map((tab, index) => {
              const isActive = tab.key === activeTab;
              return (
                <button
                  key={tab.key}
                  onClick={() => onTabChange?.(tab.key)}
                  style={{ animationDelay: `${index * 30}ms` }}
                  className={cn(
                    // 基础样式
                    "group relative flex items-center gap-2 px-4 py-3.5 whitespace-nowrap",
                    "text-sm font-medium transition-all duration-200",
                    "border-b-2 -mb-px",
                    // 激活态
                    isActive
                      ? "text-primary dark:text-secondary border-primary dark:border-secondary"
                      : "text-slate-500 dark:text-slate-400 border-transparent hover:text-slate-700 dark:hover:text-slate-200 hover:border-slate-200 dark:hover:border-slate-700",
                    "animate-fade-in-up"
                  )}
                >
                  {tab.icon && <span className="w-4 h-4 shrink-0" />}
                  <span>{tab.label}</span>
                  {tab.badge !== undefined && (
                    <span
                      className={cn(
                        "inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[10px] font-bold",
                        isActive
                          ? "bg-primary/10 text-primary dark:bg-secondary/20 dark:text-secondary"
                          : "bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400"
                      )}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ---------- 主内容区域（带可选侧边栏） ---------- */}
      <div
        className={cn(
          "flex-1 min-h-0 flex gap-6",
          sidebarPosition === "left" && "flex-row-reverse"
        )}
      >
        {/* 主内容 */}
        <div className="flex-1 min-w-0">
          {children}
        </div>

        {/* 侧边栏详情面板 */}
        {sidebar && (
          <aside className="hidden xl:block w-80 shrink-0">
            <div className="sticky top-0">{sidebar}</div>
          </aside>
        )}
      </div>
    </div>
  );
}

export default AppLayout;
