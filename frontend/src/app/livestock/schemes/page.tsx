"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Building2 } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import LivestockSchemeFinder from "@/components/livestock/LivestockSchemeFinder";

export default function LivestockSchemesPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6 pb-10">
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#11281E] border border-slate-200/90 dark:border-[#1E4434] shadow-sm flex items-center gap-3.5 transition-colors">
          <Link
            href="/livestock"
            aria-label="Back to Livestock Management"
            className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-[#173629] dark:hover:bg-[#1E4434] border border-slate-200 dark:border-[#1E4434] text-slate-700 dark:text-emerald-300 shadow-xs transition shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-lg sm:text-xl md:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2 tracking-tight">
              <span className="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-950/80 border border-emerald-300 dark:border-emerald-700/60 flex items-center justify-center shrink-0">
                <Building2 className="w-4 h-4 text-emerald-700 dark:text-[#00F5A0]" />
              </span>
              Official Livestock Government Schemes & Eligibility
            </h1>
            <p className="text-xs text-slate-600 dark:text-emerald-200/70 mt-0.5">
              Tamil Nadu Animal Husbandry Department & Central Government Subsidies, Free Animal Distribution & Insurance Schemes.
            </p>
          </div>
        </div>

        <LivestockSchemeFinder />
      </div>
    </DashboardLayout>
  );
}

