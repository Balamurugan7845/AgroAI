"use client";

import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useI18n } from "@/lib/i18n";
import { api } from "@/lib/api-client";
import { Farm, CultivationPlan, FarmActivity } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  AlertCircle,
  Filter,
  Check,
  ChevronRight,
  Sparkles,
} from "lucide-react";

export default function CalendarPage() {
  const { t, language } = useI18n();

  const [farms, setFarms] = useState<Farm[]>([]);
  const [plans, setPlans] = useState<CultivationPlan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<CultivationPlan | null>(null);
  const [activities, setActivities] = useState<FarmActivity[]>([]);
  const [stageFilter, setStageFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCalendarData();
  }, []);

  const loadCalendarData = async () => {
    setLoading(true);
    try {
      const farmsData = await api.get<Farm[]>("/farms");
      setFarms(farmsData);
      if (farmsData.length > 0) {
        const plansData = await api.get<CultivationPlan[]>(`/farms/${farmsData[0].id}/plans`);
        setPlans(plansData);
        if (plansData.length > 0) {
          selectPlan(plansData[0]);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const selectPlan = async (plan: CultivationPlan) => {
    setSelectedPlan(plan);
    try {
      const actData = await api.get<FarmActivity[]>(`/plans/${plan.id}/calendar`);
      setActivities(actData);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateStatus = async (activityId: number, newStatus: string) => {
    try {
      await api.patch(`/activities/${activityId}`, { status: newStatus });
      setActivities((prev) =>
        prev.map((a) => (a.id === activityId ? { ...a, status: newStatus as any } : a))
      );
    } catch (err: any) {
      alert(err.message || "Failed to update activity");
    }
  };

  const filteredActivities = activities.filter((act) => {
    if (stageFilter === "all") return true;
    return act.growth_stage === stageFilter;
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">{t.calendar}</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Chronological agricultural workflow from soil preparation to harvest with verified phenological timings.
            </p>
          </div>

          {/* Plan Selector */}
          {plans.length > 0 && (
            <select
              value={selectedPlan?.id || ""}
              onChange={(e) => {
                const found = plans.find((p) => p.id === parseInt(e.target.value));
                if (found) selectPlan(found);
              }}
              className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200"
            >
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.plan_name} ({p.season})
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Stage Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="font-semibold text-slate-500 dark:text-slate-400 shrink-0 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Stage:
          </span>
          {["all", "pre_planting", "initial", "vegetative", "flowering", "grain_filling", "ripening", "harvest"].map(
            (stg) => (
              <button
                key={stg}
                onClick={() => setStageFilter(stg)}
                className={`px-3 py-1 rounded-full whitespace-nowrap capitalize transition-colors ${
                  stageFilter === stg
                    ? "bg-emerald-700 text-white font-semibold"
                    : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                }`}
              >
                {stg.replace("_", " ")}
              </button>
            )
          )}
        </div>

        {/* Timeline Activities List */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
          {filteredActivities.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400 dark:text-slate-500">
              No tasks scheduled for this stage filter.
            </div>
          ) : (
            filteredActivities.map((act) => {
              const isCompleted = act.status === "completed";
              const isProgress = act.status === "in_progress";

              return (
                <div
                  key={act.id}
                  className={`p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 transition-colors ${
                    isCompleted ? "bg-slate-50/50 dark:bg-slate-800/30" : "hover:bg-slate-50/30 dark:hover:bg-slate-800/40"
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <button
                      onClick={() =>
                        handleUpdateStatus(act.id, isCompleted ? "pending" : "completed")
                      }
                      title={isCompleted ? "Mark Pending" : "Mark Completed"}
                      className={`w-6 h-6 rounded-lg mt-0.5 flex items-center justify-center shrink-0 transition-colors ${
                        isCompleted
                          ? "bg-emerald-600 text-white shadow-xs"
                          : "border-2 border-slate-300 dark:border-slate-600 hover:border-emerald-600 dark:hover:border-emerald-500"
                      }`}
                    >
                      {isCompleted && <Check className="w-4 h-4 stroke-[3]" />}
                    </button>

                    <div>
                      <div className="flex items-center gap-2">
                        <h3
                          className={`text-sm font-bold ${
                            isCompleted ? "text-slate-400 dark:text-slate-500 line-through" : "text-slate-900 dark:text-slate-100"
                          }`}
                        >
                          {language === "ta" && act.tamil_title ? act.tamil_title : act.title}
                        </h3>
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                          {act.growth_stage?.replace("_", " ")}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed max-w-2xl">
                        {language === "ta" && act.tamil_description
                          ? act.tamil_description
                          : act.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
                    <div className="text-right">
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 block">
                        {formatDate(act.scheduled_date)}
                      </span>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500">
                        Due: {formatDate(act.due_date)}
                      </span>
                    </div>

                    {/* Quick status dropdown */}
                    <select
                      value={act.status}
                      onChange={(e) => handleUpdateStatus(act.id, e.target.value)}
                      className={`text-[11px] font-semibold rounded-md px-2 py-1 border transition-colors ${
                        isCompleted
                          ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
                          : isProgress
                          ? "bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300 border-sky-200 dark:border-sky-800"
                          : "bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800"
                      }`}
                    >
                      <option value="pending">Pending</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                      <option value="skipped">Skipped</option>
                    </select>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
