"use client";

import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AdminControlCenterHeader } from "@/components/admin/AdminControlCenterHeader";
import { apiRequest } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import {
  BrainCircuit,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Scale,
  Activity,
  Sliders,
  Database,
  Star,
  Users,
  Eye,
  FileCheck2,
  Layers,
  Sparkles
} from "lucide-react";

interface ModelInfo {
  id: string;
  name: string;
  version: string;
  framework: string;
  status: string;
  mae?: number;
  rmse?: number;
  r2?: number;
  water_balance_error?: string;
  fertilizer_efficiency_gain?: string;
  precision?: number;
  recall?: number;
  dataset: string;
  governance: string;
}

interface PredictionLog {
  id: number;
  farm_id: number;
  farm_name: string;
  farmer_email: string;
  crop_name: string;
  growth_stage: string;
  model_version: string;
  data_quality_index: number;
  user_feedback_rating?: number;
  actual_observed_yield?: number;
  created_at: string;
}

interface PerformanceMetrics {
  total_predictions_generated: number;
  farmer_feedback_count: number;
  average_satisfaction_rating: number;
  model_drift_status: string;
  regional_coverage: Record<string, string>;
  crop_coverage: string[];
}

interface RecommendationRule {
  id: string;
  category: string;
  title: string;
  condition: string;
  action: string;
  status: string;
  version: string;
  last_modified: string;
}

interface FarmerFeedback {
  id: number;
  prediction_id: number;
  farm_name: string;
  crop_name: string;
  rating: number;
  comment: string;
  actual_observed_yield?: number;
  created_at: string;
}

export default function AdminPredictionsPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"models" | "logs" | "rules" | "feedback">("models");
  const [loading, setLoading] = useState<boolean>(true);

  const [models, setModels] = useState<ModelInfo[]>([]);
  const [logs, setLogs] = useState<PredictionLog[]>([]);
  const [performance, setPerformance] = useState<PerformanceMetrics | null>(null);
  const [rules, setRules] = useState<RecommendationRule[]>([]);
  const [feedback, setFeedback] = useState<FarmerFeedback[]>([]);

  useEffect(() => {
    async function loadAdminData() {
      try {
        setLoading(true);
        const [modelsRes, perfRes, logsRes, rulesRes, fbRes] = await Promise.all([
          apiRequest("/admin/predictions/models"),
          apiRequest("/admin/predictions/performance"),
          apiRequest("/admin/predictions"),
          apiRequest("/admin/recommendations/rules"),
          apiRequest("/admin/ai/feedback"),
        ]);
        setModels(modelsRes.models || []);
        setPerformance(perfRes);
        setLogs(logsRes || []);
        setRules(rulesRes.rules || []);
        setFeedback(fbRes || []);
      } catch (err) {
        console.error("Failed to load admin prediction telemetry", err);
      } finally {
        setLoading(false);
      }
    }
    loadAdminData();
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-7xl mx-auto pb-16">
        {/* Admin Navigation Hub */}
        <AdminControlCenterHeader activeTab="predictions" />

        {/* Model Calibration Sub-header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-slate-900 text-white shadow-xl border border-slate-800">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" />
              Agronomic Governance & ML Architecture
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">
              AI Prediction & Recommendation Control Center
            </h1>
            <p className="text-slate-400 text-xs md:text-sm max-w-2xl">
              Inspect model calibration, validation accuracy (MAE, RMSE, R²), data drift monitoring, ICAR/TNAU recommendation rules, and farmer outcome verifications.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-4 py-2.5 rounded-2xl bg-slate-800 border border-slate-700 text-right">
              <span className="block text-[11px] text-slate-400 font-medium">Engine Suite</span>
              <span className="text-xs font-bold text-emerald-400">v2.5-hybrid-tnau-fao56</span>
            </div>
          </div>
        </div>

        {/* High-level KPI cards */}
        {performance && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Predictions</span>
              <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                {performance.total_predictions_generated}
              </div>
              <p className="text-xs text-slate-500 mt-1">Audited in SQLite database</p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Drift & Integrity</span>
              <div className="text-base font-bold text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>{performance.model_drift_status}</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">Evaluated across delta agro-zones</p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Farmer Validation Score</span>
              <div className="text-2xl font-black text-amber-500 mt-1 flex items-center gap-1">
                <span>{performance.average_satisfaction_rating}</span>
                <Star className="w-5 h-5 fill-amber-500" />
              </div>
              <p className="text-xs text-slate-500 mt-1">{performance.farmer_feedback_count} verified field feedback submissions</p>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Regional Coverage</span>
              <div className="text-base font-bold text-slate-900 dark:text-white mt-1">
                Tamil Nadu (100%)
              </div>
              <p className="text-xs text-slate-500 mt-1">12 major crops configured</p>
            </div>
          </div>
        )}

        {/* Tab Controls */}
        <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
          {[
            { id: "models", label: "Model Catalog & Metrics", icon: BrainCircuit },
            { id: "logs", label: "Inference Logs & Telemetry", icon: Activity },
            { id: "rules", label: "Agronomic Safety Rules", icon: Scale },
            { id: "feedback", label: "Farmer Ground-Truth Feedback", icon: Star },
          ].map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs md:text-sm font-semibold transition-all ${
                  active
                    ? "bg-slate-900 text-white dark:bg-emerald-600 shadow-md"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="py-20 text-center space-y-3">
            <RefreshCw className="w-8 h-8 animate-spin text-emerald-600 mx-auto" />
            <p className="text-sm text-slate-500">Loading agronomic models and governance metrics...</p>
          </div>
        ) : (
          <>
            {/* TAB 1: Models & Metrics */}
            {activeTab === "models" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {models.map((m) => (
                  <div
                    key={m.id}
                    className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider">{m.id} • {m.version}</span>
                        <h3 className="text-base font-bold text-slate-900 dark:text-white mt-0.5">{m.name}</h3>
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        {m.status.toUpperCase()}
                      </span>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                      <div>Framework: <span className="font-semibold text-slate-800 dark:text-white">{m.framework}</span></div>
                      <div>Dataset: <span className="font-semibold">{m.dataset}</span></div>
                      {m.mae !== undefined && (
                        <div className="text-emerald-700 dark:text-emerald-400 font-bold">
                          Metrics: MAE = {m.mae} t/ha | RMSE = {m.rmse} | R² = {m.r2}
                        </div>
                      )}
                      {m.water_balance_error && (
                        <div className="text-sky-700 dark:text-sky-400 font-bold">
                          Water Balance Error: {m.water_balance_error}
                        </div>
                      )}
                      {m.fertilizer_efficiency_gain && (
                        <div className="text-teal-700 dark:text-teal-400 font-bold">
                          Nutrient Efficiency Gain: {m.fertilizer_efficiency_gain}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between text-xs pt-1">
                      <span className="text-slate-500 font-medium">Governance: {m.governance}</span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Enforced
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 2: Inference Logs */}
            {activeTab === "logs" && (
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
                <div className="p-4 border-b border-slate-200 dark:border-slate-800 font-bold text-sm text-slate-900 dark:text-white">
                  Audited Inference Request Stream (Latest 50 Runs)
                </div>
                <div className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                  {logs.map((log) => (
                    <div key={log.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 dark:text-white">#{log.id} - {log.farm_name}</span>
                          <span className="text-slate-500">({log.farmer_email})</span>
                        </div>
                        <p className="text-slate-500">
                          {log.crop_name} ({log.growth_stage}) • Model: {log.model_version} • Data Quality: {log.data_quality_index}%
                        </p>
                      </div>

                      <div className="flex items-center gap-4">
                        {log.user_feedback_rating ? (
                          <span className="flex items-center gap-1 text-amber-500 font-bold">
                            <Star className="w-3.5 h-3.5 fill-amber-500" /> {log.user_feedback_rating}/5
                          </span>
                        ) : (
                          <span className="text-slate-400">Unrated</span>
                        )}
                        <span className="text-slate-400">{new Date(log.created_at).toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: Agronomic Rules */}
            {activeTab === "rules" && (
              <div className="space-y-4">
                {rules.map((rule) => (
                  <div
                    key={rule.id}
                    className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-amber-600 uppercase tracking-wider">{rule.id}</span>
                        <span className="text-xs text-slate-400">•</span>
                        <span className="text-xs font-semibold text-slate-500">{rule.category}</span>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        {rule.status.toUpperCase()}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">{rule.title}</h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">Condition:</span> {rule.condition}
                    </p>
                    <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                      <span className="font-semibold">Action:</span> {rule.action}
                    </p>
                    <div className="text-[11px] text-slate-400 pt-1">
                      Version: {rule.version} | Last Modified: {rule.last_modified}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 4: Farmer Ground-Truth Feedback */}
            {activeTab === "feedback" && (
              <div className="space-y-4">
                {feedback.length === 0 ? (
                  <div className="p-8 text-center text-sm text-slate-500 bg-white dark:bg-slate-900 rounded-2xl">
                    No farmer feedback logged yet.
                  </div>
                ) : (
                  feedback.map((fb) => (
                    <div
                      key={fb.id}
                      className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 dark:text-white text-sm">{fb.farm_name}</span>
                          <span className="text-xs text-slate-400">({fb.crop_name})</span>
                        </div>
                        <div className="flex items-center gap-1 text-amber-500 font-bold text-sm">
                          {Array.from({ length: fb.rating }).map((_, i) => (
                            <Star key={i} className="w-3.5 h-3.5 fill-amber-500" />
                          ))}
                        </div>
                      </div>

                      <p className="text-xs text-slate-700 dark:text-slate-300 italic">
                        "{fb.comment}"
                      </p>

                      {fb.actual_observed_yield !== undefined && fb.actual_observed_yield !== null && (
                        <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                          Actual Harvested Yield: {fb.actual_observed_yield} t/ha
                        </div>
                      )}

                      <div className="text-[11px] text-slate-400 pt-1">
                        Recorded on: {new Date(fb.created_at).toLocaleString()}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
