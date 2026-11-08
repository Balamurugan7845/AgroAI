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
        <div className="flex items-center gap-3">
          <Link
            href="/livestock"
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white flex items-center gap-2">
              <Building2 className="w-6 h-6 text-emerald-400" />
              Official Livestock Government Schemes & Eligibility
            </h1>
            <p className="text-xs text-slate-400">
              Tamil Nadu Animal Husbandry Department & Central Government Subsidies, Free Animal Distribution & Insurance Schemes.
            </p>
          </div>
        </div>

        <LivestockSchemeFinder />
      </div>
    </DashboardLayout>
  );
}

