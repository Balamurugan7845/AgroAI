"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth-context";
import {
  LayoutDashboard,
  MapPin,
  Sprout,
  BookOpen,
  CalendarDays,
  LineChart,
  BrainCircuit,
  FlaskConical,
  Activity,
  Droplets,
  SlidersHorizontal,
  Layers,
  TrendingUp,
  Landmark,
  FolderLock,
  Stethoscope,
  Users,
  IndianRupee,
  Boxes,
  FileText,
  BotMessageSquare,
  Bell,
  Settings as SettingsIcon,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ShieldCheck,
  ShieldAlert,
  UserCheck,
  Sparkles,
  Compass,
  HeartPulse,
  Building2,
} from "lucide-react";

const SIDEBAR_TAMIL_TRANSLATIONS: Record<string, string> = {
  "Dashboard": "முகப்பு பலகை",
  "My Land & Farm Map": "நில வரைபடம் & சர்வே (GIS)",
  "Livestock Management": "கால்நடை மேலாண்மை",
  "My Farms": "எனது பண்ணைகள்",
  "Plots": "நிலப் பிரிவுகள்",
  "Crop Management": "பயிர் மேலாண்மை",
  "Farm Diary": "பண்ணைக் குறிப்பேடு",
  "Crop Calendar": "பயிர் நாட்காட்டி",
  "Harvest Planning": "அறுவடை திட்டமிடல்",
  "Crop Profit Optimizer": "பயிர் லாப மேம்படுத்தி",
  "Crop Recommendation": "பயிர் பரிந்துரை",
  "Soil Analysis": "மண் பரிசோதனை",
  "Disease Detection": "இலை நோய் கண்டறிதல்",
  "Yield Prediction": "மகசூல் கணிப்பு",
  "Water Management": "பாசன நீர் மேலாண்மை",
  "Fertilizer Guidance": "உர மேலாண்மை வழிகாட்டி",
  "Decision Center": "முடிவெடுக்கும் மையம்",
  "AI Farm Simulator": "பண்ணை உருவகப்படுத்தி",
  "Market Intelligence": "மண்டி சந்தை நிலவரம்",
  "Government Schemes": "அரசு வேளாண் திட்டங்கள்",
  "Livestock Govt Schemes": "கால்நடை அரசு திட்டங்கள்",
  "Document Vault": "ஆவண பெட்டகம் (Vault)",
  "Experts": "நிபுணர் ஆலோசனை",
  "Farmer Community": "விவசாயிகள் சமூகம்",
  "Expenses": "செலவு & லாபக் கணக்கு",
  "Inventory": "உரங்கள் & விதை இருப்பு",
  "Reports": "பண்ணை அறிக்கைகள்",
  "AI Agriculture Assistant": "வேளாண் குரல் AI",
  "Notifications": "எச்சரிக்கைகள் & தகவல்கள்",
  "Settings Center": "அமைப்புகள் மையம்",
  "Admin Dashboard": "நிர்வாக முகப்பு பலகை",
  "Page Limits & Alignment": "பக்க அளவுகள் & திரையமைப்பு",
  "RBAC Roles & Permissions": "பொறுப்புகள் & அனுமதிகள்",
  "User Management & Roles": "பயனர்கள் மேலாண்மை",
  "Website CMS Customizer": "இணையதள CMS வடிவமைப்பு",
  "Government Schemes CMS": "அரசு திட்டங்கள் CMS",
  "Livestock Beneficiary Governance": "கால்நடை மானியங்கள் ஆளுகை",
  "Dataset Ingestion (Auto/Manual)": "வேளாண் தரவு மேலாண்மை",
  "AI Assistant & LLM Provider": "AI உதவியாளர் & LLM",
  "AI Models & ML Ops": "AI மாதிரிகள் & ML Ops",
  "System Audit Trail Logs": "கணினி தணிக்கை பதிவுகள்",
  "User Management & Verification": "பயனர்கள் மேலாண்மை & சரிபார்ப்பு",
};

const GROUP_TAMIL_TITLES: Record<string, string> = {
  "OVERVIEW": "கண்ணோட்டம்",
  "FARM MANAGEMENT": "பண்ணை மேலாண்மை",
  "AI AGRICULTURE": "AI வேளாண்மை",
  "MARKET & SERVICES": "சந்தை & சேவைகள்",
  "TOOLS": "பண்ணைக் கருவிகள்",
  "SYSTEM & ACCESS": "கணக்கு & அமைப்புகள்",
  "ROLES & PLATFORM GOVERNANCE": "நிர்வாகம் & ஆளுகை",
};

export const Sidebar: React.FC = () => {
  const pathname = usePathname();
  const { t, language } = useI18n();
  const isTamil = language === "ta";
  const { user } = useAuth();
  const navScrollRef = useRef<HTMLDivElement>(null);

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  // Load and persist sidebar collapsed preference
  useEffect(() => {
    const saved = localStorage.getItem("agroai_sidebar_collapsed");
    if (saved !== null) {
      setIsCollapsed(saved === "true");
    } else if (typeof window !== "undefined" && window.innerWidth < 1200) {
      // Default to collapsed on compact laptops & tablets to maximize workspace
      setIsCollapsed(true);
    }

    try {
      const savedGroups = localStorage.getItem("agroai_sidebar_groups");
      if (savedGroups) {
        setCollapsedGroups(JSON.parse(savedGroups));
      }
    } catch {
      // ignore JSON parse errors
    }
  }, []);

  const toggleCollapsed = () => {
    const next = !isCollapsed;
    setIsCollapsed(next);
    localStorage.setItem("agroai_sidebar_collapsed", String(next));
  };

  const toggleGroup = (title: string) => {
    setCollapsedGroups((prev) => {
      const next = { ...prev, [title]: !prev[title] };
      try {
        localStorage.setItem("agroai_sidebar_groups", JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  // Restore sidebar scroll position across navigations
  useEffect(() => {
    const saved = sessionStorage.getItem("agroai_sidebar_scroll");
    if (saved && navScrollRef.current) {
      navScrollRef.current.scrollTop = parseInt(saved, 10);
    }
  }, [pathname]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    sessionStorage.setItem("agroai_sidebar_scroll", String(e.currentTarget.scrollTop));
  };

  const userRole = (user?.role || "farmer").toLowerCase().replace(/[\s-]/g, "_");
  const isStaff = Boolean(
    user &&
    ["super_admin", "superadmin", "admin", "expert", "content_manager", "support_staff"].includes(userRole)
  );
  const isAdmin = Boolean(
    user &&
    ["super_admin", "superadmin", "admin"].includes(userRole)
  );

  // Exact navigation structure with role & permissions governance
  const navigationGroups = [
    {
      title: "OVERVIEW",
      items: [
        { name: t.dashboard || "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      ],
    },
    {
      title: "FARM MANAGEMENT",
      items: [
        { name: "My Land & Farm Map", href: "/land-records", icon: Compass, badge: "GIS" },
        { name: "Livestock Management", href: "/livestock", icon: HeartPulse, badge: "Livestock" },
        { name: "My Farms", href: "/farms", icon: MapPin },
        { name: "Plots", href: "/plots", icon: MapPin },
        { name: "Crop Management", href: "/crops", icon: Sprout },
        { name: "Farm Diary", href: "/diary", icon: BookOpen },
        { name: "Crop Calendar", href: "/crop-calendar", icon: CalendarDays },
        { name: "Harvest Planning", href: "/harvest", icon: LineChart, badge: "New" },
      ],
    },
    {
      title: "AI AGRICULTURE",
      items: [
        { name: "Crop Profit Optimizer", href: "/profit-optimizer", icon: SlidersHorizontal, badge: "AI ROI" },
        { name: "Crop Recommendation", href: "/crop-recommendation", icon: Sprout, badge: "Ensemble" },
        { name: "Soil Analysis", href: "/soil-analysis", icon: FlaskConical },
        { name: "Disease Detection", href: "/disease-detection", icon: Activity, badge: "CV2" },
        { name: "Yield Prediction", href: "/yield-prediction", icon: LineChart },
        { name: "Water Management", href: "/water-management", icon: Droplets },
        { name: "Fertilizer Guidance", href: "/fertilizer-guidance", icon: Sprout },
        { name: "Decision Center", href: "/decision-center", icon: BrainCircuit, badge: "AI Core" },
        { name: "AI Farm Simulator", href: "/simulator", icon: Layers },
      ],
    },
    {
      title: "MARKET & SERVICES",
      items: [
        { name: "Market Intelligence", href: "/market", icon: TrendingUp, badge: "AGMARK" },
        { name: "Government Schemes", href: "/schemes", icon: Landmark },
        { name: "Livestock Govt Schemes", href: "/livestock/schemes", icon: Building2, badge: "Subsidies" },
        { name: "Document Vault", href: "/documents", icon: FolderLock, badge: "Vault" },
        { name: "Experts", href: "/experts", icon: Stethoscope },
        { name: "Farmer Community", href: "/community", icon: Users },
      ],
    },
    {
      title: "TOOLS",
      items: [
        { name: "Expenses", href: "/expenses", icon: IndianRupee },
        { name: "Inventory", href: "/inventory", icon: Boxes },
        { name: "Reports", href: "/reports", icon: FileText },
        { name: "AI Agriculture Assistant", href: "/assistant", icon: BotMessageSquare, badge: "Voice" },
      ],
    },
    {
      title: "SYSTEM & ACCESS",
      items: [
        { name: "Notifications", href: "/notifications", icon: Bell },
        { name: "Settings Center", href: "/settings", icon: SettingsIcon },
      ],
    },
  ];

  if (isAdmin || isStaff) {
    const adminItems: { name: string; href: string; icon: any; badge?: string }[] = [];

    if (isAdmin) {
      adminItems.push(
        { name: "Admin Dashboard", href: "/admin/dashboard", icon: ShieldAlert },
        { name: "Page Limits & Alignment", href: "/admin/settings", icon: SlidersHorizontal, badge: "DENSITY" },
        { name: "RBAC Roles & Permissions", href: "/admin/roles", icon: ShieldCheck, badge: "RBAC" },
        { name: "User Management & Roles", href: "/admin/users", icon: Users, badge: "Users" },
        { name: "Website CMS Customizer", href: "/admin/cms", icon: Sparkles, badge: "CMS" },
        { name: "Government Schemes CMS", href: "/admin/schemes", icon: Landmark },
        { name: "Livestock Beneficiary Governance", href: "/admin/livestock", icon: Building2, badge: "Gov" },
        { name: "Dataset Ingestion (Auto/Manual)", href: "/admin/datasets", icon: Boxes, badge: "Data" },
        { name: "AI Assistant & LLM Provider", href: "/admin/assistant", icon: BotMessageSquare, badge: "LLM" },
        { name: "AI Models & ML Ops", href: "/admin/predictions", icon: BrainCircuit, badge: "ML" },
        { name: "System Audit Trail Logs", href: "/admin/audit-logs", icon: Activity }
      );
    } else if (userRole === "content_manager") {
      adminItems.push(
        { name: "Website CMS Customizer", href: "/admin/cms", icon: Sparkles, badge: "CMS" },
        { name: "Government Schemes CMS", href: "/admin/schemes", icon: Landmark }
      );
    } else if (userRole === "expert") {
      adminItems.push(
        { name: "Dataset Ingestion (Auto/Manual)", href: "/admin/datasets", icon: Boxes, badge: "Data" },
        { name: "System Audit Trail Logs", href: "/admin/audit-logs", icon: Activity }
      );
    } else if (userRole === "support_staff") {
      adminItems.push(
        { name: "User Management & Verification", href: "/admin/users", icon: Users, badge: "Users" },
        { name: "System Audit Trail Logs", href: "/admin/audit-logs", icon: Activity }
      );
    }

    if (adminItems.length > 0) {
      navigationGroups.push({
        title: "ROLES & PLATFORM GOVERNANCE",
        items: adminItems,
      });
    }
  }

  // Auto-expand any group that contains the current active route
  useEffect(() => {
    navigationGroups.forEach((group) => {
      const hasActive = group.items.some(
        (item) =>
          pathname === item.href ||
          (item.href !== "/dashboard" &&
            item.href !== "/" &&
            (pathname.startsWith(item.href + "/") || pathname === item.href))
      );
      if (hasActive) {
        setCollapsedGroups((prev) => (prev[group.title] ? { ...prev, [group.title]: false } : prev));
      }
    });
  }, [pathname]);

  return (
    <aside
      className={`shrink-0 border-r border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-md h-full min-h-0 flex flex-col justify-between hidden md:flex transition-all duration-200 ${
        isCollapsed ? "w-16 p-2" : "w-[260px] lg:w-[270px] xl:w-[280px] p-2.5"
      }`}
    >
      {/* Fixed Collapse Toggle Bar at top */}
      <div className={`flex items-center ${isCollapsed ? "justify-center" : "justify-between px-1.5"} pb-2 mb-1.5 border-b border-[var(--border)] shrink-0`}>
        {!isCollapsed && (
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">
              Navigation
            </span>
            <span className="text-[9.5px] px-1.5 py-0.2 rounded-full bg-[var(--surface-muted)] text-[var(--text-secondary)] font-bold border border-[var(--border)]">
              {navigationGroups.reduce((acc, g) => acc + g.items.length, 0)}
            </span>
          </div>
        )}
        <button
          onClick={toggleCollapsed}
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="p-1 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] hover:text-[#168653] dark:hover:text-[#00F5A0] transition-colors cursor-pointer"
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Scrollable Navigation Body */}
      <div
        ref={navScrollRef}
        onScroll={handleScroll}
        className="flex-1 min-h-0 space-y-3 overflow-y-auto overflow-x-hidden scrollbar-thin scrollbar-thumb-emerald-800/20 dark:scrollbar-thumb-emerald-500/15 hover:scrollbar-thumb-emerald-600/35 scrollbar-track-transparent pr-1.5"
      >
        {/* Guest Sign-In CTA (only when expanded & no user) */}
        {!user && !isCollapsed && (
          <div className="p-3 rounded-2xl bg-[#168653]/10 border border-[#168653]/25 text-xs shadow-xs mb-2">
            <span className="font-bold text-[#123B2A] dark:text-[#86B94A] flex items-center gap-1.5 mb-1">
              <UserCheck className="w-3.5 h-3.5 text-[#168653]" />
              {isTamil ? "உழவர் தளம்" : "Farmer Portal"}
            </span>
            <p className="text-[11px] text-[var(--text-secondary)] mb-2.5 leading-relaxed">
              {isTamil
                ? "நிலப் பதிவேடுகள், பாசன நீர் தேவை மற்றும் அரசு மானியங்களை கண்காணிக்க உள்நுழையவும்."
                : "Sign in to manage land plots, calculate crop water demand, and track government subsidies."}
            </p>
            <div className="flex gap-2">
              <Link
                href="/login"
                className="flex-1 py-1 rounded-lg bg-[#168653] hover:bg-[#123B2A] text-white font-semibold text-center text-xs shadow-xs transition-colors"
              >
                {isTamil ? "உள்நுழைக" : "Sign In"}
              </Link>
              <Link
                href="/register"
                className="flex-1 py-1 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--text-primary)] font-semibold text-center text-xs hover:border-[#168653] transition-colors"
              >
                {isTamil ? "பதிவு செய்க" : "Register"}
              </Link>
            </div>
          </div>
        )}

        {/* Navigation Categories */}
        {navigationGroups.map((group) => {
          const isGroupCollapsed = Boolean(collapsedGroups[group.title]);

          return (
            <div key={group.title} className="space-y-1">
              {!isCollapsed ? (
                <button
                  type="button"
                  onClick={() => toggleGroup(group.title)}
                  className="w-full flex items-center justify-between px-2 py-1 text-[10px] font-bold tracking-wider text-[var(--text-secondary)] hover:text-[#168653] dark:hover:text-[#00F5A0] hover:bg-[var(--surface-muted)]/60 rounded-md transition-colors cursor-pointer select-none group"
                >
                  <span className="uppercase">{isTamil ? (GROUP_TAMIL_TITLES[group.title] || group.title) : group.title}</span>
                  <ChevronDown
                    className={`w-3 h-3 text-[var(--text-secondary)] transition-transform duration-200 ${
                      isGroupCollapsed ? "-rotate-90 opacity-60" : "rotate-0 opacity-100 text-[#168653] dark:text-[#00F5A0]"
                    }`}
                  />
                </button>
              ) : null}

              {(!isGroupCollapsed || isCollapsed) && (
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const isActive =
                      pathname === item.href ||
                      (item.href !== "/dashboard" &&
                        item.href !== "/" &&
                        (pathname.startsWith(item.href + "/") || pathname === item.href));

                    const Icon = item.icon;
                    const itemName = isTamil ? (SIDEBAR_TAMIL_TRANSLATIONS[item.name] || item.name) : item.name;

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        scroll={false}
                        title={isCollapsed ? itemName : undefined}
                        className={`group relative flex items-center ${
                          isCollapsed ? "justify-center p-2.5" : "justify-between px-2.5 py-1.5"
                        } rounded-xl text-xs font-medium transition-all ${
                          isActive
                            ? "bg-[#16A34A] dark:bg-gradient-to-r dark:from-[#00F5A0]/25 dark:via-[#16A34A]/20 dark:to-[#11281E] text-white dark:text-[#00F5A0] dark:border dark:border-[#00F5A0]/50 dark:shadow-[0_0_18px_rgba(0,245,160,0.3)] font-bold shadow-xs"
                            : "text-[var(--text-primary)] hover:bg-[var(--surface-muted)] hover:text-[#16A34A] dark:hover:text-[#00F5A0]"
                        }`}
                      >
                        {isActive && (
                          <span className="absolute left-1 top-2 bottom-2 w-0.5 rounded-full bg-white dark:bg-[#00F5A0] dark:shadow-[0_0_10px_#00F5A0] shadow-xs" />
                        )}
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <Icon
                            className={`h-4 w-4 shrink-0 transition-transform group-hover:scale-110 ${
                              isActive
                                ? "text-white dark:text-[#00F5A0]"
                                : "text-[var(--text-secondary)] group-hover:text-[#16A34A] dark:group-hover:text-[#00F5A0]"
                            }`}
                          />
                          {!isCollapsed && <span className="truncate">{itemName}</span>}
                        </div>

                        {!isCollapsed && item.badge && (
                          <span
                            className={`ml-1.5 px-1.5 py-0.2 rounded-full text-[8.5px] font-bold uppercase tracking-tight shrink-0 ${
                              isActive
                                ? "bg-white/20 text-white"
                                : item.badge === "AGMARK"
                                ? "bg-[#FFB703]/20 text-[#FFB703] border border-[#FFB703]/40 shadow-[0_0_8px_rgba(255,183,3,0.25)]"
                                : item.badge === "New" || item.badge === "AI Core"
                                ? "bg-[#A855F7]/20 text-[#C084FC] border border-[#A855F7]/40 shadow-[0_0_8px_rgba(168,85,247,0.25)]"
                                : "bg-[#00F5A0]/15 text-[#00F5A0] dark:text-[#00F5A0] border border-[#00F5A0]/35 shadow-[0_0_8px_rgba(0,245,160,0.2)]"
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Consolidated User Profile & Intelligence Telemetry Card (only when expanded) */}
      {!isCollapsed && user && (
        <div className="mt-2 p-2.5 rounded-xl bg-[var(--surface-muted)]/80 border border-[var(--border)] text-xs shrink-0 space-y-2">
          {/* Top row: Avatar + Name + Role Badge */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-7 h-7 rounded-lg bg-[#168653]/15 dark:bg-[#00F5A0]/10 border border-[#168653]/30 dark:border-[#00F5A0]/30 flex items-center justify-center font-black text-[#168653] dark:text-[#00F5A0] text-xs shrink-0">
                {(user.fullName || user.email || "U").charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-[var(--text-primary)] truncate" title={user.fullName || user.email}>
                  {user.fullName || user.email || "Active User"}
                </p>
                <div className="flex items-center gap-1.5 text-[10px] text-[var(--text-secondary)]">
                  <Link
                    href="/settings"
                    className="hover:text-[#168653] dark:hover:text-[#00F5A0] transition-colors"
                  >
                    {isTamil ? "அமைப்புகள்" : "Settings"}
                  </Link>
                  {(isStaff || isAdmin) && (
                    <>
                      <span>&bull;</span>
                      <Link
                        href="/admin/roles"
                        className="text-[#168653] dark:text-[#00F5A0] font-semibold hover:underline"
                      >
                        {isTamil ? "பொறுப்புகள் & RBAC" : "Roles & RBAC"}
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </div>

            <span
              className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider shrink-0 ${
                userRole.includes("super_admin") || userRole.includes("superadmin")
                  ? "bg-[#00F5A0]/20 text-[#00F5A0] border border-[#00F5A0]/40 shadow-[0_0_8px_rgba(0,245,160,0.25)]"
                  : userRole.includes("admin")
                  ? "bg-[#168653]/30 text-[#86EFAC] border border-[#168653]/50"
                  : userRole.includes("expert")
                  ? "bg-[#0EA5E9]/20 text-[#38BDF8] border border-[#0EA5E9]/40"
                  : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
              }`}
            >
              {userRole.includes("super") ? "SUPER ADMIN" : userRole.replace(/_/g, " ")}
            </span>
          </div>

          {/* Bottom row: Telemetry Live Indicator */}
          <div className="pt-1.5 border-t border-[var(--border)]/60 flex items-center justify-between text-[9px] text-[var(--text-secondary)]">
            <span className="flex items-center gap-1.5 font-medium text-[var(--text-primary)]">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00F5A0] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#168653] dark:bg-[#00F5A0]"></span>
              </span>
              <span>{isTamil ? "நேரலை கண்காணிப்பு" : "Evergreen Live"}</span>
            </span>
            <span className="text-[8.5px] text-[var(--text-secondary)] truncate">
              FAO-56 &bull; STCR &bull; Mandi
            </span>
          </div>
        </div>
      )}

      {/* Guest Sign-In Footer if not signed in & expanded */}
      {!isCollapsed && !user && (
        <div className="mt-2 p-2 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-center shrink-0">
          <Link
            href="/login"
            className="block w-full py-1.5 rounded-lg bg-[#168653] hover:bg-[#123B2A] text-white font-semibold text-xs shadow-xs transition-colors"
          >
            {isTamil ? "உழவர் தளத்தில் உள்நுழைக" : "Sign In to Farm Portal"}
          </Link>
        </div>
      )}

      {/* Collapsed Mode Footer Icons */}
      {isCollapsed && (
        <div className="mt-2 pt-2 border-t border-[var(--border)] flex flex-col items-center gap-2 shrink-0">
          <Link
            href="/settings"
            title="Settings Center"
            className="p-2 rounded-xl text-[var(--text-secondary)] hover:text-[#168653] dark:hover:text-[#00F5A0] hover:bg-[var(--surface-muted)] transition-colors"
          >
            <SettingsIcon className="w-4 h-4" />
          </Link>
          {(isStaff || isAdmin) && (
            <Link
              href="/admin/roles"
              title="Roles & RBAC"
              className="p-2 rounded-xl text-[var(--text-secondary)] hover:text-[#168653] dark:hover:text-[#00F5A0] hover:bg-[var(--surface-muted)] transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
            </Link>
          )}
        </div>
      )}
    </aside>
  );
};
