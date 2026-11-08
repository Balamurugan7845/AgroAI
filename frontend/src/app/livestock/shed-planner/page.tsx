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
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white flex items-center gap-2">
              <Layers className="w-6 h-6 text-emerald-400" />
              Cow Shed, Goat Shed & Poultry Shelter Planner
            </h1>
            <p className="text-xs text-slate-400">
              Calculate construction materials, welfare floor space norms, and explore MGNREGS 100% grant assistance.
            </p>
          </div>
        </div>

        <LivestockShedPlanner />
      </div>
    </DashboardLayout>
  );
}

