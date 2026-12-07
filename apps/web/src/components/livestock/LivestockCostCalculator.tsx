"use client";

import React, { useState, useEffect } from "react";
import {
  Calculator,
  DollarSign,
  TrendingUp,
  AlertCircle,
  HelpCircle,
  CheckCircle2,
  RefreshCw,
  Sparkles,
  Layers,
  ChevronDown,
  Info,
} from "lucide-react";
import { api } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n";

export default function LivestockCostCalculator() {
  const { language } = useI18n();
  const isTamil = language === "ta";

  // Category
  const [livestockType, setLivestockType] = useState<"cow" | "goat" | "poultry">("cow");
  const [animalCount, setAnimalCount] = useState<number>(2);

  // Custom Editable Inputs (with defaults based on TANUVAS)
  const [greenFodderPrice, setGreenFodderPrice] = useState<number>(1.5);
  const [dryFodderPrice, setDryFodderPrice] = useState<number>(4.0);
  const [concentratePrice, setConcentratePrice] = useState<number>(24.0);
  const [poultryFeedPrice, setPoultryFeedPrice] = useState<number>(32.0);

  // Production and Selling Prices
  const [milkPrice, setMilkPrice] = useState<number>(38.0);
  const [dailyMilkYield, setDailyMilkYield] = useState<number>(12.0);
  const [lactationDays, setLactationDays] = useState<number>(300);
  const [kidPrice, setKidPrice] = useState<number>(5500);
  const [eggPrice, setEggPrice] = useState<number>(12.0);
  const [meatPrice, setMeatPrice] = useState<number>(280.0);

  // Calculation Results
  const [loading, setLoading] = useState(false);
  const [calcResult, setCalcResult] = useState<any>(null);

  // Adjust default animal counts when switching type
  const handleTypeChange = (type: "cow" | "goat" | "poultry") => {
    setLivestockType(type);
    if (type === "cow") setAnimalCount(2);
    else if (type === "goat") setAnimalCount(10);
    else if (type === "poultry") setAnimalCount(100);
  };

  const runCalculation = async () => {
    try {
      setLoading(true);
      const res = await api.post("/livestock/calculator/estimate", {
        livestockType,
        animalCount,
        customFeedPrices: {
          greenFodder: greenFodderPrice,
          dryFodder: dryFodderPrice,
          concentrate: concentratePrice,
          poultryFeed: poultryFeedPrice,
        },
        milkPricePerLitre: milkPrice,
        dailyMilkYieldPerAnimal: dailyMilkYield,
        lactationDays,
        kidPrice,
        eggPrice,
        meatPricePerKg: meatPrice,
      });

      if (res?.costEstimates) {
        setCalcResult(res);
      }
    } catch (err: any) {
      console.error("Calculation failed:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runCalculation();
  }, [
    livestockType,
    animalCount,
    greenFodderPrice,
    dryFodderPrice,
    concentratePrice,
    poultryFeedPrice,
    milkPrice,
    dailyMilkYield,
    lactationDays,
    kidPrice,
    eggPrice,
    meatPrice,
  ]);

  return (
    <div className="space-y-6">
      {/* Category Selection Tabs */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { id: "cow", label: isTamil ? "கறவை மாடு வளர்ப்பு" : "Cow / Dairy Farming", icon: "🐄" },
          { id: "goat", label: isTamil ? "ஆடு வளர்ப்பு" : "Goat / Sheep Farming", icon: "🐐" },
          { id: "poultry", label: isTamil ? "நாட்டுக்கோழி வளர்ப்பு" : "Hen / Country Poultry", icon: "🐓" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => handleTypeChange(tab.id as any)}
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
                {tab.id === "cow" ? "Crossbred HF / Jersey" : tab.id === "goat" ? "Tellicherry / Kodi Adu" : "Aseel / Country Chicken"}
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Illustrative Notice Pill */}
      <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-slate-900 border border-emerald-200/80 dark:border-slate-800 text-[11px] text-slate-700 dark:text-slate-400 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>
            {isTamil
              ? "தொடக்க விலைகள் TANUVAS வழிகாட்டுதலின் அடிப்படையிலான மாதிரி மதிப்பீடுகள். உங்கள் உள்ளூர் சந்தை விலைக்கு ஏற்ப மாற்றிக் கொள்ளலாம்."
              : "Default values are illustrative scientific estimates (TANUVAS benchmarks). Customize inputs with your local feed & market rates."}
          </span>
        </div>
        <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-400 text-[10px] font-bold shrink-0">
          Editable
        </span>
      </div>

      {/* Main Grid: Inputs Left, Live Results Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Input Controls (5 Cols) */}
        <div className="lg:col-span-5 p-5 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
            <h3 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm flex items-center gap-2">
              <Calculator className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>{isTamil ? "உள்ளீடுகள் & உள்ளூர் சந்தை விலை" : "Animal Count & Feed Inputs"}</span>
            </h3>
            <span className="text-[10px] text-slate-500 dark:text-slate-400">Live Updating</span>
          </div>

          {/* Animal Count Slider */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-700 dark:text-slate-300 font-semibold">
                Number of Animals ({livestockType === "cow" ? "Cows" : livestockType === "goat" ? "Goats" : "Hens"})
              </span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm">{animalCount}</span>
            </div>
            <input
              type="range"
              min={livestockType === "poultry" ? "20" : "1"}
              max={livestockType === "poultry" ? "1000" : "50"}
              step={livestockType === "poultry" ? "10" : "1"}
              value={animalCount}
              onChange={(e) => setAnimalCount(Number(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
          </div>

          {/* Category-Specific Inputs */}
          {livestockType === "cow" && (
            <div className="space-y-3 pt-2 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-600 dark:text-slate-400 block mb-1">Green Fodder (₹/kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={greenFodderPrice}
                    onChange={(e) => setGreenFodderPrice(Number(e.target.value))}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                  <span className="text-[10px] text-slate-500 dark:text-slate-400">25 kg / cow / day</span>
                </div>

                <div>
                  <label className="text-slate-600 dark:text-slate-400 block mb-1">Dry Fodder / Straw (₹/kg)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={dryFodderPrice}
                    onChange={(e) => setDryFodderPrice(Number(e.target.value))}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                  <span className="text-[10px] text-slate-500 dark:text-slate-400">5 kg / cow / day</span>
                </div>
              </div>

              <div>
                <label className="text-slate-600 dark:text-slate-400 block mb-1">Dairy Concentrate Feed (₹/kg)</label>
                <input
                  type="number"
                  step="1"
                  value={concentratePrice}
                  onChange={(e) => setConcentratePrice(Number(e.target.value))}
                  className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                />
                <span className="text-[10px] text-slate-500 dark:text-slate-400">4 kg / cow / day</span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                <div>
                  <label className="text-slate-600 dark:text-slate-400 block mb-1">Daily Milk Yield / Cow (Litres)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={dailyMilkYield}
                    onChange={(e) => setDailyMilkYield(Number(e.target.value))}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-slate-600 dark:text-slate-400 block mb-1">Milk Sale Price (₹/Litre)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={milkPrice}
                    onChange={(e) => setMilkPrice(Number(e.target.value))}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            </div>
          )}

          {livestockType === "goat" && (
            <div className="space-y-3 pt-2 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-600 dark:text-slate-400 block mb-1">Green Fodder (₹/kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={greenFodderPrice}
                    onChange={(e) => setGreenFodderPrice(Number(e.target.value))}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-slate-600 dark:text-slate-400 block mb-1">Concentrate Feed (₹/kg)</label>
                  <input
                    type="number"
                    step="1"
                    value={concentratePrice}
                    onChange={(e) => setConcentratePrice(Number(e.target.value))}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                <label className="text-slate-600 dark:text-slate-400 block mb-1">Expected Kid Sale Price at 6 Months (₹)</label>
                <input
                  type="number"
                  step="100"
                  value={kidPrice}
                  onChange={(e) => setKidPrice(Number(e.target.value))}
                  className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                />
                <span className="text-[10px] text-slate-500 dark:text-slate-400">Benchmark: 2.0 kids per adult doe / year</span>
              </div>
            </div>
          )}

          {livestockType === "poultry" && (
            <div className="space-y-3 pt-2 text-xs">
              <div>
                <label className="text-slate-600 dark:text-slate-400 block mb-1">Commercial Poultry Mash / Feed (₹/kg)</label>
                <input
                  type="number"
                  step="0.5"
                  value={poultryFeedPrice}
                  onChange={(e) => setPoultryFeedPrice(Number(e.target.value))}
                  className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                />
                <span className="text-[10px] text-slate-500 dark:text-slate-400">75 grams / bird / day</span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                <div>
                  <label className="text-slate-600 dark:text-slate-400 block mb-1">Country Egg Price (₹)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={eggPrice}
                    onChange={(e) => setEggPrice(Number(e.target.value))}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="text-slate-600 dark:text-slate-400 block mb-1">Live Meat Price (₹/kg)</label>
                  <input
                    type="number"
                    step="5"
                    value={meatPrice}
                    onChange={(e) => setMeatPrice(Number(e.target.value))}
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Live Financial Projections (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Top Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider">
                Monthly Maintenance
              </span>
              <p className="text-xl font-black text-rose-600 dark:text-rose-400 mt-1">
                ₹ {calcResult?.costEstimates?.totalMonthlyExpenses?.toLocaleString("en-IN") || "0"}
              </p>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">
                (₹ {calcResult?.costEstimates?.dailyCostPerAnimal} / animal / day)
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider">
                Monthly Revenue
              </span>
              <p className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
                ₹ {calcResult?.incomeProjections?.monthlyRevenue?.toLocaleString("en-IN") || "0"}
              </p>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">Sales + Manure Value</span>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50/80 dark:bg-slate-900 border border-emerald-300 dark:border-emerald-500/40 col-span-2 sm:col-span-1 shadow-xs">
              <span className="text-[10px] uppercase font-bold text-emerald-800 dark:text-emerald-300 tracking-wider">
                Estimated Net Profit
              </span>
              <p className="text-xl font-black text-emerald-800 dark:text-emerald-300 mt-1">
                ₹ {calcResult?.incomeProjections?.monthlyNetProfit?.toLocaleString("en-IN") || "0"}
              </p>
              <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold">
                Per Month
              </span>
            </div>
          </div>

          {/* Unit Cost Production & Break-Even Pill */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div>
              <span className="text-slate-500 dark:text-slate-400 block text-[11px]">Production Cost Index:</span>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                ₹ {calcResult?.costEstimates?.costPerUnitProduction} <span className="text-slate-500 dark:text-slate-400 font-normal">{calcResult?.costEstimates?.costUnitLabel}</span>
              </p>
            </div>

            <div className="sm:text-right">
              <span className="text-slate-500 dark:text-slate-400 block text-[11px]">Capital Break-Even Period:</span>
              <p className="text-sm font-bold text-amber-700 dark:text-amber-400">
                {calcResult?.incomeProjections?.breakEvenPeriodMonths || "0"} Months
              </p>
            </div>
          </div>

          {/* 3 Scenario Comparison Cards */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
              Multi-Scenario Sensitivity Analysis
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Scenario 1: Low Cost */}
              <div className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-500/40 text-xs space-y-1 shadow-xs">
                <span className="font-bold text-emerald-800 dark:text-emerald-400 text-xs block">Low Cost (Optimal)</span>
                <p className="text-lg font-bold text-slate-900 dark:text-white">
                  ₹ {calcResult?.scenarios?.lowCost?.monthlyNetProfit?.toLocaleString("en-IN")}
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-normal"> / mo</span>
                </p>
                <p className="text-[10px] text-slate-600 dark:text-slate-300 leading-tight">
                  {calcResult?.scenarios?.lowCost?.description}
                </p>
              </div>

              {/* Scenario 2: Realistic Medium */}
              <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs space-y-1 shadow-xs">
                <span className="font-bold text-slate-900 dark:text-white text-xs block">Realistic Market</span>
                <p className="text-lg font-bold text-emerald-700 dark:text-emerald-400">
                  ₹ {calcResult?.scenarios?.realisticMedium?.monthlyNetProfit?.toLocaleString("en-IN")}
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-normal"> / mo</span>
                </p>
                <p className="text-[10px] text-slate-600 dark:text-slate-400 leading-tight">
                  {calcResult?.scenarios?.realisticMedium?.description}
                </p>
              </div>

              {/* Scenario 3: High Cost */}
              <div className="p-3.5 rounded-xl bg-rose-50/80 dark:bg-rose-950/30 border border-rose-300 dark:border-rose-500/30 text-xs space-y-1 shadow-xs">
                <span className="font-bold text-rose-800 dark:text-rose-300 text-xs block">Peak Summer Cost</span>
                <p className="text-lg font-bold text-slate-900 dark:text-white">
                  ₹ {calcResult?.scenarios?.highCost?.monthlyNetProfit?.toLocaleString("en-IN")}
                  <span className="text-[10px] text-slate-500 dark:text-slate-400 font-normal"> / mo</span>
                </p>
                <p className="text-[10px] text-slate-600 dark:text-slate-400 leading-tight">
                  {calcResult?.scenarios?.highCost?.description}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

