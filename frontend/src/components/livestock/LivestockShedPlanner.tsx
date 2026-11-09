"use client";

import React, { useState, useEffect } from "react";
import {
  Building2,
  DollarSign,
  CheckCircle2,
  AlertTriangle,
  Info,
  Layers,
  Wrench,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";
import { api } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n";

export default function LivestockShedPlanner() {
  const { language } = useI18n();
  const isTamil = language === "ta";

  const [livestockType, setLivestockType] = useState<"cow" | "goat" | "poultry">("cow");
  const [animalCount, setAnimalCount] = useState<number>(2);
  const [loading, setLoading] = useState(false);
  const [shedPlan, setShedPlan] = useState<any>(null);

  const fetchShedPlan = async () => {
    try {
      setLoading(true);
      const res = await api.post("/livestock/sheds/plan", {
        livestockType,
        animalCount,
      });
      if (res?.plan) {
        setShedPlan(res.plan);
      }
    } catch (err) {
      console.error("Failed to plan shed:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShedPlan();
  }, [livestockType, animalCount]);

  return (
    <div className="space-y-6">
      {/* Category Tabs */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { id: "cow", label: isTamil ? "மாட்டுக் கொட்டகை" : "Cow Shed (மாட்டுக் கொட்டகை)", icon: "🐄" },
          { id: "goat", label: isTamil ? "ஆட்டுக் கொட்டகை" : "Goat Shed (பரண் முறை)", icon: "🐐" },
          { id: "poultry", label: isTamil ? "கோழிப் பண்ணை கொட்டகை" : "Poultry Night Shelter", icon: "🐓" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setLivestockType(tab.id as any);
              if (tab.id === "cow") setAnimalCount(2);
              else if (tab.id === "goat") setAnimalCount(10);
              else setAnimalCount(100);
            }}
            className={`p-4 rounded-2xl border text-left transition flex items-center gap-3 ${
              livestockType === tab.id
                ? "bg-emerald-50 dark:bg-emerald-950/80 border-emerald-400 dark:border-emerald-500/60 shadow-sm"
                : "bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white shadow-xs"
            }`}
          >
            <span className="text-2xl">{tab.icon}</span>
            <div>
              <p className={`font-bold text-xs sm:text-sm ${livestockType === tab.id ? "text-emerald-800 dark:text-emerald-300" : "text-slate-900 dark:text-white"}`}>
                {tab.label}
              </p>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">
                {tab.id === "cow" ? "MGNREGS 2-4 Cows" : tab.id === "goat" ? "Slatted Floor Design" : "Deep Litter Bio-secure"}
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Animal Count Control Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-300 block">
            Target Animal Herd Size:
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Adjust count to calculate required floor area, structural steel, concrete, and subsidy eligibility.
          </span>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="number"
            min="1"
            max="500"
            value={animalCount}
            onChange={(e) => setAnimalCount(Math.max(1, Number(e.target.value)))}
            className="w-24 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-center font-bold text-emerald-600 dark:text-emerald-400 text-sm focus:outline-none focus:border-emerald-500"
          />
          <span className="text-xs text-slate-600 dark:text-slate-400">
            {livestockType === "cow" ? "Cows" : livestockType === "goat" ? "Goats" : "Hens"}
          </span>
        </div>
      </div>

      {/* Plan Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Space & Welfare Norms (6 cols) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h3 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Recommended Space (Animal Welfare Norms)</span>
            </h3>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400 block text-[11px]">Covered Roofed Area:</span>
                <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                  {shedPlan?.recommendedSpace?.coveredAreaSqFt || 0} <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">Sq. Ft.</span>
                </p>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">Weather-protected shelter</span>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400 block text-[11px]">Open Exercise Yard / Paddock:</span>
                <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                  {shedPlan?.recommendedSpace?.openPaddockSqFt || 0} <span className="text-xs text-amber-600 dark:text-amber-400 font-semibold">Sq. Ft.</span>
                </p>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">Sunlight & natural movement</span>
              </div>
            </div>

            <p className="text-[11px] text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 p-2.5 rounded-xl border border-emerald-200 dark:border-emerald-500/30">
              ✓ {shedPlan?.recommendedSpace?.animalWelfareGuideline}
            </p>
          </div>

          {/* Construction Cost Breakdown */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h3 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Estimated Construction Budget</span>
            </h3>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300">
                <span>Roofing & Tubular Steel Frame:</span>
                <span className="font-bold text-slate-900 dark:text-white">₹ {shedPlan?.costBreakdown?.roofingAndStructure?.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300">
                <span>Grooved Non-Slip Concrete Flooring & Drainage:</span>
                <span className="font-bold text-slate-900 dark:text-white">₹ {shedPlan?.costBreakdown?.flooringAndDrainage?.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300">
                <span>Feeding Mangers & Water Troughs:</span>
                <span className="font-bold text-slate-900 dark:text-white">₹ {shedPlan?.costBreakdown?.mangersAndPipelines?.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between p-2.5 rounded-lg bg-emerald-50/70 dark:bg-slate-800/80 font-bold text-sm text-slate-900 dark:text-white border border-emerald-200 dark:border-slate-700">
                <span>Total Gross Construction Cost:</span>
                <span className="text-emerald-700 dark:text-emerald-400">₹ {shedPlan?.costBreakdown?.grossConstructionBudget?.toLocaleString("en-IN")}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Government Assistance & Subsidy Card (6 cols) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-800 via-emerald-900 to-teal-950 dark:from-emerald-950/60 dark:via-slate-900 dark:to-slate-950 border border-emerald-700/50 dark:border-emerald-500/40 space-y-4 shadow-xl text-white">
            <div className="flex items-center justify-between">
              <span className="px-2.5 py-1 rounded-full bg-emerald-400 text-slate-950 text-[10px] font-extrabold uppercase">
                Government Convergence Subsidy
              </span>
              <span className="text-emerald-300 font-bold text-xs">
                {shedPlan?.governmentAssistance?.subsidyPercentage}% Subsidy
              </span>
            </div>

            <div>
              <h4 className="font-bold text-white text-base">
                {shedPlan?.governmentAssistance?.schemeName}
              </h4>
              <p className="text-xs text-emerald-100 dark:text-slate-300 mt-1">
                Centrally sponsored grant through Rural Development & Panchayat Raj Department, Tamil Nadu.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-emerald-950/80 border border-emerald-500/50">
                <span className="text-emerald-300 font-semibold block text-[11px]">Govt. Subsidy Grant:</span>
                <p className="text-2xl font-black text-emerald-200 mt-1">
                  ₹ {shedPlan?.governmentAssistance?.estimatedSubsidyAmount?.toLocaleString("en-IN")}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-700">
                <span className="text-slate-300 font-semibold block text-[11px]">Farmer Net Contribution:</span>
                <p className="text-2xl font-black text-white mt-1">
                  ₹ {shedPlan?.governmentAssistance?.estimatedFarmerContribution?.toLocaleString("en-IN")}
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-amber-950/60 border border-amber-500/40 text-[11px] text-amber-200/90 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <p>
                {shedPlan?.governmentAssistance?.disclaimer}
              </p>
            </div>
          </div>

          {/* Essential Equipment Checklist */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h3 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm flex items-center gap-2">
              <Wrench className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Bio-security & Welfare Equipment Checklist</span>
            </h3>

            <div className="space-y-2 text-xs">
              {(shedPlan?.equipmentChecklist || []).map((eq: any, i: number) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800"
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-slate-800 dark:text-slate-200">{eq.item}</span>
                  </div>
                  <span className="text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                    ≈ ₹{eq.estimatedCost.toLocaleString("en-IN")}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

