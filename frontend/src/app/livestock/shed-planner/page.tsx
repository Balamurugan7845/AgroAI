"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Layers } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import LivestockShedPlanner from "@/components/livestock/LivestockShedPlanner";

export default function LivestockShedPlannerPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6 pb-10">
        <div className="flex items-center gap-3">
          <Link
            href="/livestock"
            className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white shadow-xs transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              Cow Shed, Goat Shed & Poultry Shelter Planner
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Calculate construction materials, welfare floor space norms, and explore MGNREGS 100% grant assistance.
            </p>
          </div>
        </div>

        <LivestockShedPlanner />
      </div>
    </DashboardLayout>
  );
}

