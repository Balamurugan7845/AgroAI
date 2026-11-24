"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { useI18n } from "@/lib/i18n";
import { CommandMenu } from "@/components/CommandMenu";
import {
  Sprout,
  LogOut,
  ShieldCheck,
  Sun,
  Moon,
  Laptop,
  ShieldAlert,
  Menu,
  X,
  Search,
  LayoutDashboard,
  Landmark,
  Sparkles,
  ListChecks,
  MapPin,
  FlaskConical,
  CalendarDays,
  CloudSun,
  Bell,
  IndianRupee,
  Leaf,
  History,
  FileText,
  BotMessageSquare,
  Settings as SettingsIcon,
  BrainCircuit,
  PhoneCall,
  FolderLock,
  BookOpen,
  Boxes,
  TrendingUp,
  Stethoscope,
  SlidersHorizontal,
  Activity,
  Palette,
  Building2,
  ChevronDown,
  ArrowRight
} from "lucide-react";

export const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const { language, setLanguage, t } = useI18n();
  const isTamil = language === "ta";
  const pathname = usePathname();
  const router = useRouter();

  const [theme, setTheme] = useState<"light" | "dark" | "system">("light");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Initialize theme from storage
  useEffect(() => {
    const savedTheme = (localStorage.getItem("agroai_theme") as "light" | "dark" | "system") || "light";
    setTheme(savedTheme);
    applyTheme(savedTheme);
  }, []);

  const applyTheme = (mode: "light" | "dark" | "system") => {
    const isDark = mode === "dark" || (mode === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    if (isDark) {
      document.documentElement.classList.add("dark");
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      document.documentElement.setAttribute("data-theme", "light");
    }
  };

  const setThemeMode = (mode: "light" | "dark") => {
    setTheme(mode);
    localStorage.setItem("agroai_theme", mode);
    applyTheme(mode);
  };

  const cycleTheme = () => {
    const nextTheme: "light" | "dark" | "system" =
      theme === "light" ? "dark" : theme === "dark" ? "system" : "light";
    setTheme(nextTheme);
    localStorage.setItem("agroai_theme", nextTheme);
    applyTheme(nextTheme);
  };

  const handleLogout = () => {
    logout();
    router.replace("/");
  };

  const handleLogoClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const targetHref = user ? "/dashboard" : "/";
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      document.documentElement.scrollTo({ top: 0, behavior: "smooth" });
      document.body.scrollTo({ top: 0, behavior: "smooth" });

      const mainEl = document.querySelector("main");
      if (mainEl) {
        mainEl.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
    if (pathname === targetHref) {
      e.preventDefault();
    }
  };

  // Close mobile drawer, notifications, and profile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setNotificationsOpen(false);
    setProfileDropdownOpen(false);
  }, [pathname]);

  // Click outside to close notifications and profile dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false);
      }
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(e.target as Node)) {
        setProfileDropdownOpen(false);
      }
    };
    if (notificationsOpen || profileDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [notificationsOpen, profileDropdownOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
        setNotificationsOpen(false);
        setProfileDropdownOpen(false);
      }
    };
    if (mobileMenuOpen) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  const userRoleLower = (user?.role || "").toLowerCase().replace(/[\s-]/g, "_");
  const isStaff = Boolean(
    user && ["super_admin", "superadmin", "admin", "expert", "content_manager", "support_staff"].includes(userRoleLower)
  );
  const isAdmin = Boolean(
    user && ["super_admin", "superadmin", "admin"].includes(userRoleLower)
  );

  const notifications = [
    {
      id: 1,
      type: "alert",
      title: "Cauvery Agrometeorology Alert",
      message: "High ET0 water stress forecasted in Thanjavur delta. Consider AWD field recharging.",
      time: "20 min ago",
      link: "/weather",
      icon: CloudSun,
      iconColor: "text-[#D6A84B] bg-[#D6A84B]/10"
    },
    {
      id: 2,
      type: "inventory",
      title: "Urea (46% N) Low Stock Warning",
      message: "Current stock level (3 bags) below the safety threshold for upcoming panicle initiation stage.",
      time: "2 hrs ago",
      link: "/inventory",
      icon: Boxes,
      iconColor: "text-[#DC2626] bg-[#DC2626]/10"
    },
    {
      id: 3,
      type: "scheme",
      title: "PMKSY Drip Irrigation Window Open",
      message: "Department of Agriculture Tamil Nadu has opened online portal applications for 100% subsidy.",
      time: "1 day ago",
      link: "/schemes",
      icon: Landmark,
      iconColor: "text-[#168653] bg-[#168653]/10"
    }
  ];

  const authNavCategories = [
    {
      title: isTamil ? "பண்ணை மேலாண்மை" : "Farm Operations",
      items: [
        { name: t.dashboard, href: "/dashboard", icon: LayoutDashboard },
        { name: isTamil ? "முடிவெடுக்கும் மையம்" : "Decision Center", href: "/decision-center", icon: BrainCircuit },
        { name: t.farms, href: "/farms", icon: MapPin },
        { name: isTamil ? "பண்ணை நாட்குறிப்பு" : "Daily Farm Diary", href: "/diary", icon: BookOpen },
        { name: isTamil ? "உரங்கள் & இருப்பு" : "Input Inventory", href: "/inventory", icon: Boxes },
        { name: t.calendar, href: "/calendar", icon: CalendarDays },
        { name: t.expenses, href: "/expenses", icon: IndianRupee },
      ]
    },
    {
      title: isTamil ? "AI & வேளாண் அறிவியல்" : "AI & Decision Science",
      items: [
        { name: isTamil ? "AI கணிப்பு & பரிந்துரை" : "AI Predictions", href: "/yield-prediction", icon: BrainCircuit },
        { name: isTamil ? "இலை நோய் கண்டறிதல்" : "Leaf Disease Detection", href: "/disease-detection", icon: Activity },
        { name: isTamil ? "பயிர் தேர்வுப் பரிந்துரை" : "Crop Recommendation", href: "/crop-recommendation", icon: Sprout },
        { name: isTamil ? "மண் வளப் பரிசோதனை" : "Soil Health Analysis", href: "/soil-analysis", icon: FlaskConical },
        { name: isTamil ? "வானிலை முன்னறிவிப்பு" : "Weather Intelligence", href: "/weather", icon: CloudSun },
        { name: isTamil ? "பாசன நீர் மேலாண்மை" : "Water Management", href: "/water-management", icon: SlidersHorizontal },
      ]
    },
    {
      title: isTamil ? "விவசாயிகள் சேவைகள் & திட்டங்கள்" : "Farmer Services & Schemes",
      items: [
        { name: isTamil ? "பாதுகாப்பான ஆவணப் பெட்டகம்" : "Secure Document Vault", href: "/documents", icon: FolderLock },
        { name: isTamil ? "மண்டி சந்தை விலைகள்" : "Mandi Market Prices", href: "/market", icon: TrendingUp },
        { name: isTamil ? "அரசு வேளாண் திட்டங்கள்" : "Government Schemes", href: "/schemes", icon: Landmark },
        { name: isTamil ? "திட்ட வழிகாட்டி AI" : "AI Scheme Assistant", href: "/scheme-assistant", icon: Sparkles },
        { name: isTamil ? "நிபுணர் ஆலோசனை" : "Expert Consultation", href: "/experts", icon: Stethoscope },
        { name: isTamil ? "வேளாண் குரல் உதவியாளர்" : "AgroAI Voice Copilot", href: "/assistant", icon: BotMessageSquare },
        { name: t.settings, href: "/settings", icon: SettingsIcon },
      ]
    }
  ];

  if (isAdmin || isStaff) {
    authNavCategories.push({
      title: isTamil ? "நிர்வாகம் & ஆளுகை" : "Administration & Governance",
      items: [
        { name: isTamil ? "நிர்வாக பலகை" : "Admin Dashboard", href: "/admin/dashboard", icon: ShieldAlert },
        { name: isTamil ? "தள அமைப்புகள் & வடிவமைப்பு" : "Page Limits & Screen Density", href: "/admin/settings", icon: SlidersHorizontal },
        { name: isTamil ? "இணையதள தனிப்பயனாக்கம் (CMS)" : "Website Customization CMS", href: "/admin/cms", icon: Palette },
        { name: isTamil ? "கால்நடை திட்டங்கள் & ஆளுகை" : "Livestock Schemes & Governance", href: "/admin/livestock", icon: Building2 },
        { name: isTamil ? "தரவுத்தொகுப்பு மேலாண்மை" : "Dataset Management (Auto/Manual)", href: "/admin/datasets", icon: Boxes },
        { name: isTamil ? "AI உதவியாளர் & RAG" : "AI Assistant & RAG Setup", href: "/admin/assistant", icon: BotMessageSquare },
        { name: isTamil ? "அனுமதி மேலாண்மை (RBAC)" : "RBAC Permission Matrix", href: "/admin/roles", icon: ShieldCheck },
        { name: isTamil ? "திட்டங்கள் CMS" : "Schemes CMS", href: "/admin/schemes", icon: Landmark },
        { name: isTamil ? "AI மாதிரிகள் & மதிப்பீடு" : "AI Models & Evaluation", href: "/admin/predictions", icon: BrainCircuit },
        { name: isTamil ? "தணிக்கை பதிவுகள்" : "Audit Trail Logs", href: "/admin/audit-logs", icon: FileText },
        { name: isTamil ? "பயனர் மேலாண்மை" : "User Management", href: "/admin/users", icon: ShieldCheck },
      ]
    });
  }

  const guestNavCategories = [
    {
      title: isTamil ? "பொது வேளாண்மை தளங்கள்" : "Public Agricultural Portals",
      items: [
        { name: t.schemes, href: "/schemes", icon: Landmark },
        { name: t.schemeAssistant, href: "/scheme-assistant", icon: Sparkles },
        { name: isTamil ? "மண்டி சந்தை விலைகள்" : "Mandi Market Prices", href: "/market", icon: TrendingUp },
        { name: isTamil ? "வேளாண் நிபுணர்கள்" : "Expert Agronomists", href: "/experts", icon: Stethoscope },
        { name: t.assistant, href: "/assistant", icon: BotMessageSquare },
        { name: t.weather, href: "/weather", icon: CloudSun },
        { name: isTamil ? "எச்சரிக்கைகள் & ஆலோசனைகள்" : "Alerts & Advisories", href: "/alerts", icon: Bell },
        { name: isTamil ? "தளத்தின் சிறப்பம்சங்கள்" : "Platform Features", href: "/features", icon: BrainCircuit },
        { name: t.about, href: "/about", icon: Sprout },
        { name: isTamil ? "தனியுரிமைக் கொள்கை" : "Privacy Policy", href: "/privacy-policy", icon: ShieldCheck },
        { name: t.contact, href: "/contact", icon: PhoneCall },
      ]
    }
  ];

  const navCategories = user ? authNavCategories : guestNavCategories;

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-md shadow-xs shrink-0">
        <div className="flex h-14 sm:h-15 items-center justify-between px-2.5 sm:px-4 md:px-5 lg:px-6 max-w-[1600px] 2xl:max-w-[1800px] mx-auto w-full gap-1.5 sm:gap-2">
          {/* Left: Mobile Toggle & Brand Logo */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Navigation Menu"
              className="md:hidden p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] transition-colors shrink-0"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 text-[#168653]" /> : <Menu className="w-5 h-5" />}
            </button>

            <Link
              href={user ? "/dashboard" : "/"}
              onClick={handleLogoClick}
              title="AgroAI Home & Scroll to Top"
              className="flex items-center gap-2 group shrink-0 active:scale-98 transition-transform cursor-pointer"
            >
              <div className="relative flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-white dark:bg-[#101B14] border border-[var(--border)] dark:border-[#1A2E22] p-1 shadow-xs group-hover:scale-105 transition-all overflow-hidden shrink-0">
                <Image
                  src="/logo.png"
                  alt="AgroAI Official Logo"
                  width={36}
                  height={36}
                  priority
                  className="object-contain w-full h-full"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-base sm:text-lg font-black tracking-tight text-[var(--text-primary)]">
                    AgroAI
                  </span>
                  <span className="hidden sm:inline-flex relative items-center px-2 py-0.5 rounded-full text-[9px] font-bold bg-[#168653]/15 dark:bg-[#10B981]/20 text-[#168653] dark:text-[#34D399] border border-[#168653]/30 dark:border-[#10B981]/40 overflow-hidden shadow-2xs group">
                    <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/25 dark:via-[#00F5A0]/25 to-transparent animate-verify-shimmer" />
                    <ShieldCheck className="w-2.5 h-2.5 mr-1 text-[#168653] dark:text-[#00F5A0] animate-verify-check shrink-0" />
                    Verified
                  </span>
                </div>
                <p className="text-[10px] text-[var(--text-secondary)] hidden 2xl:block truncate font-medium">
                  Predict &bull; Recommend &bull; Guide &bull; Grow
                </p>
              </div>
            </Link>
          </div>

          {/* Center: Global Search Trigger Button (Ctrl+K) */}
          <button
            onClick={() => setCommandOpen(true)}
            className="hidden md:flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl bg-[var(--surface-muted)]/70 hover:bg-[var(--surface-muted)] border border-[var(--border)] text-xs text-[var(--text-secondary)] transition-all cursor-pointer shadow-2xs max-w-sm w-full mx-3 lg:mx-4"
          >
            <Search className="w-3.5 h-3.5 text-[#168653] shrink-0" />
            <span className="flex-1 text-left font-medium truncate">
              {isTamil ? "AgroAI பக்கங்கள், கருவிகள், திட்டங்களைத் தேடுங்கள்..." : "Search AgroAI pages, tools, schemes..."}
            </span>
            <kbd className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-[var(--surface)] border border-[var(--border)] text-[var(--text-secondary)] shadow-2xs shrink-0">
              Ctrl K
            </kbd>
          </button>

          {/* Right Action Controls */}
          <div className="flex items-center gap-1 sm:gap-1.5 md:gap-2 shrink-0">
            {/* Mobile / Tablet Compact Search Trigger */}
            <button
              onClick={() => setCommandOpen(true)}
              aria-label="Search AgroAI"
              title="Search AgroAI"
              className="md:hidden p-1.5 rounded-lg border border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] transition-colors shrink-0"
            >
              <Search className="w-4 h-4 text-[#168653]" />
            </button>
            {/* Admin shortcut badge if staff */}
            {isStaff && (
              <Link
                href="/admin/dashboard"
                className="hidden lg:flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#D6A84B]/15 border border-[#D6A84B]/30 text-[#D6A84B] dark:text-[#E3BC6A] text-xs font-semibold hover:bg-[#D6A84B]/25 transition-all shrink-0"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>{isTamil ? "நிர்வாக பலகை" : "Admin Suite"}</span>
              </Link>
            )}

            {/* Notification Bell */}
            {user && (
              <div className="relative" ref={notificationRef}>
                <button
                  onClick={() => setNotificationsOpen(!notificationsOpen)}
                  aria-label="View notifications"
                  title="Field & Scheme Notifications"
                  className="relative p-1.5 sm:p-2 rounded-xl border border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  <Bell className="w-4 h-4" />
                  <span className="absolute top-1 right-1 sm:top-1.5 sm:right-1.5 w-2 h-2 rounded-full bg-[#EF4444] ring-2 ring-[var(--surface)] animate-pulse" />
                </button>

                {notificationsOpen && (
                  <div className="absolute right-0 mt-2 w-[calc(100vw-2rem)] sm:w-96 max-w-sm rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xl py-3 z-50 animate-fade-in">
                    <div className="px-4 pb-2 border-b border-[var(--border)] flex items-center justify-between">
                      <span className="text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                        <Bell className="w-3.5 h-3.5 text-[#168653]" />
                        {isTamil ? `வேளாண் எச்சரிக்கைகள் (${notifications.length})` : `Agricultural Alerts (${notifications.length})`}
                      </span>
                      <span className="text-[10px] text-[#168653] font-semibold">
                        {isTamil ? "வானிலை தகவல்" : "Live Agrometeorology"}
                      </span>
                    </div>

                    <div className="divide-y divide-[var(--border)] max-h-72 overflow-y-auto">
                      {notifications.map((n) => (
                        <Link
                          key={n.id}
                          href={n.link}
                          onClick={() => setNotificationsOpen(false)}
                          className="flex items-start gap-3 p-3 hover:bg-[var(--surface-muted)] transition-colors text-left"
                        >
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${n.iconColor}`}>
                            <n.icon className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-[var(--text-primary)] truncate">
                                {n.title}
                              </span>
                              <span className="text-[10px] text-[var(--text-secondary)] shrink-0">{n.time}</span>
                            </div>
                            <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 line-clamp-2">
                              {n.message}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>

                    <div className="px-4 pt-2 border-t border-[var(--border)] flex items-center justify-between text-xs">
                      <Link
                        href="/alerts"
                        onClick={() => setNotificationsOpen(false)}
                        className="text-[#168653] font-semibold hover:underline"
                      >
                        {isTamil ? "அனைத்து ஆலோசனைகளும் →" : "All Advisories →"}
                      </Link>
                      <button
                        onClick={() => setNotificationsOpen(false)}
                        className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-[11px] cursor-pointer"
                      >
                        {isTamil ? "மூடு" : "Dismiss"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Unified Language Switcher (Segmented switch with active highlighting on all screens) */}
            <div className="flex items-center rounded-xl bg-[var(--surface-muted)] p-0.5 border border-[var(--border)] text-xs font-medium shrink-0">
              <button
                type="button"
                onClick={() => setLanguage("en")}
                aria-label="Switch language to English"
                title="Switch language to English"
                className={`px-2 py-1 rounded-lg text-[11px] transition-all cursor-pointer ${
                  language === "en"
                    ? "bg-[#168653] text-white shadow-xs font-bold"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage("ta")}
                aria-label="தமிழுக்கு மாற்றவும்"
                title="தமிழுக்கு மாற்றவும்"
                className={`px-2 py-1 rounded-lg text-[11px] transition-all cursor-pointer ${
                  language === "ta"
                    ? "bg-[#168653] text-white shadow-xs font-bold"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                தமிழ்
              </button>
            </div>

            {/* Quick Action 2: 1-Click Global Theme Switcher */}
            <button
              type="button"
              onClick={cycleTheme}
              aria-label={`Current theme: ${theme}. Click to switch theme`}
              title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
              className="p-1.5 sm:p-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all cursor-pointer active:scale-95 shadow-2xs flex items-center justify-center focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[#16A34A] shrink-0"
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4 text-amber-400 fill-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-[#168653] fill-[#168653]" />
              )}
            </button>

            {/* User Profile with Dropdown (Authenticated) OR Guest Action Bar */}
            {user ? (
              <div className="relative shrink-0 pr-0.5 sm:pr-0" ref={profileDropdownRef}>
                <button
                  type="button"
                  onClick={() => setProfileDropdownOpen((prev) => !prev)}
                  aria-expanded={profileDropdownOpen}
                  aria-haspopup="true"
                  className={`flex items-center gap-1.5 sm:gap-2 p-1 sm:px-2.5 sm:py-1.5 rounded-xl border transition-all cursor-pointer group active:scale-95 shadow-2xs ${
                    profileDropdownOpen
                      ? "border-[#168653] bg-[var(--surface-muted)] ring-2 ring-[#168653]/25"
                      : "border-[var(--border)] hover:border-[#168653]/40 bg-[var(--surface)] hover:bg-[var(--surface-muted)]"
                  }`}
                >
                  <div className="relative">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-gradient-to-tr from-[#123B2A] to-[#168653] text-white font-black flex items-center justify-center text-xs shadow-xs shrink-0 ring-1 ring-[#168653]/30 group-hover:scale-105 transition-transform">
                      {user.full_name?.charAt(0).toUpperCase() || user.fullName?.charAt(0).toUpperCase() || "F"}
                    </div>
                    {/* Live Online Dot */}
                    <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[#10B981] ring-2 ring-[var(--surface)] animate-pulse" />
                  </div>
                  <div className="hidden sm:flex flex-col text-left">
                    <span className="text-xs font-bold text-[var(--text-primary)] truncate max-w-[130px] group-hover:text-[#168653] transition-colors">
                      {user.full_name || user.fullName || "Farmer"}
                    </span>
                    <span className="text-[10px] text-[#168653] dark:text-[#34D399] uppercase font-bold tracking-wider">
                      {user.role?.replace(/_/g, " ")}
                    </span>
                  </div>
                  <ChevronDown
                    className={`hidden sm:block w-3.5 h-3.5 text-[var(--text-secondary)] transition-transform duration-200 ${
                      profileDropdownOpen ? "rotate-180 text-[#168653]" : "group-hover:translate-y-0.5"
                    }`}
                  />
                </button>

                {/* Profile Animated Dropdown Menu */}
                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-72 sm:w-84 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-2xl py-2.5 z-50 animate-dropdown-enter divide-y divide-[var(--border)]">
                    {/* User Header Details */}
                    <div className="px-4 py-2">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#123B2A] to-[#168653] text-white font-black flex items-center justify-center text-base shadow-sm ring-2 ring-[#168653]/30 shrink-0">
                          {user.full_name?.charAt(0).toUpperCase() || user.fullName?.charAt(0).toUpperCase() || "F"}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h4 className="text-xs font-black text-[var(--text-primary)] truncate">
                              {user.full_name || user.fullName || "Farmer"}
                            </h4>
                          </div>
                          <p className="text-[11px] text-[var(--text-secondary)] truncate">
                            {user.email || "farmer@agroai.org"}
                          </p>
                          <div className="mt-1 flex items-center gap-1">
                            <span className="relative inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-bold bg-[#168653]/15 text-[#168653] dark:text-[#34D399] border border-[#168653]/30 overflow-hidden shadow-2xs">
                              <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/20 dark:via-[#00F5A0]/20 to-transparent animate-verify-shimmer" />
                              <ShieldCheck className="w-2.5 h-2.5 text-[#168653] dark:text-[#34D399] animate-verify-check shrink-0" />
                              Verified {user.role?.replace(/_/g, " ")}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Quick Access Navigation Links */}
                    <div className="py-2 px-2 space-y-0.5">
                      <Link
                        href="/dashboard"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-muted)] transition-colors group"
                      >
                        <LayoutDashboard className="w-4 h-4 text-[#168653] group-hover:scale-110 transition-transform" />
                        <span>{isTamil ? "முகப்பு பலகை" : "Farm Dashboard"}</span>
                      </Link>
                      <Link
                        href="/farms"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-muted)] transition-colors group"
                      >
                        <MapPin className="w-4 h-4 text-[#168653] group-hover:scale-110 transition-transform" />
                        <span>{isTamil ? "பதிவு செய்யப்பட்ட நிலங்கள்" : "My Registered Plots"}</span>
                      </Link>
                      <Link
                        href="/settings"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-muted)] transition-colors group"
                      >
                        <SettingsIcon className="w-4 h-4 text-[#168653] group-hover:scale-110 transition-transform" />
                        <span>{isTamil ? "அமைப்புகள் & விருப்பங்கள்" : "Settings & Regional Preferences"}</span>
                      </Link>

                      {isStaff && (
                        <>
                          <div className="pt-2 pb-1 px-3">
                            <span className="text-[10px] font-black uppercase tracking-wider text-[var(--text-secondary)]">
                              {isTamil ? "நிர்வாகக் கட்டுப்பாடு" : "Platform Controls"}
                            </span>
                          </div>
                          <Link
                            href="/admin/settings"
                            onClick={() => setProfileDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-muted)] transition-colors group"
                          >
                            <SlidersHorizontal className="w-4 h-4 text-[#10B981] group-hover:scale-110 transition-transform" />
                            <span>{isTamil ? "தள அமைப்புகள்" : "Page Limits & Alignment"}</span>
                          </Link>
                          <Link
                            href="/admin/roles"
                            onClick={() => setProfileDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-muted)] transition-colors group"
                          >
                            <ShieldCheck className="w-4 h-4 text-[#D6A84B] group-hover:scale-110 transition-transform" />
                            <span>{isTamil ? "அனுமதி மேலாண்மை (RBAC)" : "RBAC Roles & Permissions"}</span>
                          </Link>
                          <Link
                            href="/admin/cms"
                            onClick={() => setProfileDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-muted)] transition-colors group"
                          >
                            <Palette className="w-4 h-4 text-[#0EA5E9] group-hover:scale-110 transition-transform" />
                            <span>{isTamil ? "இணையதள தனிப்பயனாக்கம்" : "Website CMS Customizer"}</span>
                          </Link>
                          <Link
                            href="/admin/datasets"
                            onClick={() => setProfileDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--surface-muted)] transition-colors group"
                          >
                            <Boxes className="w-4 h-4 text-[#168653] group-hover:scale-110 transition-transform" />
                            <span>{isTamil ? "தரவுத்தொகுப்பு மேலாண்மை" : "Dataset Ingestion (Auto/Manual)"}</span>
                          </Link>
                        </>
                      )}
                    </div>

                    {/* Theme Switcher Segmented Control */}
                    <div className="p-3 bg-[var(--surface-muted)]/50">
                      <div className="flex items-center justify-between mb-2 px-1">
                        <span className="text-[11px] font-bold text-[var(--text-secondary)] flex items-center gap-1.5">
                          <Palette className="w-3.5 h-3.5 text-[#168653]" />
                          {isTamil ? "தோற்றம்" : "Theme"}
                        </span>
                        <span className="text-[10px] font-semibold text-[#168653] uppercase">
                          {theme}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[var(--surface)] border border-[var(--border)] shadow-2xs">
                        <button
                          type="button"
                          onClick={() => setThemeMode("light")}
                          className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer active:scale-95 ${
                            theme === "light"
                              ? "bg-white text-[#0B1F17] shadow-xs border border-[#16A34A]/30 ring-1 ring-[#16A34A]/20"
                              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-muted)]"
                          }`}
                        >
                          <Sun className={`w-3.5 h-3.5 ${theme === "light" ? "text-amber-500 fill-amber-500" : ""}`} />
                          <span>{isTamil ? "பகல்" : "Light"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setThemeMode("dark")}
                          className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer active:scale-95 ${
                            theme === "dark"
                              ? "bg-gradient-to-r from-[#11281E] to-[#0A261D] text-[#00F5A0] shadow-sm border border-[#00F5A0]/50 ring-1 ring-[#00F5A0]/40"
                              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-muted)]"
                          }`}
                        >
                          <Moon className={`w-3.5 h-3.5 ${theme === "dark" ? "text-[#00F5A0] fill-[#00F5A0]" : ""}`} />
                          <span>{isTamil ? "இரவு" : "Dark"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setTheme("system");
                            localStorage.setItem("agroai_theme", "system");
                            applyTheme("system");
                          }}
                          className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer active:scale-95 ${
                            theme === "system"
                              ? "bg-[#168653] text-white shadow-xs font-bold"
                              : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-muted)]"
                          }`}
                        >
                          <Laptop className="w-3.5 h-3.5" />
                          <span>{isTamil ? "தானியங்கு" : "Auto"}</span>
                        </button>
                      </div>
                    </div>

                    {/* Logout Option */}
                    <div className="p-2">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-[#DC2626] hover:bg-[#DC2626]/10 hover:border-[#DC2626]/20 border border-transparent transition-all cursor-pointer group active:scale-98"
                      >
                        <span className="flex items-center gap-2">
                          <LogOut className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
                          <span>{t.logout || (isTamil ? "வெளியேறு" : "Log Out")}</span>
                        </span>
                        <span className="text-[10px] text-[var(--text-secondary)] group-hover:text-[#DC2626] font-medium">
                          {isTamil ? "பாதுகாப்பான வெளியேற்றம் →" : "Safe Disconnect →"}
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="px-4 py-1.5 text-xs font-bold text-white bg-gradient-to-r from-[#123B2A] to-[#168653] hover:from-[#168653] hover:to-[#10B981] rounded-xl shadow-xs transition-all active:scale-95 flex items-center gap-1.5"
                >
                  <span>{t.login || "Login"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Slide-out Mobile Navigation Sheet / Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-fade-in"
          />

          <div className="relative w-4/5 max-w-xs bg-[var(--surface)] border-r border-[var(--border)] h-full flex flex-col justify-between p-4 z-10 shadow-2xl overflow-y-auto animate-slide-up">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-white dark:bg-[#16251B] border border-[var(--border)] p-1 flex items-center justify-center">
                    <Image src="/logo.png" alt="AgroAI" width={28} height={28} className="object-contain" />
                  </div>
                  <span className="text-sm font-black text-[var(--text-primary)]">AgroAI</span>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-muted)]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {navCategories.map((cat, cIdx) => (
                <div key={cat.title || cIdx} className="space-y-1">
                  <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                    {cat.title}
                  </p>
                  <div className="space-y-0.5">
                    {cat.items.map((item) => {
                      const isActive = pathname === item.href;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                            isActive
                              ? "bg-[#168653] text-white font-bold"
                              : "text-[var(--text-primary)] hover:bg-[var(--surface-muted)]"
                          }`}
                        >
                          <item.icon className="w-4 h-4" />
                          <span>{item.name}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[var(--border)] space-y-3">
              <div className="flex items-center justify-between px-2">
                <span className="text-xs font-bold text-[var(--text-secondary)]">
                  {isTamil ? "தோற்றம்" : "Theme"}
                </span>
                <button
                  type="button"
                  onClick={cycleTheme}
                  aria-label="Toggle Theme in mobile drawer"
                  className="px-3 py-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--text-primary)] font-bold text-xs flex items-center gap-2 active:scale-95 transition-all cursor-pointer"
                >
                  {theme === "dark" ? (
                    <>
                      <Sun className="w-4 h-4 text-amber-400 fill-amber-400" />
                      <span>{isTamil ? "பகல்" : "Light"}</span>
                    </>
                  ) : (
                    <>
                      <Moon className="w-4 h-4 text-[#168653] fill-[#168653]" />
                      <span>{isTamil ? "இரவு" : "Dark"}</span>
                    </>
                  )}
                </button>
              </div>

              <div className="text-center text-[10px] text-[var(--text-secondary)]">
                AgroAI &bull; Predict. Recommend. Guide. Grow.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Global Command Menu Dialog (Ctrl+K) */}
      <CommandMenu isOpen={commandOpen} onClose={() => setCommandOpen(false)} />
    </>
  );
};
