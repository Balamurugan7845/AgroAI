"use client";

import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { apiRequest } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import { useI18n } from "@/lib/i18n";
import { formatCurrency } from "@/lib/utils";
import {
  Calculator,
  IndianRupee,
  TrendingUp,
  TrendingDown,
  Sprout,
  Droplets,
  ShieldCheck,
  AlertTriangle,
  Award,
  Sparkles,
  Layers,
  ArrowRight,
  Sliders,
  CheckCircle2,
  RefreshCw,
  Info,
  MapPin,
  Building2,
  Calendar,
  Truck,
  FileText,
  Printer,
  ChevronDown,
  HelpCircle,
  Clock,
  FlaskConical,
  BarChart3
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
  LineChart,
  Line,
  Cell
} from "recharts";

interface Farm {
  id: number;
  name: string;
  district: string;
  total_area: number;
  area_unit: string;
}

export default function ProfitOptimizerPage() {
  const { user } = useAuth();
  const { t } = useI18n();

  // Registered farms
  const [farms, setFarms] = useState<Farm[]>([]);
  const [selectedFarmId, setSelectedFarmId] = useState<string>("");

  // Input Parameters
  const [landAreaAcres, setLandAreaAcres] = useState<number>(2.5);
  const [district, setDistrict] = useState<string>("Thanjavur");
  const [soilType, setSoilType] = useState<string>("Clay Loam");
  const [soilPh, setSoilPh] = useState<number>(6.8);
  const [nitrogen, setNitrogen] = useState<number>(180);
  const [phosphorus, setPhosphorus] = useState<number>(22);
  const [potassium, setPotassium] = useState<number>(160);
  const [waterAvailabilityPct, setWaterAvailabilityPct] = useState<number>(0); // -40% to +40%
  const [currentSeason, setCurrentSeason] = useState<string>("Samba / Thaladi (Aug - Jan)");
  const [availableBudgetInr, setAvailableBudgetInr] = useState<number>(75000);
  const [distanceToMandiKm, setDistanceToMandiKm] = useState<number>(18);
  const [selectedMandi, setSelectedMandi] = useState<string>("Kumbakonam Regulated Market");

  // Analysis State
  const [loading, setLoading] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [selectedCrop, setSelectedCrop] = useState<any>(null);

  // Simulator Sliders State
  const [simPricePerQtl, setSimPricePerQtl] = useState<number>(2450);
  const [simYieldPerAcre, setSimYieldPerAcre] = useState<number>(26.5);
  const [simFertilizerMult, setSimFertilizerMult] = useState<number>(1.0);
  const [simLabourMult, setSimLabourMult] = useState<number>(1.0);
  const [simIrrigationMult, setSimIrrigationMult] = useState<number>(1.0);
  const [simulatedData, setSimulatedData] = useState<any>(null);
  const [simLoading, setSimLoading] = useState<boolean>(false);

  // Load farms on mount
  useEffect(() => {
    apiRequest("/farms")
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setFarms(data);
          setSelectedFarmId(String(data[0].id));
          if (data[0].district) setDistrict(data[0].district);
          if (data[0].total_area) setLandAreaAcres(Number(data[0].total_area));
        }
      })
      .catch(() => {});

    // Initial analysis
    runProfitAnalysis();
  }, []);

  const handleFarmSelect = (farmId: string) => {
    setSelectedFarmId(farmId);
    const f = farms.find((farm) => String(farm.id) === farmId);
    if (f) {
      if (f.district) setDistrict(f.district);
      if (f.total_area) setLandAreaAcres(Number(f.total_area));
    }
  };

  const runProfitAnalysis = async () => {
    setLoading(true);
    try {
      const res = await apiRequest("/profit/analyze", {
        method: "POST",
        body: JSON.stringify({
          landAreaAcres: Number(landAreaAcres),
          district,
          soilType,
          soilPh: Number(soilPh),
          nitrogen: Number(nitrogen),
          phosphorus: Number(phosphorus),
          potassium: Number(potassium),
          waterAvailabilityPct: Number(waterAvailabilityPct),
          currentSeason,
          availableBudgetInr: Number(availableBudgetInr),
          distanceToMandiKm: Number(distanceToMandiKm),
          selectedMandi,
        }),
      });
      setAnalysisResult(res);
      if (res.crops && res.crops.length > 0) {
        setSelectedCrop(res.crops[0]);
        setSimPricePerQtl(res.crops[0].metrics.expectedSellingPricePerQuintal);
        setSimYieldPerAcre(res.crops[0].metrics.expectedYieldPerAcre);
      }
    } catch (err) {
      console.error("Failed to run profit analysis", err);
    } finally {
      setLoading(false);
    }
  };

  // Recalculate simulation when sliders or selected crop change
  useEffect(() => {
    if (!selectedCrop) return;
    const timer = setTimeout(() => {
      runSimulation();
    }, 150);
    return () => clearTimeout(timer);
  }, [selectedCrop, simPricePerQtl, simYieldPerAcre, simFertilizerMult, simLabourMult, simIrrigationMult, distanceToMandiKm, landAreaAcres]);

  const runSimulation = async () => {
    if (!selectedCrop) return;
    setSimLoading(true);
    try {
      const res = await apiRequest("/profit/simulate-scenario", {
        method: "POST",
        body: JSON.stringify({
          cropKey: selectedCrop.cropKey,
          landAreaAcres: Number(landAreaAcres),
          sellingPricePerQuintal: Number(simPricePerQtl),
          expectedYieldPerAcre: Number(simYieldPerAcre),
          fertilizerCostMultiplier: Number(simFertilizerMult),
          labourCostMultiplier: Number(simLabourMult),
          irrigationCostMultiplier: Number(simIrrigationMult),
          transportDistanceKm: Number(distanceToMandiKm),
        }),
      });
      setSimulatedData(res);
    } catch (err) {
      console.error("Simulation failed", err);
    } finally {
      setSimLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 pb-20">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#168653]/15 text-[#00F5A0] dark:text-[#86B94A] text-xs font-bold mb-1.5">
              <Calculator className="w-3.5 h-3.5" />
              Agronomic Economics & Net Margin Intelligence
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] tracking-tight">
              AI Crop Profit Optimizer & Scenario Forecaster
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1 max-w-3xl">
              Model defensible crop cultivation returns grounded in TNAU agronomic benchmarks, live AGMARKNET mandi prices, and soil-water availability.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text-primary)] hover:border-[#168653] flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4 text-[#168653]" />
              Print Dossier
            </button>
            <button
              onClick={runProfitAnalysis}
              disabled={loading}
              className="px-4 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-[#168653] to-[#00F5A0] hover:opacity-95 text-slate-950 flex items-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              {loading ? "Optimizing..." : "Recalculate Model"}
            </button>
          </div>
        </div>

        {/* 1. Farmer Input Parameters Section */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
            <div className="flex items-center gap-2">
              <Sprout className="w-5 h-5 text-[#00F5A0]" />
              <h2 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider">
                1. Cultivation Profile & Farm Parameters
              </h2>
            </div>
            {farms.length > 0 && (
              <span className="text-xs text-[var(--text-secondary)] font-medium">
                Linked to {farms.length} Registered Farms
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            {/* Registered Farm Selector */}
            {farms.length > 0 && (
              <div>
                <label className="block font-semibold mb-1 text-[var(--text-primary)]">Select Farm</label>
                <select
                  value={selectedFarmId}
                  onChange={(e) => handleFarmSelect(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)]"
                >
                  {farms.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} ({f.district} - {f.total_area} {f.area_unit})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block font-semibold mb-1 text-[var(--text-primary)]">Cultivated Area (Acres)</label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                max="50"
                value={landAreaAcres}
                onChange={(e) => setLandAreaAcres(parseFloat(e.target.value) || 1)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)]"
              />
            </div>

            <div>
              <label className="block font-semibold mb-1 text-[var(--text-primary)]">District</label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)]"
              >
                <option value="Thanjavur">Thanjavur (Cauvery Delta)</option>
                <option value="Tiruchirappalli">Tiruchirappalli</option>
                <option value="Coimbatore">Coimbatore</option>
                <option value="Madurai">Madurai</option>
                <option value="Erode">Erode</option>
                <option value="Dharmapuri">Dharmapuri</option>
                <option value="Villupuram">Villupuram</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold mb-1 text-[var(--text-primary)]">Soil Type</label>
              <select
                value={soilType}
                onChange={(e) => setSoilType(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)]"
              >
                <option value="Clay Loam">Clay Loam (Heavy Alluvium)</option>
                <option value="Sandy Loam">Sandy Loam</option>
                <option value="Red Loam">Red Loam Soil</option>
                <option value="Deep Black Soil">Deep Black Soil (Regur)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold mb-1 text-[var(--text-primary)]">Soil pH Level</label>
              <input
                type="number"
                step="0.1"
                min="4"
                max="9"
                value={soilPh}
                onChange={(e) => setSoilPh(parseFloat(e.target.value) || 7)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)]"
              />
            </div>

            <div>
              <label className="block font-semibold mb-1 text-[var(--text-primary)]">Nitrogen (N) kg/ha</label>
              <input
                type="number"
                value={nitrogen}
                onChange={(e) => setNitrogen(parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)]"
              />
            </div>

            <div>
              <label className="block font-semibold mb-1 text-[var(--text-primary)]">Water Availability Factor</label>
              <select
                value={waterAvailabilityPct}
                onChange={(e) => setWaterAvailabilityPct(parseInt(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)]"
              >
                <option value="30">+30% Surplus (Canal release active)</option>
                <option value="0">Normal Baseline (Sufficient)</option>
                <option value="-25">-25% Moderate Deficit</option>
                <option value="-50">-50% Severe Water Stress</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold mb-1 text-[var(--text-primary)]">Distance to Selling Mandi (km)</label>
              <input
                type="number"
                min="1"
                max="150"
                value={distanceToMandiKm}
                onChange={(e) => setDistanceToMandiKm(parseInt(e.target.value) || 10)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)]"
              />
            </div>
          </div>
        </div>

        {/* 2. Category Champions & Strategic Rankings */}
        {analysisResult?.rankings && (
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-2">
              <Award className="w-4 h-4 text-[#FFB703]" />
              Agronomic Decision Matrix & Strategy Champions
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {[
                {
                  badge: "🏆 Highest Net Profit",
                  crop: analysisResult.rankings.bestProfit,
                  metric: formatCurrency(analysisResult.rankings.bestProfit?.metrics.estimatedNetProfitInr),
                  sub: `${formatCurrency(analysisResult.rankings.bestProfit?.metrics.profitPerAcreInr)}/acre`,
                  color: "border-[#00F5A0]/40 bg-[#00F5A0]/10 text-[#00F5A0]",
                },
                {
                  badge: "🛡️ Lowest Risk Profile",
                  crop: analysisResult.rankings.bestLowerRisk,
                  metric: `${analysisResult.rankings.bestLowerRisk?.metrics.roiPercent}% ROI`,
                  sub: `${analysisResult.rankings.bestLowerRisk?.riskRating} Volatility`,
                  color: "border-[#22D3EE]/40 bg-[#22D3EE]/10 text-[#22D3EE]",
                },
                {
                  badge: "💧 Water Efficient",
                  crop: analysisResult.rankings.bestWaterEfficient,
                  metric: `${analysisResult.rankings.bestWaterEfficient?.waterRequirementMm} mm`,
                  sub: `${analysisResult.rankings.bestWaterEfficient?.waterUseEfficiencyScore}/100 WUE Index`,
                  color: "border-[#86B94A]/40 bg-[#86B94A]/10 text-[#86B94A]",
                },
                {
                  badge: "🌱 Best Soil Match",
                  crop: analysisResult.rankings.bestSoilSuitable,
                  metric: `${analysisResult.rankings.bestSoilSuitable?.suitabilityScore}% Match`,
                  sub: `pH ${soilPh} Grounded`,
                  color: "border-[#FFB703]/40 bg-[#FFB703]/10 text-[#FFB703]",
                },
                {
                  badge: "⚡ Shortest Duration",
                  crop: analysisResult.rankings.bestShortDuration,
                  metric: `${analysisResult.rankings.bestShortDuration?.durationDays} Days`,
                  sub: "Rapid Capital Turnover",
                  color: "border-purple-500/40 bg-purple-500/10 text-purple-400",
                },
              ].map((card, i) => (
                <div
                  key={i}
                  onClick={() => {
                    if (card.crop) {
                      setSelectedCrop(card.crop);
                      setSimPricePerQtl(card.crop.metrics.expectedSellingPricePerQuintal);
                      setSimYieldPerAcre(card.crop.metrics.expectedYieldPerAcre);
                    }
                  }}
                  className={`p-4 rounded-2xl border ${card.color} bg-[var(--surface)] hover:scale-[1.02] transition-all cursor-pointer shadow-xs`}
                >
                  <div className="text-[10px] font-bold uppercase tracking-wider mb-2 opacity-90">
                    {card.badge}
                  </div>
                  <div className="text-xs font-black text-[var(--text-primary)] truncate">
                    {card.crop?.cropNameEn}
                  </div>
                  <div className="text-lg font-black mt-1 text-[var(--text-primary)]">
                    {card.metric}
                  </div>
                  <div className="text-[10px] text-[var(--text-secondary)] mt-0.5">
                    {card.sub}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. Comprehensive Crop Profit Comparison Table */}
        {analysisResult?.crops && (
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
              <div>
                <h2 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-[#168653]" />
                  2. Crop Profit & Agronomic Comparison (for {landAreaAcres} Acres)
                </h2>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Click any crop row to activate instant scenario stress-testing below.
                </p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#168653]/15 text-[#168653] dark:text-[#86B94A]">
                Sorted by Net Estimated Profit
              </span>
            </div>

            <div className="relative overflow-x-auto overflow-y-auto max-h-[500px] rounded-xl border border-[var(--border)] scrollbar-thin scrollbar-thumb-emerald-700/40 scrollbar-track-transparent">
              <table className="w-full text-xs border-collapse">
                <thead className="sticky top-0 z-10 bg-[var(--surface)] shadow-xs backdrop-blur-sm">
                  <tr className="border-b border-[var(--border)] text-[var(--text-secondary)] text-[11px] bg-[var(--surface)]">
                    <th className="text-left py-2.5 px-3 font-semibold bg-[var(--surface)]">Crop & Variety</th>
                    <th className="text-center py-2.5 px-3 font-semibold bg-[var(--surface)]">Suitability</th>
                    <th className="text-right py-2.5 px-3 font-semibold bg-[var(--surface)]">Expected Yield</th>
                    <th className="text-right py-2.5 px-3 font-semibold bg-[var(--surface)]">Mandi Price</th>
                    <th className="text-right py-2.5 px-3 font-semibold bg-[var(--surface)]">Gross Revenue</th>
                    <th className="text-right py-2.5 px-3 font-semibold bg-[var(--surface)]">Total Cost</th>
                    <th className="text-right py-2.5 px-3 font-semibold bg-[var(--surface)]">Net Profit</th>
                    <th className="text-right py-2.5 px-3 font-semibold bg-[var(--surface)]">Break-Even</th>
                    <th className="text-center py-2.5 px-3 font-semibold bg-[var(--surface)]">Risk</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]/60">
                  {analysisResult.crops.map((crop: any) => {
                    const isSelected = selectedCrop?.cropKey === crop.cropKey;
                    return (
                      <tr
                        key={crop.cropKey}
                        onClick={() => {
                          setSelectedCrop(crop);
                          setSimPricePerQtl(crop.metrics.expectedSellingPricePerQuintal);
                          setSimYieldPerAcre(crop.metrics.expectedYieldPerAcre);
                        }}
                        className={`hover:bg-[var(--surface-muted)] cursor-pointer transition-colors ${
                          isSelected ? "bg-[#168653]/15 border-l-4 border-l-[#00F5A0]" : ""
                        }`}
                      >
                        <td className="py-3 px-3">
                          <div className="font-bold text-[var(--text-primary)]">{crop.cropNameEn}</div>
                          <div className="text-[10px] text-[var(--text-secondary)]">{crop.cropNameTa} • {crop.durationDays}d</div>
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                            crop.suitabilityScore >= 85 ? "bg-[#00F5A0]/15 text-[#00F5A0]" : "bg-[#FFB703]/15 text-[#FFB703]"
                          }`}>
                            {crop.suitabilityScore}%
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <span className="font-bold text-[var(--text-primary)]">{crop.metrics.totalExpectedYieldQuintals} qtl</span>
                          <div className="text-[10px] text-[var(--text-secondary)]">{crop.metrics.expectedYieldPerAcre} qtl/ac</div>
                        </td>
                        <td className="py-3 px-3 text-right font-semibold text-[var(--text-primary)]">
                          {formatCurrency(crop.metrics.expectedSellingPricePerQuintal)}/qtl
                        </td>
                        <td className="py-3 px-3 text-right font-bold text-[var(--text-primary)]">
                          {formatCurrency(crop.metrics.grossRevenueInr)}
                        </td>
                        <td className="py-3 px-3 text-right text-red-600 dark:text-red-400 font-semibold">
                          {formatCurrency(crop.metrics.totalCultivationCostInr)}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <div className="text-emerald-600 dark:text-[#00F5A0] font-black text-sm">
                            {formatCurrency(crop.metrics.estimatedNetProfitInr)}
                          </div>
                          <div className="text-[10px] text-emerald-600/80 dark:text-[#00F5A0]/80">
                            {formatCurrency(crop.metrics.profitPerAcreInr)}/ac ({crop.metrics.roiPercent}% ROI)
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right text-[var(--text-secondary)]">
                          {formatCurrency(crop.metrics.breakEvenPricePerQuintal)}/qtl
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            crop.riskRating === "Low"
                              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                              : crop.riskRating === "Medium"
                              ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                              : "bg-red-500/10 text-red-600 dark:text-red-400"
                          }`}>
                            {crop.riskRating}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 4. Interactive Scenario Stress-Testing Simulator */}
        {selectedCrop && (
          <div className="bg-[var(--surface)] border-2 border-[#168653] dark:border-[#00F5A0]/60 rounded-2xl p-6 shadow-md space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-[#00F5A0]/15 text-[#00F5A0] border border-[#00F5A0]/30">
                  Interactive Simulator
                </span>
                <h2 className="text-base font-black text-[var(--text-primary)] mt-1 flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-[#00F5A0]" />
                  Real-time Stress Testing: {selectedCrop.cropNameEn}
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Adjust market prices, yield anomalies, and input multipliers to test break-even and profit resilience.
                </p>
              </div>

              {simulatedData && (
                <div className="text-right">
                  <div className="text-xs text-[var(--text-secondary)]">Simulated Net Profit</div>
                  <div className={`text-2xl font-black ${
                    simulatedData.netProfit >= 0 ? "text-[#00F5A0]" : "text-red-500"
                  }`}>
                    {formatCurrency(simulatedData.netProfit)}
                  </div>
                  <div className="text-[10px] text-[var(--text-secondary)]">
                    ROI: {simulatedData.roiPercent}% • Break-Even: {formatCurrency(simulatedData.breakEvenPricePerQuintal)}/qtl
                  </div>
                </div>
              )}
            </div>

            {/* Sliders Grid */}
            {(() => {
              const baseMin = selectedCrop?.mandiPriceBenchmarks?.minPricePerQuintal || (simPricePerQtl ? Math.round(simPricePerQtl * 0.75) : 1500);
              const baseMax = selectedCrop?.mandiPriceBenchmarks?.maxPricePerQuintal || (simPricePerQtl ? Math.round(simPricePerQtl * 1.25) : 3500);
              const sliderMin = Math.max(500, Math.round(baseMin * 0.7));
              const sliderMax = Math.max(sliderMin + 500, Math.round(baseMax * 1.4));

              return (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 text-xs">
                  <div className="space-y-1.5 p-3 rounded-xl bg-[var(--surface-muted)]">
                    <div className="flex justify-between font-semibold">
                      <span>Mandi Selling Price</span>
                      <span className="text-[#00F5A0] font-black">₹{simPricePerQtl}/qtl</span>
                    </div>
                    <input
                      type="range"
                      min={sliderMin}
                      max={sliderMax}
                      step="50"
                      value={simPricePerQtl}
                      onChange={(e) => setSimPricePerQtl(parseInt(e.target.value) || 2000)}
                      className="w-full accent-[#00F5A0]"
                    />
                    <div className="flex justify-between text-[10px] text-[var(--text-secondary)]">
                      <span>Min: ₹{sliderMin}</span>
                      <span>Max: ₹{sliderMax}</span>
                    </div>
                  </div>

                  <div className="space-y-1.5 p-3 rounded-xl bg-[var(--surface-muted)]">
                    <div className="flex justify-between font-semibold">
                      <span>Expected Yield / Acre</span>
                      <span className="text-[#22D3EE] font-black">{simYieldPerAcre} qtl</span>
                    </div>
                    <input
                      type="range"
                      min="3"
                      max="45"
                      step="0.5"
                      value={simYieldPerAcre}
                      onChange={(e) => setSimYieldPerAcre(parseFloat(e.target.value) || 10)}
                      className="w-full accent-[#22D3EE]"
                    />
                    <div className="flex justify-between text-[10px] text-[var(--text-secondary)]">
                      <span>Drought: 5 qtl</span>
                      <span>Bumper: 35 qtl</span>
                    </div>
                  </div>

                  <div className="space-y-1.5 p-3 rounded-xl bg-[var(--surface-muted)]">
                    <div className="flex justify-between font-semibold">
                      <span>Fertilizer Cost Multiplier</span>
                      <span className="text-[#FFB703] font-black">{simFertilizerMult}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.8"
                      max="2.0"
                      step="0.1"
                      value={simFertilizerMult}
                      onChange={(e) => setSimFertilizerMult(parseFloat(e.target.value) || 1.0)}
                      className="w-full accent-[#FFB703]"
                    />
                    <div className="flex justify-between text-[10px] text-[var(--text-secondary)]">
                      <span>-20% Subsidized</span>
                      <span>+100% Inflation</span>
                    </div>
                  </div>

                  <div className="space-y-1.5 p-3 rounded-xl bg-[var(--surface-muted)]">
                    <div className="flex justify-between font-semibold">
                      <span>Labour Wage Multiplier</span>
                      <span className="text-purple-400 font-black">{simLabourMult}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.8"
                      max="1.8"
                      step="0.1"
                      value={simLabourMult}
                      onChange={(e) => setSimLabourMult(parseFloat(e.target.value) || 1.0)}
                      className="w-full accent-purple-400"
                    />
                    <div className="flex justify-between text-[10px] text-[var(--text-secondary)]">
                      <span>Baseline</span>
                      <span>+80% Peak Season</span>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Visual Charts: Price Sensitivity & Cost Breakdown */}
            {simulatedData?.priceSensitivity && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-3">
                {/* Price Sensitivity Line Chart */}
                <div className="p-4 rounded-xl bg-[var(--surface-muted)] space-y-2">
                  <div className="text-xs font-bold text-[var(--text-primary)]">
                    Price Sensitivity Analysis (Net Profit vs Market Price Delta)
                  </div>
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={simulatedData.priceSensitivity}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                        <XAxis dataKey="pricePerQuintal" tickFormatter={(v) => `₹${v}`} tick={{ fontSize: 10 }} />
                        <YAxis tickFormatter={(v) => `₹${v / 1000}k`} tick={{ fontSize: 10 }} />
                        <Tooltip
                          formatter={(value: any) => [formatCurrency(Number(value)), "Net Profit"]}
                          labelFormatter={(label) => `Selling Price: ₹${label}/qtl`}
                        />
                        <Line
                          type="monotone"
                          dataKey="netProfit"
                          stroke="#00F5A0"
                          strokeWidth={3}
                          dot={{ fill: "#00F5A0", r: 4 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Cultivation Cost Breakdown Bar Chart */}
                <div className="p-4 rounded-xl bg-[var(--surface-muted)] space-y-2">
                  <div className="text-xs font-bold text-[var(--text-primary)]">
                    Detailed Cultivation & Mandi Cost Components (₹ INR)
                  </div>
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={[
                          { name: "Labour", cost: simulatedData.costBreakdown.labour },
                          { name: "Fertilizer", cost: simulatedData.costBreakdown.fertilizers },
                          { name: "Seeds", cost: simulatedData.costBreakdown.seeds },
                          { name: "Irrigation", cost: simulatedData.costBreakdown.irrigation },
                          { name: "Harvest", cost: simulatedData.costBreakdown.harvesting },
                          { name: "Transport", cost: simulatedData.costBreakdown.transport },
                          { name: "Mandi Fee", cost: simulatedData.costBreakdown.mandiFees },
                        ]}
                      >
                        <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                        <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                        <YAxis tickFormatter={(v) => `₹${v / 1000}k`} tick={{ fontSize: 10 }} />
                        <Tooltip formatter={(value: any) => [formatCurrency(Number(value)), "Cost"]} />
                        <Bar dataKey="cost" fill="#168653" radius={[4, 4, 0, 0]}>
                          <Cell fill="#FFB703" />
                          <Cell fill="#168653" />
                          <Cell fill="#22D3EE" />
                          <Cell fill="#00F5A0" />
                          <Cell fill="#A78BFA" />
                          <Cell fill="#F472B6" />
                          <Cell fill="#FB923C" />
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

