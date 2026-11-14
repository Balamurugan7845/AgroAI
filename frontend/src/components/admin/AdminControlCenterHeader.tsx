"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import {
  BotMessageSquare,
  BrainCircuit,
  Landmark,
  Users,
  ShieldCheck,
  History,
  Building2,
  Sparkles,
  Boxes,
  SlidersHorizontal,
} from "lucide-react";

interface AdminHeaderProps {
  activeTab?: "assistant" | "predictions" | "schemes" | "users" | "roles" | "audit-logs" | "dashboard" | "crops" | "livestock" | "cms" | "datasets" | "settings";
}

interface NavButton {
  tabKey: "assistant" | "predictions" | "schemes" | "users" | "roles" | "audit-logs" | "livestock" | "cms" | "datasets" | "settings";
  href: string;
  label: string;
  icon: React.ElementType;
}

const NAV_BUTTONS: NavButton[] = [
  {
    tabKey: "settings",
    href: "/admin/settings",
    label: "Page Limits & Settings",
    icon: SlidersHorizontal,
  },
  {
    tabKey: "livestock",
    href: "/admin/livestock",
    label: "Livestock Schemes",
    icon: Building2,
  },
  {
    tabKey: "schemes",
    href: "/admin/schemes",
    label: "Agri Schemes CMS",
    icon: Landmark,
  },
  {
    tabKey: "predictions",
    href: "/admin/predictions",
    label: "AI Predictions & ML",
    icon: BrainCircuit,
  },
  {
    tabKey: "assistant",
    href: "/admin/assistant",
    label: "Voice AI Maintainer",
    icon: BotMessageSquare,
  },
  {
    tabKey: "cms",
    href: "/admin/cms",
    label: "Website Customizer",
    icon: Sparkles,
  },
  {
    tabKey: "datasets",
    href: "/admin/datasets",
    label: "Datasets Ingest",
    icon: Boxes,
  },
  {
    tabKey: "users",
    href: "/admin/users",
    label: "User & Roles",
    icon: Users,
  },
  {
    tabKey: "roles",
    href: "/admin/roles",
    label: "RBAC Matrix",
    icon: ShieldCheck,
  },
  {
    tabKey: "audit-logs",
    href: "/admin/audit-logs",
    label: "Audit Trail",
    icon: History,
  },
];

export function AdminControlCenterHeader({ activeTab }: AdminHeaderProps) {
  const { user } = useAuth();
  const pathname = usePathname();

  const currentTab = activeTab || (
    pathname.includes("/admin/settings") ? "settings" :
    pathname.includes("/admin/livestock") ? "livestock" :
    pathname.includes("/admin/cms") ? "cms" :
    pathname.includes("/admin/datasets") ? "datasets" :
    pathname.includes("/admin/assistant") ? "assistant" :
    pathname.includes("/admin/predictions") ? "predictions" :
    pathname.includes("/admin/schemes") ? "schemes" :
    pathname.includes("/admin/users") ? "users" :
    pathname.includes("/admin/roles") ? "roles" :
    pathname.includes("/admin/audit-logs") ? "audit-logs" :
    "dashboard"
  );

  return (
    <div className="rounded-2xl sm:rounded-3xl bg-gradient-to-r from-[#0B2516] via-[#0F2F1D] to-[#123623] text-white p-5 sm:p-6 border border-[#1B4B2E] shadow-xl relative overflow-hidden">
      {/* Ambient background glows */}
      <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 bg-[#00F5A0]/10 rounded-full blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 bg-[#168653]/15 rounded-full blur-3xl" />

      <div className="relative z-10 flex flex-col 2xl:flex-row 2xl:items-center justify-between gap-5">
        {/* Left Side: Title & Role Badge */}
        <div className="space-y-1.5 flex-1 min-w-0">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#183B27] border border-[#265337] text-[11px] font-semibold text-[#86EFAC]/90">
            <ShieldCheck className="w-3.5 h-3.5 text-[#86EFAC]" />
            <span>Role-Based Access Control Active &bull; {user?.role?.toUpperCase() || "SUPER_ADMIN"}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            Admin Control Center
          </h1>
          <p className="text-xs sm:text-sm text-[#D1D5DB] font-normal leading-relaxed max-w-2xl">
            Platform governance, government scheme publishing workflow, livestock subsidies, user role management, and audit trails.
          </p>
        </div>

        {/* Right Side: Responsive Multi-Col Grid with no clipping */}
        <div className="w-full 2xl:w-auto 2xl:max-w-2xl">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {NAV_BUTTONS.map((btn) => {
              const Icon = btn.icon;
              const isActive = currentTab === btn.tabKey;

              return (
                <Link
                  key={btn.tabKey}
                  href={btn.href}
                  className={`px-3 py-2 rounded-xl font-bold text-[11px] sm:text-xs flex items-center justify-start gap-2 transition-all duration-200 active:scale-95 border min-w-0 ${
                    isActive
                      ? "bg-[#00F5A0] text-[#0A2216] border-[#00F5A0] shadow-md shadow-[#00F5A0]/20 ring-1 ring-[#00F5A0]"
                      : "bg-[#183B27]/85 hover:bg-[#204E34] text-emerald-100 hover:text-white border-[#265337] hover:border-[#00F5A0]/40 backdrop-blur-md"
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isActive ? "text-[#0A2216]" : "text-[#00F5A0]"
                    }`}
                  />
                  <span className="truncate">{btn.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
