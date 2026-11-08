"use client";

import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useI18n } from "@/lib/i18n";
import { api } from "@/lib/api-client";
import {
  Bell,
  AlertTriangle,
  CloudRain,
  Flame,
  FlaskConical,
  CalendarCheck,
  CheckCircle2,
  ShieldAlert,
  Info,
} from "lucide-react";

interface AlertItem {
  id: string;
  severity: "critical" | "high" | "medium" | "low";
  category: string;
  title: string;
  tamil_title: string;
  farm_name: string;
  message: string;
  tamil_message: string;
  date: string;
}

export default function AlertsPage() {
  const { t, language } = useI18n();

  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterSeverity, setFilterSeverity] = useState<string>("all");

  useEffect(() => {
    loadAlerts();
  }, []);

  const loadAlerts = async () => {
    setLoading(true);
    try {
      const data = await api.get<AlertItem[]>("/alerts");
      setAlerts(Array.isArray(data) ? data : []);
    } catch {
      setAlerts([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredAlerts = alerts.filter(
    (a) => filterSeverity === "all" || a.severity === filterSeverity
  );

  return (
    <DashboardLayout requireAuth={false}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Bell className="w-5 h-5 text-emerald-600" />
                {language === "ta" ? "வேளாண் வானிலை & பண்ணை எச்சரிக்கைகள்" : "Agro-Advisories & Real-Time Alerts"}
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300">
                Live Sensor & Forecast Feeds
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Automated agronomic warnings synthesized from Open-Meteo microclimates, soil test chemistry, and calendar schedules.
            </p>
          </div>

          {/* Filter */}
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-slate-500 dark:text-slate-400">Filter:</span>
            <select
              value={filterSeverity}
              onChange={(e) => setFilterSeverity(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-medium text-slate-700 dark:text-slate-200 shadow-xs focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">All Alerts</option>
              <option value="critical">Critical</option>
              <option value="high">High Priority</option>
              <option value="medium">Medium / Reminders</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="py-20 text-center text-slate-500 dark:text-slate-400 text-xs">
            Synthesizing farm hazards, rain forecasts, and soil reports...
          </div>
        ) : filteredAlerts.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">No Active Alerts</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              All registered plots are currently operating within safe agrometeorological and soil parameters.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredAlerts.map((alert) => {
              const isCrit = alert.severity === "critical";
              const isHigh = alert.severity === "high";

              return (
                <div
                  key={alert.id}
                  className={`p-5 rounded-2xl border transition-all shadow-xs ${
                    isCrit
                      ? "bg-red-50/60 dark:bg-red-950/30 border-red-200 dark:border-red-900/50 text-red-950 dark:text-red-200"
                      : isHigh
                      ? "bg-amber-50/60 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/50 text-amber-950 dark:text-amber-200"
                      : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2">
                      {isCrit ? (
                        <CloudRain className="w-5 h-5 text-red-600 shrink-0" />
                      ) : isHigh ? (
                        <FlaskConical className="w-5 h-5 text-amber-600 shrink-0" />
                      ) : (
                        <CalendarCheck className="w-5 h-5 text-emerald-600 shrink-0" />
                      )}
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider block opacity-70">
                          {alert.category} • {alert.farm_name}
                        </span>
                        <h3 className="text-sm font-bold">
                          {language === "ta" ? alert.tamil_title : alert.title}
                        </h3>
                      </div>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                        isCrit
                          ? "bg-red-200 dark:bg-red-900/60 text-red-800 dark:text-red-200"
                          : isHigh
                          ? "bg-amber-200 dark:bg-amber-900/60 text-amber-900 dark:text-amber-200"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      {alert.severity}
                    </span>
                  </div>

                  <p className="text-xs leading-relaxed opacity-90 pl-7">
                    {language === "ta" ? alert.tamil_message : alert.message}
                  </p>

                  <div className="mt-3 pt-2.5 border-t border-black/5 dark:border-white/5 flex items-center justify-between text-[10px] opacity-70 pl-7">
                    <span>Observed: {alert.date}</span>
                    <span className="font-semibold text-emerald-700 dark:text-emerald-400">Action Suggested</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
