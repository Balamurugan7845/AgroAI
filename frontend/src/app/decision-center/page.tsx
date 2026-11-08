"use client";

import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { api } from "@/lib/api-client";
import {
  BrainCircuit,
  Sparkles,
  Droplets,
  Sprout,
  AlertTriangle,
  Clock,
  ShieldCheck,
  CheckCircle2,
  CalendarCheck,
  IndianRupee,
  Layers,
  ArrowRight,
  TrendingDown
} from "lucide-react";

export default function DecisionCenterPage() {
  const [data, setData] = useState<any>(null);
  const [completedItems, setCompletedItems] = useState<Record<string, boolean>>({});

  useEffect(() => {
    api.get("/decision-center/overview")
      .then((res) => setData(res))
      .catch(() => {
        // Fallback demo data
        setData({
          summary: {
            tasksPending: 3,
            tasksCompleted: 1,
            waterDeficitMm: 4.8,
            costSavingsPotentialInr: 38000,
          },
          weatherRisk: {
            level: "moderate",
            riskType: "Sporadic Thundershowers",
            guidance: "Avoid broadcasting loose urea on surface before afternoon clouds gather to prevent runoff.",
          },
          recommendations: [
            {
              id: "rec-irrig-01",
              category: "irrigation",
              action: "Run 45-minute drip cycle for Plot 1 (North Canal Side)",
              reason: "Evapotranspiration deficit (ETc = 4.8 mm/day) combined with topsoil moisture falling to 28%.",
              priority: "HIGH",
              timeframe: "Before 10:00 AM today (evaporation reduction)",
              farmOrPlot: "Plot 1 - North Canal Side",
              source: "Penman-Monteith ETc Engine & IoT Soil Probe",
              assumptions: "Canal sluice gate discharge stable; no heavy rain expected within 18 hours.",
              uncertainty: "±8% variance depending on noon wind gusts.",
              requiresExpertReview: false,
            },
            {
              id: "rec-pest-02",
              category: "crop_health",
              action: "Scout tillers for Brown Planthopper (BPH) at base of plants",
              reason: "Persistent RH > 75% and mild overnight temperatures are optimal for BPH nymph development.",
              priority: "HIGH",
              timeframe: "Within next 24 hours",
              farmOrPlot: "Plot 1 - Paddy Samba (CR 1009)",
              source: "AgroAI Disease & Pest Pathology Model v3.1",
              assumptions: "Paddy is in maximum tillering stage (45-55 DAT).",
              uncertainty: "Microclimatic humidity in dense canopy may be higher than weather station.",
              requiresExpertReview: true,
            },
            {
              id: "rec-fert-03",
              category: "fertilizer",
              action: "Schedule 2nd split dose of Potassium (MOP @ 20 kg/acre)",
              reason: "Booting stage initiation requires potassium for panicle development and drought/disease resilience.",
              priority: "MEDIUM",
              timeframe: "Next 3 to 5 days",
              farmOrPlot: "Plot 1 - Paddy",
              source: "TNAU Crop Production Guide (CPG) nutrient schedule",
              assumptions: "Basal urea and DAP were incorporated at sowing.",
              uncertainty: "Low.",
              requiresExpertReview: false,
            },
            {
              id: "rec-cost-04",
              category: "cost_saving",
              action: "Avail 100% subsidy for Drip lateral replacement under TN Micro-Irrigation Scheme",
              reason: "Farmer profile qualifies as marginal landholder (< 5 acres in Thanjavur). Saves up to ₹38,000.",
              priority: "MEDIUM",
              timeframe: "Current Financial Quarter (Scheme open)",
              farmOrPlot: "Entire Farm",
              source: "AgroAI Scheme Eligibility Engine (Horticulture Dept)",
              assumptions: "Valid Patta / Chitta documents available in Document Vault.",
              uncertainty: "Subject to block-level subsidy quota availability.",
              requiresExpertReview: false,
            },
          ],
        });
      });
  }, []);

  const toggleComplete = (id: string) => {
    setCompletedItems((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-16">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-[#E3EAE2] dark:border-[#304438]">
          <div>
            <h1 className="text-xl font-bold text-[#18251D] dark:text-[#F2F6F1] flex items-center gap-2">
              <span className="p-2 rounded-xl bg-[#168653]/10 dark:bg-[#168653]/20 text-[#168653]">
                <BrainCircuit className="w-5 h-5" />
              </span>
              AI Farm Decision Center
            </h1>
            <p className="text-xs text-[#66746A] dark:text-[#A7B5AA] mt-1">
              Unified intelligence dashboard synchronizing weather risks, soil sensors, crop calendar, and subsidy schemes.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-[#168653]/15 text-[#168653] text-xs font-bold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Real-time Synthesis
            </span>
          </div>
        </div>

        {/* Intelligence Cards with Cyber-Agri Multi-Color Glows */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] dark:bg-gradient-to-b dark:from-[#251E10] dark:to-[#171207] dark:border-[#FFB703]/40 dark:shadow-[0_0_16px_rgba(255,183,3,0.18)] shadow-xs transition-all">
            <div className="text-[11px] text-[var(--text-secondary)] font-medium">Today's Pending Actions</div>
            <div className="text-2xl font-black text-[var(--text-primary)] dark:text-[#FFB703] mt-1">
              {data?.recommendations?.filter((r: any) => !completedItems[r.id])?.length ?? 3}
            </div>
            <div className="text-[10px] text-[#FFB703] font-bold mt-0.5">2 High Priority</div>
          </div>

          <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] dark:bg-gradient-to-b dark:from-[#0D242E] dark:to-[#08151D] dark:border-[#06B6D4]/40 dark:shadow-[0_0_16px_rgba(6,182,212,0.18)] shadow-xs transition-all">
            <div className="text-[11px] text-[var(--text-secondary)] font-medium">Water Deficit (ETc)</div>
            <div className="text-2xl font-black text-[#0EA5E9] dark:text-[#22D3EE] mt-1">4.8 mm</div>
            <div className="text-[10px] text-[#06B6D4] dark:text-[#22D3EE] font-bold mt-0.5">Irrigation Cycle Required</div>
          </div>

          <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] dark:bg-gradient-to-b dark:from-[#23171B] dark:to-[#170E12] dark:border-[#F43F5E]/40 dark:shadow-[0_0_16px_rgba(244,63,94,0.18)] shadow-xs transition-all">
            <div className="text-[11px] text-[var(--text-secondary)] font-medium">Weather Risk Level</div>
            <div className="text-lg font-black text-[#F43F5E] dark:text-[#FB7185] mt-1">Moderate</div>
            <div className="text-[10px] text-[var(--text-secondary)] mt-0.5">Sporadic Rain Forecast</div>
          </div>

          <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] dark:bg-gradient-to-b dark:from-[#0E241B] dark:to-[#091712] dark:border-[#00F5A0]/40 dark:shadow-[0_0_16px_rgba(0,245,160,0.18)] shadow-xs transition-all">
            <div className="text-[11px] text-[var(--text-secondary)] font-medium">Subsidy Savings Potential</div>
            <div className="text-2xl font-black text-[#16A34A] dark:text-[#00F5A0] mt-1">₹38,000</div>
            <div className="text-[10px] text-[#16A34A] dark:text-[#00F5A0] font-bold mt-0.5">TN Drip Irrigation Scheme</div>
          </div>
        </div>

        {/* Master Recommendations List */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#00F5A0]" />
            <span>Algorithmic Directives & Guidance</span>
          </h2>

          <div className="space-y-4">
            {(data?.recommendations || []).map((rec: any) => {
              const isDone = completedItems[rec.id];
              const borderGlow =
                rec.category === "irrigation"
                  ? "dark:border-[#06B6D4]/40 dark:shadow-[0_0_14px_rgba(6,182,212,0.15)]"
                  : rec.category === "crop_health"
                  ? "dark:border-[#F43F5E]/40 dark:shadow-[0_0_14px_rgba(244,63,94,0.15)]"
                  : rec.category === "fertilizer"
                  ? "dark:border-[#00F5A0]/40 dark:shadow-[0_0_14px_rgba(0,245,160,0.15)]"
                  : "dark:border-[#FFB703]/40 dark:shadow-[0_0_14px_rgba(255,183,3,0.15)]";

              return (
                <div
                  key={rec.id}
                  className={`p-5 rounded-2xl border transition-all ${
                    isDone
                      ? "bg-[var(--surface-muted)]/40 border-[var(--border)] opacity-60"
                      : `bg-[var(--surface)] border-[var(--border)] ${borderGlow} shadow-xs`
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => toggleComplete(rec.id)}
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors cursor-pointer ${
                          isDone
                            ? "bg-[#00F5A0] border-[#00F5A0] text-[#071911]"
                            : "border-[var(--text-secondary)] hover:border-[#00F5A0]"
                        }`}
                      >
                        {isDone && <CheckCircle2 className="w-3.5 h-3.5" />}
                      </button>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                              rec.priority === "HIGH"
                                ? "bg-[#F43F5E]/20 text-[#FB7185] border border-[#F43F5E]/40"
                                : "bg-[#FFB703]/20 text-[#FFB703] border border-[#FFB703]/40"
                            }`}
                          >
                            {rec.priority} Priority
                          </span>
                          <span className="text-xs font-bold text-[var(--text-primary)]">
                            {rec.farmOrPlot}
                          </span>
                          {rec.requiresExpertReview && (
                            <span className="px-2 py-0.5 rounded-md bg-[#A855F7]/20 text-[#C084FC] border border-[#A855F7]/40 text-[10px] font-semibold">
                              Expert Consultation Advised
                            </span>
                          )}
                        </div>

                        <h3 className={`text-sm font-bold ${isDone ? "line-through text-[var(--text-secondary)]" : "text-[var(--text-primary)]"}`}>
                          {rec.action}
                        </h3>

                        <p className="text-xs text-[var(--text-secondary)]">
                          <strong>Reason:</strong> {rec.reason}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0 text-xs text-[var(--text-secondary)]">
                      <div className="flex items-center gap-1 font-semibold text-[var(--text-primary)]">
                        <Clock className="w-3.5 h-3.5 text-[#00F5A0]" />
                        {rec.timeframe}
                      </div>
                      <div className="text-[10px] mt-0.5">{rec.source}</div>
                    </div>
                  </div>

                  {/* Metadata strip */}
                  <div className="mt-3 pt-3 border-t border-[var(--border)] grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-[var(--text-secondary)]">
                    <div>
                      <span className="font-semibold text-[var(--text-primary)]">Assumptions: </span>
                      {rec.assumptions}
                    </div>
                    <div>
                      <span className="font-semibold text-[var(--text-primary)]">Uncertainty Margin: </span>
                      {rec.uncertainty}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
