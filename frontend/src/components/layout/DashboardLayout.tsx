"use client";

import React, { useEffect } from "react";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
import { Footer } from "./Footer";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Landmark,
  BotMessageSquare,
  Sprout,
  BrainCircuit,
  ShieldAlert,
  CloudSun
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth-context";

interface DashboardLayoutProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  showSidebar?: boolean;
}

const PUBLIC_PAGES_NO_SIDEBAR = [
  "/",
  "/about",
  "/features",
  "/contact",
  "/privacy-policy",
];

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
  requireAuth = true,
  showSidebar,
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useI18n();
  const { user, isLoading } = useAuth();
  const mainRef = React.useRef<HTMLElement>(null);

  // Scroll main container to top smoothly on navigation
  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.scrollTop = 0;
    }
  }, [pathname]);

  useEffect(() => {
    if (requireAuth && !isLoading && !user) {
      router.push("/login");
    }
  }, [user, isLoading, router, requireAuth]);

  const userRoleLower = (user?.role || "").toLowerCase().replace(/[\s-]/g, "_");
  const isAdmin = Boolean(
    user && ["super_admin", "superadmin", "admin"].includes(userRoleLower)
  );
  const isStaff = Boolean(
    user && ["super_admin", "superadmin", "admin", "expert", "content_manager", "support_staff"].includes(userRoleLower)
  );

  const mobileNav = user
    ? [
        { name: "Home", href: "/dashboard", icon: LayoutDashboard },
        { name: "Schemes", href: "/schemes", icon: Landmark },
        { name: "Voice AI", href: "/assistant", icon: BotMessageSquare, isCenter: true },
        { name: "Predictions", href: "/yield-prediction", icon: BrainCircuit },
        isAdmin || isStaff
          ? { name: "Admin", href: "/admin/dashboard", icon: ShieldAlert }
          : { name: "Crops", href: "/crops", icon: Sprout },
      ]
    : [
        { name: "Home", href: "/", icon: LayoutDashboard },
        { name: "Schemes", href: "/schemes", icon: Landmark },
        { name: "Voice AI", href: "/assistant", icon: BotMessageSquare, isCenter: true },
        { name: "Weather", href: "/weather", icon: CloudSun },
        { name: "About", href: "/about", icon: Sprout },
      ];

  if (requireAuth && isLoading) {
    return (
      <div className="min-h-screen bg-[var(--background)] flex flex-col items-center justify-center font-sans p-4 animate-fade-in">
        <div className="relative flex items-center justify-center mb-5">
          <div className="w-16 h-16 rounded-full border-2 border-[#168653]/20 border-t-[#168653] dark:border-t-[#00F5A0] animate-spin" />
          <div
            className="absolute w-12 h-12 rounded-full border-2 border-[#D9F99D]/30 border-b-[#168653] animate-spin"
            style={{ animationDirection: "reverse", animationDuration: "1.4s" }}
          />
          <div className="absolute w-9 h-9 rounded-2xl bg-[#168653]/15 dark:bg-[#10B981]/20 flex items-center justify-center animate-subtle-float">
            <Sprout className="w-5 h-5 text-[#168653] dark:text-[#00F5A0] animate-pulse" />
          </div>
        </div>
        <div className="flex flex-col items-center gap-1.5 text-center">
          <div className="flex items-center gap-2">
            <span className="text-sm font-black text-[var(--text-primary)]">AgroAI</span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#168653]/15 text-[#168653] dark:text-[#34D399] border border-[#168653]/30">
              Session Verification
            </span>
          </div>
          <p className="text-xs text-[var(--text-secondary)] animate-pulse font-medium">
            Verifying agricultural credentials & secure telemetry...
          </p>
        </div>
      </div>
    );
  }

  if (requireAuth && !user) {
    return null;
  }

  // Role Guard: Block non-admins from accessing /admin routes
  if (user && pathname.startsWith("/admin") && !isAdmin && !isStaff) {
    return (
      <div className="h-[100dvh] bg-[var(--background)] flex flex-col font-sans text-[var(--text-primary)]">
        <Header />
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="max-w-md w-full p-6 sm:p-8 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xl text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto shadow-xs">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-lg font-black text-[var(--text-primary)]">
                Access Restricted / அணுகல் மறுக்கப்பட்டது
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-1.5 leading-relaxed">
                This administrative section requires administrator clearance. Your current active account role is <span className="font-bold text-[#168653] dark:text-[#00F5A0] uppercase">&ldquo;{userRoleLower}&rdquo;</span>.
              </p>
            </div>
            <div className="pt-2">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#168653] hover:bg-[#123B2A] text-white font-bold text-xs shadow-md transition-all active:scale-95 cursor-pointer"
              >
                <Sprout className="w-4 h-4" />
                <span>Return to Farmer Dashboard (முகப்பு பலகை)</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isPublicNoSidebarRoute = PUBLIC_PAGES_NO_SIDEBAR.some(
    (p) => pathname === p || (p !== "/" && pathname.startsWith(p))
  );

  const shouldShowSidebar = showSidebar !== undefined ? showSidebar : !isPublicNoSidebarRoute;

  // 1. Full-Width Public Page Layout (No Sidebar, Edge-to-Edge Footer, Natural Window Scroll)
  if (!shouldShowSidebar) {
    return (
      <div className="min-h-screen bg-[var(--background)] flex flex-col font-sans text-[var(--text-primary)]">
        {/* Top Global Navigation Bar */}
        <Header />

        {/* Public Content Container (Natural Browser Window Scrolling) */}
        <main ref={mainRef} className="flex-1 w-full animate-page-enter">
          {children}
        </main>

        {/* 100% Full-Width Public Footer spanning edge-to-edge */}
        <Footer />
      </div>
    );
  }

  // 2. Authenticated App Dashboard Layout (With Sidebar & Inner Viewport Scroll)
  return (
    <div className="h-[100dvh] bg-[var(--background)] flex flex-col font-sans text-[var(--text-primary)] overflow-hidden">
      {/* Top Global Navigation Bar */}
      <Header />

      {/* Main Content Area with Desktop Sidebar */}
      <div className="flex-1 flex w-full max-w-[1600px] 2xl:max-w-[1800px] mx-auto overflow-hidden min-h-0">
        <Sidebar />
        <main
          ref={mainRef}
          className={`flex-1 min-h-0 ${
            pathname === "/assistant"
              ? "flex flex-col p-2 sm:p-3 md:p-3.5 pb-24 md:pb-3.5 overflow-hidden"
              : "p-2.5 sm:p-4 md:p-5 lg:p-6 pb-36 sm:pb-28 md:pb-12 overflow-y-auto overflow-x-hidden scrollbar-thin overscroll-contain"
          }`}
        >
          {pathname === "/assistant" ? (
            <div className="flex-1 flex flex-col min-h-0 overflow-hidden w-full">
              {children}
            </div>
          ) : (
            <div className="min-h-full flex flex-col justify-between w-full">
              <div className="w-full animate-page-enter">
                {children}
              </div>
              <div className="shrink-0 pt-10 pb-4">
                <Footer variant="dashboard" />
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 border-t border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-md z-40 flex items-center justify-around pt-2 pb-[max(0.6rem,env(safe-area-inset-bottom))] px-2 shadow-lg"
      >
        {mobileNav.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/dashboard" && item.href !== "/" && pathname.startsWith(item.href));

          if (item.isCenter) {
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                onClick={(e) => {
                  if (pathname === item.href) e.preventDefault();
                }}
                className="flex flex-col items-center -mt-5 group shrink-0"
              >
                <div className={`w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-transform group-hover:scale-105 active:scale-95 ${
                  isActive
                    ? "bg-[#168653] text-white ring-4 ring-[#168653]/30"
                    : "bg-[#123B2A] text-white shadow-[#123B2A]/30"
                }`}>
                  <item.icon className="w-5 h-5" />
                </div>
                <span className={`text-[10px] mt-1 font-bold ${
                  isActive ? "text-[#168653] font-extrabold" : "text-[var(--text-secondary)]"
                }`}>
                  {item.name}
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={true}
              onClick={(e) => {
                if (pathname === item.href) e.preventDefault();
              }}
              className={`flex flex-col items-center py-1 px-1 sm:px-2.5 rounded-lg transition-colors group flex-1 max-w-[72px] sm:max-w-none text-center min-w-0 ${
                isActive ? "text-[#168653]" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <item.icon className={`w-5 h-5 transition-transform group-hover:scale-110 shrink-0 ${
                isActive ? "text-[#168653]" : "text-[var(--text-secondary)]"
              }`} />
              <span className={`text-[10px] mt-0.5 truncate max-w-full ${isActive ? "font-bold text-[#168653]" : "font-medium"}`}>
                {item.name}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};
