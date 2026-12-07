"use client";

import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { apiRequest, api } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth-context";
import {
  Sliders,
  Droplets,
  TrendingDown,
  TrendingUp,
  AlertTriangle,
  Sparkles,
  IndianRupee,
  Sprout,
  ShieldCheck,
  CheckCircle2,
  RefreshCw,
  Layers,
  ThermometerSun,
  Flame,
  ArrowRight,
  Scale,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";

interface CropScenarioMetrics {
  crop_name: string;
  expected_yield_quintals: number;
  water_demand_m3: number;
  production_cost_inr: number;
  gross_revenue_inr: number;
  net_profit_inr: number;
  profit_margin_pct: number;
  water_use_efficiency_kg_per_m3: number;
  climate_resilience_score: number;
}

interface SimulationResponse {
  base_crop: string;
  alternative_crop?: string | null;
  land_area_acres: number;
  water_availability_pct: number;
  fertilizer_cost_multiplier: number;
  climate_temp_delta: number;
  baseline_scenario: CropScenarioMetrics;
  simulated_stress_scenario: CropScenarioMetrics;
  alternative_crop_scenario?: CropScenarioMetrics | null;
  yield_loss_pct: number;
  profit_loss_pct: number;
  recommended_adaptations: Array<{
    action: string;
    impact: string;
    subsidy_eligible: string;
  }>;
}

const BASE_CROPS = [
  "Paddy",
  "Cotton",
  "Tomato",
  "Sugarcane",
  "Maize",
  "Finger Millet (Ragi)",
  "Black Gram (Pulses)",
];

const defaultSimulationResult: SimulationResponse = {
  base_crop: "Paddy",
  alternative_crop: "Finger Millet / Ragi (கேழ்வரகு)",
  land_area_acres: 2.5,
  water_availability_pct: -30,
  fertilizer_cost_multiplier: 1.25,
  climate_temp_delta: 2.0,
  baseline_scenario: {
    crop_name: "Paddy",
    expected_yield_quintals: 65,
    water_demand_m3: 11250,
    production_cost_inr: 45000,
    gross_revenue_inr: 159250,
    net_profit_inr: 114250,
    profit_margin_pct: 71.7,
    water_use_efficiency_kg_per_m3: 0.58,
    climate_resilience_score: 82,
  },
  simulated_stress_scenario: {
    crop_name: "Paddy (Under Stress)",
    expected_yield_quintals: 43.6,
    water_demand_m3: 7875,
    production_cost_inr: 46688,
    gross_revenue_inr: 106820,
    net_profit_inr: 60132,
    profit_margin_pct: 56.3,
    water_use_efficiency_kg_per_m3: 0.55,
    climate_resilience_score: 46,
  },
  alternative_crop_scenario: {
    crop_name: "Finger Millet (Ragi)",
    expected_yield_quintals: 41.3,
    water_demand_m3: 4000,
    production_cost_inr: 23750,
    gross_revenue_inr: 173460,
    net_profit_inr: 149710,
    profit_margin_pct: 86.3,
    water_use_efficiency_kg_per_m3: 1.03,
    climate_resilience_score: 92,
  },
  yield_loss_pct: 33.0,
  profit_loss_pct: 47.4,
  recommended_adaptations: [
    {
      action: "Alternate Wetting & Drying (AWD) Irrigation",
      impact: "Reduces water footprint by 28% without yield loss using field perforated tubes.",
      subsidy_eligible: "TN Micro-Irrigation 100% Subsidy",
    },
    {
      action: "Foliar Potassium Silicate & Bio-priming",
      impact: "Enhances stomatal closure & heat tolerance at panicle emergence.",
      subsidy_eligible: "TNAU Bio-fertilizers Support Scheme",
    },
    {
      action: "Short-Duration Drought Resistant Relay",
      impact: "Transition to pulse fallow (Black Gram VBN 8) to restore organic nitrogen.",
      subsidy_eligible: "Kuruvai Special Crop Package",
    },
  ],
};

export default function WhatIfSimulatorPage() {
  const { language, t } = useI18n();
  const { user, token, isLoading: authLoading } = useAuth();
  const isTamil = language === "ta";

  // Simulation Controls
  const [baseCrop, setBaseCrop] = useState("Paddy");
  const [landArea, setLandArea] = useState<number>(2.5);
  const [waterDelta, setWaterDelta] = useState<number>(-30); // -30% deficit
  const [fertMultiplier, setFertMultiplier] = useState<number>(1.25); // +25% cost
  const [tempDelta, setTempDelta] = useState<number>(2.0); // +2 deg C
  const [altCrop, setAltCrop] = useState("Finger Millet (Ragi)");

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SimulationResponse | null>(defaultSimulationResult);

  useEffect(() => {
    if (authLoading || !user || !token) return;
    runSimulation();
  }, [authLoading, user, token, baseCrop, landArea, waterDelta, fertMultiplier, tempDelta, altCrop]);

  const runSimulation = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const data = await api.post<SimulationResponse>("/api/v1/simulator/simulate", {
        base_crop: baseCrop,
        land_area_acres: Number(landArea) || 1.0,
        water_availability_pct: Number(waterDelta),
        fertilizer_cost_multiplier: Number(fertMultiplier),
        climate_temp_delta: Number(tempDelta),
        alternative_crop: altCrop || undefined,
      });
      setResult(data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.toLowerCase().includes("unauthorized")) {
        console.warn("Simulation skipped: user session is not authorized.");
      } else {
        console.error("Simulation failed", err);
      }
    } finally {
      setLoading(false);
    }
  };

  // Chart data
  const chartData = result
    ? [
        {
          name: isTamil ? "வழக்கமான மகசூல்" : "Baseline",
          NetProfit: result.baseline_scenario.net_profit_inr,
          Water_m3: result.baseline_scenario.water_demand_m3 / 10,
          Yield_qtl: result.baseline_scenario.expected_yield_quintals,
        },
        {
          name: isTamil ? "பாதிப்புக்குப்பின்" : "Under Stress",
          NetProfit: result.simulated_stress_scenario.net_profit_inr,
          Water_m3: result.simulated_stress_scenario.water_demand_m3 / 10,
          Yield_qtl: result.simulated_stress_scenario.expected_yield_quintals,
        },
        ...(result.alternative_crop_scenario
          ? [
              {
                name: isTamil ? "மாற்று பயிர்" : "Alt: " + result.alternative_crop_scenario.crop_name.split(" ")[0],
                NetProfit: result.alternative_crop_scenario.net_profit_inr,
                Water_m3: result.alternative_crop_scenario.water_demand_m3 / 10,
                Yield_qtl: result.alternative_crop_scenario.expected_yield_quintals,
              },
            ]
          : []),
      ]
    : [];

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-7xl mx-auto pb-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-emerald-950 via-teal-950 to-slate-900 text-white p-6 rounded-2xl shadow-lg border border-emerald-800/40">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-emerald-300" />
                {isTamil ? "மாற்று திட்ட உருவகப்படுத்தி" : "What-If Scenario Simulator"}
              </span>
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/20 border border-amber-400/30 text-amber-200">
                {isTamil ? "FAO-56 நீர்-மகசூல் இடர் பகுப்பாய்வு" : "FAO-56 Water Stress Calibrated"}
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              {isTamil ? "காலநிலை & செலவு இடர் உருவக மாதிரி" : "Climate & Cost Stress Simulator"}
            </h1>
            <p className="text-emerald-100/80 text-sm mt-1 max-w-2xl leading-relaxed">
              {isTamil
                ? "வறட்சி, நீர் பற்றாக்குறை (-50%) மற்றும் உர விலை உயர்வு (+50%) ஏற்படும் போது பயிர் மகசூல் மற்றும் லாப இழப்பை முன்கூட்டியே கணக்கிட்டு மாற்று பயிர்களை ஒப்பிடுங்கள்."
                : "Simulate extreme drought shocks, fertilizer inflation, and heatwaves. Compare expected yield penalties against climate-resilient alternative crops in real-time."}
            </p>
          </div>

          <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-xl text-xs font-semibold text-emerald-200 border border-white/10 shrink-0">
            <Sparkles className="w-4 h-4 text-emerald-400 animate-spin" />
            <span>{isTamil ? "நேரடி உருவகப்படுத்துதல்" : "Real-time Sensitivity Matrix"}</span>
          </div>
        </div>

        {/* Sliders & Parameter Control Card */}
        <div className="p-6 rounded-3xl bg-white dark:bg-[var(--surface)] border border-slate-200 dark:border-[var(--border)] shadow-xl space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[var(--border)]">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#00F5A0]" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {isTamil ? "உருவக அளவுருக்கள் (Sensitivity Knobs)" : "Simulation Parameters"}
              </h2>
            </div>
            <span className="text-xs text-slate-400 dark:text-emerald-200/70">
              {isTamil ? "அளவீடுகளை நகர்த்தி உடனுக்குடன் மாற்றங்களை காண்க" : "Adjust sliders to trigger immediate recalculations"}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Base Crop & Acres */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-emerald-100 mb-1.5">
                  {isTamil ? "முதன்மை பயிர் (Base Crop)" : "Target Base Crop"}
                </label>
                <select
                  value={baseCrop}
                  onChange={(e) => setBaseCrop(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-emerald-100 text-sm border border-slate-200 dark:border-[var(--border)] focus:ring-2 focus:ring-[#00F5A0] font-semibold"
                >
                  {BASE_CROPS.map((c, idx) => (
                    <option key={idx} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-emerald-100 mb-1.5">
                  {isTamil ? "நிலப் பரப்பு (ஏக்கர்)" : "Cultivated Land Area (Acres)"}
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="50"
                  value={landArea}
                  onChange={(e) => setLandArea(parseFloat(e.target.value) || 1.0)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-emerald-100 text-sm border border-slate-200 dark:border-[var(--border)] font-semibold"
                />
              </div>
            </div>

            {/* Water & Fertilizer Sliders */}
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-emerald-100 mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <Droplets className="w-3.5 h-3.5 text-[#22D3EE]" />
                    {isTamil ? "நீர் இருப்பு மாற்றம்" : "Water Availability Delta"}
                  </span>
                  <span
                    className={`font-black ${
                      waterDelta < 0 ? "text-rose-500 dark:text-[#F43F5E]" : "text-[#00F5A0]"
                    }`}
                  >
                    {waterDelta > 0 ? `+${waterDelta}%` : `${waterDelta}%`}
                  </span>
                </div>
                <input
                  type="range"
                  min="-50"
                  max="30"
                  step="5"
                  value={waterDelta}
                  onChange={(e) => setWaterDelta(parseInt(e.target.value, 10))}
                  className="w-full accent-[#22D3EE] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 dark:text-emerald-300/60 mt-0.5">
                  <span>-50% (Extreme Drought)</span>
                  <span>Normal (0%)</span>
                  <span>+30% (Surplus)</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-emerald-100 mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <IndianRupee className="w-3.5 h-3.5 text-[#FFB703]" />
                    {isTamil ? "உர விலை உயர்வு" : "Fertilizer Price Multiplier"}
                  </span>
                  <span className="font-black text-amber-600 dark:text-[#FFB703]">
                    +{Math.round((fertMultiplier - 1.0) * 100)}% ({fertMultiplier}x)
                  </span>
                </div>
                <input
                  type="range"
                  min="1.0"
                  max="1.8"
                  step="0.05"
                  value={fertMultiplier}
                  onChange={(e) => setFertMultiplier(parseFloat(e.target.value))}
                  className="w-full accent-[#FFB703] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 dark:text-emerald-300/60 mt-0.5">
                  <span>Baseline (1.0x)</span>
                  <span>+40%</span>
                  <span>+80% (Severe Inflation)</span>
                </div>
              </div>
            </div>

            {/* Thermal Stress & Alternative Crop */}
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-emerald-100 mb-1.5">
                  <span className="flex items-center gap-1.5">
                    <ThermometerSun className="w-3.5 h-3.5 text-[#F43F5E]" />
                    {isTamil ? "வெப்பநிலை மாற்றம்" : "Temperature Anomaly"}
                  </span>
                  <span className="font-black text-rose-500 dark:text-[#F43F5E]">
                    +{tempDelta.toFixed(1)}°C
                  </span>
                </div>
                <input
                  type="range"
                  min="0.0"
                  max="4.0"
                  step="0.5"
                  value={tempDelta}
                  onChange={(e) => setTempDelta(parseFloat(e.target.value))}
                  className="w-full accent-[#F43F5E] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 dark:text-emerald-300/60 mt-0.5">
                  <span>Normal (0°C)</span>
                  <span>+2.0°C</span>
                  <span>+4.0°C (Heatwave)</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-emerald-100 mb-1.5">
                  {isTamil ? "ஒப்பீட்டு மாற்று பயிர்" : "Alternative Resilient Crop"}
                </label>
                <select
                  value={altCrop}
                  onChange={(e) => setAltCrop(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-emerald-100 text-sm border border-slate-200 dark:border-[var(--border)] focus:ring-2 focus:ring-[#00F5A0] font-semibold"
                >
                  <option value="Finger Millet (Ragi)">Finger Millet / Ragi (கேழ்வரகு)</option>
                  <option value="Black Gram (Pulses)">Black Gram Pulses (உளுந்து)</option>
                  <option value="Maize">Maize (மக்காச்சோளம்)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Side-by-Side Comparison Grid */}
        {result && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Card 1: Baseline */}
            <div className="p-5 rounded-3xl bg-white dark:bg-[var(--surface)] border border-slate-200 dark:border-[var(--border)] shadow-xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[var(--border)] text-xs">
                  <span className="font-bold text-slate-500 dark:text-emerald-200/70 uppercase tracking-wider">
                    {isTamil ? "இயல்பான நிலை (Baseline)" : "Optimal Baseline"}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#22D3EE]/15 text-[#22D3EE] border border-[#22D3EE]/30">
                    Normal Weather
                  </span>
                </div>

                <div className="mt-3">
                  <h3 className="text-xl font-black text-slate-900 dark:text-white">
                    {result.baseline_scenario.crop_name}
                  </h3>
                  <p className="text-xs text-slate-400 dark:text-emerald-200/60 mt-0.5">
                    {result.land_area_acres} {isTamil ? "ஏக்கர் சாகுபடி" : "Acres Planned"}
                  </p>
                </div>

                <div className="mt-4 space-y-2 text-xs">
                  <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-[var(--border)]">
                    <span className="text-slate-400 dark:text-emerald-200/70">{isTamil ? "எதிர்பார்க்கப்படும் மகசூல்:" : "Expected Yield:"}</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {result.baseline_scenario.expected_yield_quintals} qtl
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-[var(--border)]">
                    <span className="text-slate-400 dark:text-emerald-200/70">{isTamil ? "நீர் தேவை:" : "Water Demand:"}</span>
                    <span className="font-semibold text-blue-600 dark:text-[#22D3EE]">
                      {(result.baseline_scenario.water_demand_m3 || 0).toLocaleString()} m³
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-100 dark:border-[var(--border)]">
                    <span className="text-slate-400 dark:text-emerald-200/70">{isTamil ? "உற்பத்தி செலவு:" : "Production Cost:"}</span>
                    <span className="font-semibold text-slate-700 dark:text-emerald-100">
                      ₹{(result.baseline_scenario.production_cost_inr || 0).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-slate-400 dark:text-emerald-200/70">{isTamil ? "நிகர லாபம்:" : "Net Profit:"}</span>
                    <span className="font-black text-[#00F5A0] text-sm">
                      ₹{(result.baseline_scenario.net_profit_inr || 0).toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-[var(--border)] flex items-center justify-between text-xs">
                <span className="text-slate-400 dark:text-emerald-200/70">{isTamil ? "நீர் திறன் (WUE):" : "WUE:"}</span>
                <span className="font-bold text-slate-700 dark:text-emerald-200">
                  {result.baseline_scenario.water_use_efficiency_kg_per_m3} kg/m³
                </span>
              </div>
            </div>

            {/* Card 2: Simulated Stress */}
            <div className="p-5 rounded-3xl bg-gradient-to-br from-rose-50/60 to-amber-50/40 dark:from-[#2A1118]/80 dark:to-[var(--surface)] border border-rose-300 dark:border-rose-900/60 shadow-xl flex flex-col justify-between ring-1 ring-rose-500/30">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-rose-200/60 dark:border-rose-900/40 text-xs">
                  <span className="font-bold text-rose-700 dark:text-[#F43F5E] uppercase tracking-wider flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5" />
                    {isTamil ? "பாதிக்கப்பட்ட நிலை (Stressed)" : "Under Simulated Stress"}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 dark:bg-[#F43F5E]/20 dark:text-[#F43F5E] border border-rose-300 dark:border-[#F43F5E]/30">
                    {result.water_availability_pct}% Water
                  </span>
                </div>

                <div className="mt-3">
                  <h3 className="text-xl font-black text-slate-900 dark:text-white">
                    {result.simulated_stress_scenario.crop_name}
                  </h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs font-bold text-rose-600 dark:text-[#F43F5E]">
                      -{result.yield_loss_pct}% Yield Drop
                    </span>
                    <span className="text-xs text-rose-600 dark:text-[#F43F5E]">
                      (-{result.profit_loss_pct}% Profit)
                    </span>
                  </div>
                </div>

                <div className="mt-4 space-y-2 text-xs">
                  <div className="flex justify-between py-1.5 border-b border-rose-200/40 dark:border-rose-900/40">
                    <span className="text-slate-500 dark:text-rose-200/70">{isTamil ? "எதிர்பார்க்கப்படும் மகசூல்:" : "Expected Yield:"}</span>
                    <span className="font-bold text-rose-600 dark:text-[#F43F5E]">
                      {result.simulated_stress_scenario.expected_yield_quintals} qtl
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-rose-200/40 dark:border-rose-900/40">
                    <span className="text-slate-500 dark:text-rose-200/70">{isTamil ? "கிடைக்கும் நீர்:" : "Available Water:"}</span>
                    <span className="font-semibold text-blue-600 dark:text-[#22D3EE]">
                      {(result.simulated_stress_scenario.water_demand_m3 || 0).toLocaleString()} m³
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-rose-200/40 dark:border-rose-900/40">
                    <span className="text-slate-500 dark:text-rose-200/70">{isTamil ? "உற்பத்தி செலவு:" : "Production Cost:"}</span>
                    <span className="font-semibold text-slate-800 dark:text-rose-100">
                      ₹{(result.simulated_stress_scenario.production_cost_inr || 0).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-slate-500 dark:text-rose-200/70">{isTamil ? "நிகர லாபம்:" : "Net Profit:"}</span>
                    <span className="font-black text-rose-600 dark:text-[#F43F5E] text-sm">
                      ₹{(result.simulated_stress_scenario.net_profit_inr || 0).toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-rose-200/60 dark:border-rose-900/40 flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-rose-200/70">{isTamil ? "இடர்தாங்கும் திறன்:" : "Resilience Score:"}</span>
                <span className="font-bold text-rose-600 dark:text-[#F43F5E]">
                  {result.simulated_stress_scenario.climate_resilience_score} / 100
                </span>
              </div>
            </div>

            {/* Card 3: Alternative Crop */}
            {result.alternative_crop_scenario && (
              <div className="p-5 rounded-3xl bg-gradient-to-br from-emerald-50/70 to-teal-50/50 dark:from-[#0E3524]/80 dark:to-[var(--surface)] border border-emerald-300 dark:border-[#00F5A0]/40 shadow-xl flex flex-col justify-between ring-1 ring-[#00F5A0]/30">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-emerald-200/60 dark:border-[#00F5A0]/20 text-xs">
                    <span className="font-bold text-emerald-800 dark:text-[#00F5A0] uppercase tracking-wider flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      {isTamil ? "பரிந்துரைக்கப்பட்ட மாற்று" : "Resilient Alternative"}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#00F5A0]/20 text-[#00F5A0] border border-[#00F5A0]/40">
                      Drought Hardy
                    </span>
                  </div>

                  <div className="mt-3">
                    <h3 className="text-xl font-black text-slate-900 dark:text-white">
                      {result.alternative_crop_scenario.crop_name}
                    </h3>
                    <p className="text-xs text-emerald-700 dark:text-[#00F5A0] font-semibold mt-0.5">
                      💡{" "}
                      {Math.round(
                        (1.0 -
                          result.alternative_crop_scenario.water_demand_m3 /
                            result.baseline_scenario.water_demand_m3) *
                          100
                      )}
                      % Less Water Footprint
                    </p>
                  </div>

                  <div className="mt-4 space-y-2 text-xs">
                    <div className="flex justify-between py-1.5 border-b border-emerald-200/40 dark:border-[#00F5A0]/20">
                      <span className="text-slate-500 dark:text-emerald-200/70">{isTamil ? "எதிர்பார்க்கப்படும் மகசூல்:" : "Expected Yield:"}</span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        {result.alternative_crop_scenario.expected_yield_quintals} qtl
                      </span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-emerald-200/40 dark:border-[#00F5A0]/20">
                      <span className="text-slate-500 dark:text-emerald-200/70">{isTamil ? "நீர் தேவை:" : "Water Demand:"}</span>
                      <span className="font-semibold text-blue-600 dark:text-[#22D3EE]">
                        {(result.alternative_crop_scenario.water_demand_m3 || 0).toLocaleString()} m³
                      </span>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-emerald-200/40 dark:border-[#00F5A0]/20">
                      <span className="text-slate-500 dark:text-emerald-200/70">{isTamil ? "உற்பத்தி செலவு:" : "Production Cost:"}</span>
                      <span className="font-semibold text-slate-800 dark:text-emerald-100">
                        ₹{(result.alternative_crop_scenario.production_cost_inr || 0).toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div className="flex justify-between py-1.5">
                      <span className="text-slate-500 dark:text-emerald-200/70">{isTamil ? "நிகர லாபம்:" : "Net Profit:"}</span>
                      <span className="font-black text-[#00F5A0] text-sm">
                        ₹{(result.alternative_crop_scenario.net_profit_inr || 0).toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-emerald-200/60 dark:border-[#00F5A0]/20 flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-emerald-200/70">{isTamil ? "இடர்தாங்கும் திறன்:" : "Resilience Score:"}</span>
                  <span className="font-bold text-[#00F5A0]">
                    {result.alternative_crop_scenario.climate_resilience_score} / 100
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Visual Chart Comparison */}
        <div className="p-6 rounded-3xl bg-white dark:bg-[var(--surface)] border border-slate-200 dark:border-[var(--border)] shadow-xl">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-[var(--border)]">
            <Scale className="w-4 h-4 text-[#00F5A0]" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {isTamil ? "நிகர லாப ஒப்பீடு (Net Profit Comparison ₹)" : "Scenario Net Profit Trajectory (₹)"}
            </h3>
          </div>

          <div className="h-64 mt-4 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1E4434" opacity={0.6} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#A7F3D0" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#A7F3D0" }} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#071710",
                    border: "1px solid #1E4434",
                    borderRadius: "14px",
                    fontSize: "12px",
                    color: "#00F5A0",
                  }}
                  formatter={(val: any) => [`₹${(val || 0).toLocaleString("en-IN")}`, "Net Profit"]}
                />
                <Bar dataKey="NetProfit" fill="#00F5A0" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Actionable Resilience Recommendations */}
        {result && result.recommended_adaptations.length > 0 && (
          <div className="p-6 rounded-3xl bg-gradient-to-br from-emerald-50 via-teal-50 to-white dark:from-[#11281E] dark:via-[var(--surface)] dark:to-[#0B1F17] border border-emerald-200 dark:border-[var(--border)] shadow-xl space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-emerald-200/60 dark:border-[var(--border)]">
              <Sparkles className="w-4 h-4 text-[#00F5A0]" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {isTamil ? "பரிந்துரைக்கப்பட்ட தணிப்பு நடவடிக்கைகள்" : "Recommended Agronomic Adaptation Roadmap"}
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {result.recommended_adaptations.map((adapt, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-white dark:bg-[var(--surface-muted)] border border-emerald-200/80 dark:border-[var(--border)] space-y-2 text-xs shadow-xs"
                >
                  <div className="font-bold text-emerald-900 dark:text-[#00F5A0] flex items-start gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#00F5A0] shrink-0 mt-0.5" />
                    <span>{adapt.action}</span>
                  </div>
                  <p className="text-slate-600 dark:text-emerald-100/80 leading-relaxed">{adapt.impact}</p>
                  <div className="pt-2 border-t border-slate-100 dark:border-[var(--border)] text-[11px] text-amber-700 dark:text-[#FFB703] font-semibold">
                    🏛️ {adapt.subsidy_eligible}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

