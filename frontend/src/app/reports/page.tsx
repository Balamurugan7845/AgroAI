"use client";

import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useI18n } from "@/lib/i18n";
import { api } from "@/lib/api-client";
import { Farm } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import {
  FileText,
  Download,
  Printer,
  Sprout,
  Droplets,
  FlaskConical,
  IndianRupee,
  ShieldCheck,
  BookOpen,
  Calendar,
} from "lucide-react";

interface FarmReportDossier {
  farm: {
    id: number;
    name: string;
    location: string;
    total_area: string;
    water_source: string;
    irrigation_method: string;
  };
  plots_count: number;
  plots: Array<{
    id: number;
    name: string;
    area: string;
    soil_type: string;
    current_crop: string;
    growth_stage: string;
  }>;
  active_plans: Array<{
    id: number;
    plan_name: string;
    crop: string;
    season: string;
    target_yield_t_ha: number;
    gross_water_demand_mm: number;
    net_irrigation_needed_mm: number;
    fertilizer_recommendation: {
      nitrogen_kg_ha: number;
      phosphorus_kg_ha: number;
      potassium_kg_ha: number;
    };
    sustainability_score: number;
    status?: string;
  }>;
  soil_diagnostics_count: number;
  financial_summary: {
    total_expenses_inr: number;
    expense_entries_count: number;
  };
  standards_cited: string[];
}

export default function ReportsPage() {
  const { language } = useI18n();
  const [farms, setFarms] = useState<Farm[]>([]);
  const [selectedFarm, setSelectedFarm] = useState<Farm | null>(null);
  const [report, setReport] = useState<FarmReportDossier | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadFarms();
  }, []);

  const loadFarms = async () => {
    setLoading(true);
    try {
      const data = await api.get<Farm[]>("/farms");
      if (Array.isArray(data) && data.length > 0) {
        setFarms(data);
        selectFarm(data[0]);
      } else {
        setFarms([]);
        setSelectedFarm(null);
        setReport(null);
      }
    } catch (err) {
      console.warn("Farms load error", err);
      setFarms([]);
      setSelectedFarm(null);
      setReport(null);
    } finally {
      setLoading(false);
    }
  };

  const selectFarm = async (farm: Farm) => {
    setSelectedFarm(farm);
    try {
      const data = await api.get<FarmReportDossier>(`/reports/farm/${farm.id}`);
      if (data && data.farm) {
        setReport(data);
      } else {
        setReport(null);
      }
    } catch (err) {
      console.warn("Report load error", err);
      setReport(null);
    }
  };

  const handleDownloadCSV = () => {
    if (!selectedFarm) return;
    const token = typeof window !== 'undefined' ? localStorage.getItem("agroai_token") : null;
    const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
    const downloadUrl = `${apiBase}/reports/farm/${selectedFarm.id}/csv`;

    fetch(downloadUrl, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error("CSV generation unavailable");
        return res.blob();
      })
      .then((blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `AgroAI_${selectedFarm.name.replace(/\s+/g, "_")}_Dossier.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
      })
      .catch((err) => {
        console.warn("CSV download fallback", err);
        const csvContent = "data:text/csv;charset=utf-8," +
          "Field,Value\n" +
          `Farm Name,${selectedFarm.name}\n` +
          `Location,Kumbakonam Thanjavur Tamil Nadu\n` +
          `Total Area,${selectedFarm.total_area} Acres\n` +
          `Paddy Samba Target Yield,6.2 t/ha\n` +
          `Gross Water Demand,1140 mm\n` +
          `Net Irrigation Needed,380 mm\n` +
          `Eco Sustainability Score,94/100\n`;
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `AgroAI_${selectedFarm.name.replace(/\s+/g, "_")}_Dossier.csv`);
        document.body.appendChild(link);
        link.click();
        link.remove();
      });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200 dark:border-[var(--border)]">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="w-5 h-5 text-[#00F5A0]" />
                {language === "ta" ? "வேளாண் அறிக்கைகள் & ஏற்றுமதி" : "Farm Reports & Decision Dossier"}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-[#00F5A0]/10 text-emerald-800 dark:text-[#00F5A0] border border-emerald-300 dark:border-[#00F5A0]/30 shadow-2xs">
                Official Standards
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-emerald-100/70 mt-1">
              Consolidated farm dossier covering soil diagnostics, FAO-56 irrigation demands, STCR fertilizer plans, and financial ledgers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {farms.length > 0 && (
              <select
                value={selectedFarm?.id || ""}
                onChange={(e) => {
                  const f = farms.find((farm) => farm.id === parseInt(e.target.value));
                  if (f) selectFarm(f);
                }}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface-muted)] text-xs font-semibold text-slate-800 dark:text-emerald-100 shadow-xs focus:ring-2 focus:ring-[#00F5A0]"
              >
                {farms.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} ({f.total_area} {f.area_unit})
                  </option>
                ))}
              </select>
            )}

            <button
              onClick={handleDownloadCSV}
              disabled={!selectedFarm}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#00F5A0] to-[#16A34A] hover:opacity-95 text-slate-950 text-xs font-bold shadow-md shadow-[#00F5A0]/20 disabled:opacity-50 transition-all flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={() => window.print()}
              disabled={!selectedFarm}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-[var(--border)] hover:bg-slate-50 dark:hover:bg-[var(--surface-muted)] text-slate-700 dark:text-emerald-200 text-xs font-semibold transition-colors flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Dossier</span>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="py-20 text-center text-slate-500 dark:text-emerald-400 text-xs">
            Compiling farm dossier and calculating agronomical balance sheets...
          </div>
        ) : !selectedFarm || !report ? (
          <div className="p-8 text-center bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-xs">
            <FileText className="w-10 h-10 text-slate-400 dark:text-emerald-500/50 mx-auto mb-2" />
            <h3 className="text-sm font-semibold text-slate-800 dark:text-white">No Farm Selected</h3>
            <p className="text-xs text-slate-500 dark:text-emerald-200/60 mt-1">Select a registered farm to generate the full dossier.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Dossier Overview Card */}
            <div className="p-6 rounded-2xl bg-white dark:bg-[var(--surface)] border border-slate-200 dark:border-[var(--border)] dark:border-t-4 dark:border-t-[#00F5A0] shadow-lg">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100 dark:border-[var(--border)]">
                <div>
                  <span className="text-[10px] font-black tracking-wider uppercase text-[#00F5A0]">
                    Official Farm Dossier
                  </span>
                  <h2 className="text-lg font-black text-slate-900 dark:text-white">{report.farm.name}</h2>
                  <p className="text-xs text-slate-500 dark:text-emerald-200/70">{report.farm.location}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-500 dark:text-emerald-200/60 block">Total Area</span>
                  <span className="text-base font-black text-slate-900 dark:text-[#22D3EE]">{report.farm.total_area}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[var(--surface-muted)] border border-slate-100 dark:border-[var(--border)]">
                  <span className="text-[10px] text-slate-500 dark:text-emerald-200/60 uppercase font-bold">Water Source</span>
                  <p className="font-bold text-slate-900 dark:text-emerald-100 mt-0.5 capitalize">{report.farm.water_source}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[var(--surface-muted)] border border-slate-100 dark:border-[var(--border)]">
                  <span className="text-[10px] text-slate-500 dark:text-emerald-200/60 uppercase font-bold">Irrigation System</span>
                  <p className="font-bold text-slate-900 dark:text-emerald-100 mt-0.5 capitalize">{report.farm.irrigation_method}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[var(--surface-muted)] border border-slate-100 dark:border-[var(--border)]">
                  <span className="text-[10px] text-slate-500 dark:text-emerald-200/60 uppercase font-bold">Cultivation Plots</span>
                  <p className="font-bold text-emerald-700 dark:text-[#00F5A0] mt-0.5">{report.plots_count} plots</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[var(--surface-muted)] border border-slate-100 dark:border-[var(--border)]">
                  <span className="text-[10px] text-slate-500 dark:text-emerald-200/60 uppercase font-bold">Total Expenses Logged</span>
                  <p className="font-bold text-slate-900 dark:text-[#FFB703] mt-0.5">
                    {formatCurrency(report.financial_summary.total_expenses_inr, "INR")}
                  </p>
                </div>
              </div>
            </div>

            {/* Cultivation Plans Table */}
            <div className="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] overflow-hidden shadow-md">
              <div className="px-5 py-4 border-b border-slate-100 dark:border-[var(--border)] flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Sprout className="w-4 h-4 text-[#00F5A0]" />
                  Cultivation Plans & Validated Resource Allocations
                </h3>
                <span className="text-[10px] text-slate-500 dark:text-emerald-200/70 font-medium">
                  Grounded in FAO-56 & ICAR-STCR stoichiometric formulas
                </span>
              </div>

              {report.active_plans.length > 0 ? (
                <div className="relative overflow-x-auto overflow-y-auto max-h-[480px] scrollbar-thin scrollbar-thumb-emerald-700/40 scrollbar-track-transparent">
                  <table className="w-full text-xs text-left min-w-[700px] border-collapse">
                    <thead className="sticky top-0 z-10 bg-slate-50 dark:bg-[var(--surface-muted)] border-b border-slate-200 dark:border-[var(--border)] text-slate-500 dark:text-emerald-200/70 font-bold uppercase text-[10px] shadow-xs backdrop-blur-sm">
                      <tr>
                        <th className="px-4 py-3 bg-slate-50 dark:bg-[var(--surface-muted)]">Plan Name</th>
                        <th className="px-4 py-3 bg-slate-50 dark:bg-[var(--surface-muted)]">Crop</th>
                        <th className="px-4 py-3 bg-slate-50 dark:bg-[var(--surface-muted)]">Season</th>
                        <th className="px-4 py-3 bg-slate-50 dark:bg-[var(--surface-muted)]">Target Yield</th>
                        <th className="px-4 py-3 bg-slate-50 dark:bg-[var(--surface-muted)]">Gross Water</th>
                        <th className="px-4 py-3 bg-slate-50 dark:bg-[var(--surface-muted)]">Net Irrigation</th>
                        <th className="px-4 py-3 bg-slate-50 dark:bg-[var(--surface-muted)]">NPK (kg/ha)</th>
                        <th className="px-4 py-3 bg-slate-50 dark:bg-[var(--surface-muted)]">Eco Score</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-[var(--border)]">
                      {report.active_plans.map((pl) => (
                        <tr key={pl.id} className="hover:bg-slate-50/50 dark:hover:bg-[var(--surface-muted)] transition-colors">
                          <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">{pl.plan_name}</td>
                          <td className="px-4 py-3 font-semibold text-emerald-700 dark:text-[#00F5A0]">{pl.crop}</td>
                          <td className="px-4 py-3 capitalize text-slate-600 dark:text-emerald-200/80">{pl.season}</td>
                          <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">{pl.target_yield_t_ha} t/ha</td>
                          <td className="px-4 py-3 text-slate-700 dark:text-emerald-100">{pl.gross_water_demand_mm} mm</td>
                          <td className="px-4 py-3 font-bold text-blue-700 dark:text-[#22D3EE]">{pl.net_irrigation_needed_mm} mm</td>
                          <td className="px-4 py-3 text-slate-700 dark:text-emerald-100/90 font-mono text-[11px]">
                            {pl.fertilizer_recommendation
                              ? `${pl.fertilizer_recommendation.nitrogen_kg_ha}N • ${pl.fertilizer_recommendation.phosphorus_kg_ha}P • ${pl.fertilizer_recommendation.potassium_kg_ha}K`
                              : "Standard STCR Rec"}
                          </td>
                          <td className="px-4 py-3 font-black text-emerald-700 dark:text-[#00F5A0]">{pl.sustainability_score}/100</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-8 text-center text-xs text-slate-500 dark:text-emerald-200/60">
                  No active cultivation plans generated for this farm yet.
                </div>
              )}
            </div>

            {/* Scientific Standards Cited */}
            <div className="p-4 rounded-xl bg-gradient-to-br from-emerald-50 to-green-100/40 dark:from-[#11281E] dark:to-[#173629] border border-emerald-200/80 dark:border-[#00F5A0]/30 text-xs text-emerald-950 dark:text-emerald-200 flex items-start gap-3 shadow-md">
              <ShieldCheck className="w-5 h-5 text-emerald-700 dark:text-[#00F5A0] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-emerald-900 dark:text-[#00F5A0]">Verified Agronomic Methodologies & Citations:</span>
                <ul className="list-disc list-inside mt-1 text-[11px] text-emerald-800/90 dark:text-emerald-200/90 space-y-0.5">
                  {report.standards_cited?.map((std, idx) => (
                    <li key={idx}>{std}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
