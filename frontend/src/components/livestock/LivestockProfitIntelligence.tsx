"use client";

import React, { useState } from "react";
import {
  TrendingUp,
  DollarSign,
  PieChart,
  ShieldAlert,
  Sparkles,
  Layers,
  ArrowUpRight,
  Info,
} from "lucide-react";
import { useI18n } from "@/lib/i18n";

export default function LivestockProfitIntelligence() {
  const { language } = useI18n();
  const isTamil = language === "ta";

  const [activeModel, setActiveModel] = useState<"dairy" | "goat" | "poultry">("dairy");

  const models = {
    dairy: {
      title: "Crossbred Dairy Unit (2 Cows - Crossbred HF/Jersey)",
      totalRevenueMonthly: 30780,
      feedExpenseMonthly: 14400,
      healthcareMonthly: 1100,
      labourAndOverheadsMonthly: 2100,
      totalExpenseMonthly: 17600,
      netProfitMonthly: 13180,
      annualNetProfit: 158160,
      breakEvenMonths: 6.8,
      revenueStreams: [
        { name: "Liquid Milk Sales (24 Litres/day @ ₹38/Litre)", amount: 27360, share: "88.9%" },
        { name: "Farmyard Manure / Organic Compost (Cow dung slurry)", amount: 1200, share: "3.9%" },
        { name: "Cow Urine for Panchagavya & Bio-fertilizer", amount: 600, share: "2.0%" },
        { name: "Calf Asset Valuation Gain", amount: 1620, share: "5.2%" },
      ],
      expenseBreakdown: [
        { name: "Green Fodder (CO-4 / Super Napier 50 kg/day)", amount: 2250, share: "12.8%" },
        { name: "Paddy Straw / Dry Fodder (10 kg/day)", amount: 1200, share: "6.8%" },
        { name: "Dairy Concentrate Mash (8 kg/day @ ₹24/kg)", amount: 5760, share: "32.7%" },
        { name: "Veterinary, Deworming & Mineral Mixture", amount: 1100, share: "6.3%" },
        { name: "Milking Labour & Water/Electricity", amount: 2100, share: "11.9%" },
      ],
      riskIndicators: [
        { factor: "Fodder Scarcity Risk", level: "Medium", advice: "Establish on-farm perennial fodder plot (CO-4) with drip irrigation." },
        { factor: "Milk Price Fluctuation", level: "Low", advice: "Supply to Aavin primary milk cooperative for assured price and fat-SNF incentives." },
        { factor: "Mastitis & Reproductive Risk", level: "Medium", advice: "Follow teat dipping post-milking and maintain dry bedding." },
      ],
    },
    goat: {
      title: "Commercial Goat Breeding Unit (10 Does + 1 Buck - Tellicherry)",
      totalRevenueMonthly: 14200,
      feedExpenseMonthly: 5400,
      healthcareMonthly: 850,
      labourAndOverheadsMonthly: 1500,
      totalExpenseMonthly: 7750,
      netProfitMonthly: 6450,
      annualNetProfit: 77400,
      breakEvenMonths: 10.1,
      revenueStreams: [
        { name: "Kid Sales at 6 Months (20 kids/year @ ₹5,500/kid)", amount: 9166, share: "64.5%" },
        { name: "Culled Adult Breeding Stock Replacement", amount: 2500, share: "17.6%" },
        { name: "Goat Pelleted Manure for Horticultural Crops", amount: 1500, share: "10.6%" },
        { name: "Goat Milk for Therapeutic Markets", amount: 1034, share: "7.3%" },
      ],
      expenseBreakdown: [
        { name: "Tree Fodder & Tree Loppings (Subabul, Agathi)", amount: 1800, share: "23.2%" },
        { name: "Concentrate Feed for Does in Late Pregnancy", amount: 3600, share: "46.5%" },
        { name: "PPR & Enterotoxaemia Vaccination & Deworming", amount: 850, share: "11.0%" },
        { name: "Labour & Shelter Sanitization", amount: 1500, share: "19.3%" },
      ],
      riskIndicators: [
        { factor: "PPR / Enterotoxaemia Outbreak", level: "High", advice: "Ensure annual booster vaccination prior to monsoon onset." },
        { factor: "Pre-weaning Kid Mortality", level: "Medium", advice: "Maintain clean dry elevated slatted wooden floors and ensure colostrum intake within 2 hours of birth." },
      ],
    },
    poultry: {
      title: "Country Chicken Backyard Unit (250 Birds - Aseel / Kadaknath)",
      totalRevenueMonthly: 36800,
      feedExpenseMonthly: 18500,
      healthcareMonthly: 1200,
      labourAndOverheadsMonthly: 2800,
      totalExpenseMonthly: 22500,
      netProfitMonthly: 14300,
      annualNetProfit: 171600,
      breakEvenMonths: 5.2,
      revenueStreams: [
        { name: "Country Eggs (120 eggs/day @ ₹12/egg)", amount: 21600, share: "58.7%" },
        { name: "Live Country Meat Bird Sales (Aseel Cross)", amount: 12400, share: "33.7%" },
        { name: "Deep Litter Nitrogen-rich Poultry Manure", amount: 2800, share: "7.6%" },
      ],
      expenseBreakdown: [
        { name: "Poultry Feed & Grains (Maize, Soya, Azolla)", amount: 18500, share: "82.2%" },
        { name: "Ranikhet (ND) Vaccines & Deworming", amount: 1200, share: "5.3%" },
        { name: "Brooding Electricity, Water & Night Shelter", amount: 2800, share: "12.5%" },
      ],
      riskIndicators: [
        { factor: "Ranikhet (Newcastle Disease) Epidemic", level: "Critical", advice: "Strict adherence to Lasota (Day 7) and R2B (Week 8) vaccination." },
        { factor: "Predator & Bird Flu Risk", level: "Medium", advice: "Enclosed wire-mesh night shelter and biosecurity footbaths at entrance." },
      ],
    },
  };

  const current = models[activeModel];

  return (
    <div className="space-y-6">
      {/* Model Selection Tabs */}
      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto scrollbar-none">
        {[
          { id: "dairy", label: "🐄 Dairy Unit (2 Cows)" },
          { id: "goat", label: "🐐 Goat Unit (10 Does + 1 Buck)" },
          { id: "poultry", label: "🐓 Country Poultry (250 Birds)" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveModel(tab.id as any)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition whitespace-nowrap ${
              activeModel === tab.id
                ? "bg-emerald-50 dark:bg-emerald-600/20 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/50 shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-900/60"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Formula Display Banner */}
      <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-slate-900 border border-emerald-200/80 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 space-y-1 shadow-xs">
        <p className="font-mono text-emerald-800 dark:text-emerald-400 font-bold">
          Total Revenue = Milk / Kid / Egg / Meat Sales + Organic Manure & Urine
        </p>
        <p className="font-mono text-slate-600 dark:text-slate-400">
          Net Profit = Total Revenue − Feed (Green/Dry/Concentrate) − Veterinary − Labour − Maintenance
        </p>
      </div>

      {/* Overview Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">Total Monthly Revenue</span>
          <p className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
            ₹ {current.totalRevenueMonthly.toLocaleString("en-IN")}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">Monthly Operating Cost</span>
          <p className="text-xl font-black text-rose-600 dark:text-rose-400 mt-1">
            ₹ {current.totalExpenseMonthly.toLocaleString("en-IN")}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-50/80 dark:bg-slate-900/80 border border-emerald-300 dark:border-emerald-500/40 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-emerald-800 dark:text-emerald-300">Net Monthly Profit</span>
          <p className="text-xl font-black text-emerald-800 dark:text-emerald-300 mt-1">
            ₹ {current.netProfitMonthly.toLocaleString("en-IN")}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">Annual Projected Return</span>
          <p className="text-xl font-black text-slate-900 dark:text-white mt-1">
            ₹ {current.annualNetProfit.toLocaleString("en-IN")}
          </p>
          <span className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold">Break-even in {current.breakEvenMonths} mos</span>
        </div>
      </div>

      {/* Revenue Streams vs Expenses */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Revenue Streams */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <h4 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
              <TrendingUp className="w-4 h-4" />
              Revenue Streams Breakdown
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-normal">₹{current.totalRevenueMonthly.toLocaleString("en-IN")} / mo</span>
          </h4>

          <div className="space-y-2 text-xs">
            {current.revenueStreams.map((item, idx) => (
              <div key={idx} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800/80 space-y-1">
                <div className="flex justify-between font-medium text-slate-800 dark:text-slate-200">
                  <span>{item.name}</span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-bold">₹{item.amount.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400">
                  <span>Share of Gross Revenue</span>
                  <span>{item.share}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Expense Breakdown */}
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
          <h4 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400">
              <DollarSign className="w-4 h-4" />
              Monthly Operational Expenses
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-normal">₹{current.totalExpenseMonthly.toLocaleString("en-IN")} / mo</span>
          </h4>

          <div className="space-y-2 text-xs">
            {current.expenseBreakdown.map((item, idx) => (
              <div key={idx} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800/80 space-y-1">
                <div className="flex justify-between font-medium text-slate-800 dark:text-slate-200">
                  <span>{item.name}</span>
                  <span className="text-rose-600 dark:text-rose-400 font-bold">₹{item.amount.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400">
                  <span>Share of Total Costs</span>
                  <span>{item.share}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Risk Factors & Mitigation Indicators */}
      <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <h4 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          <span>Biological & Market Risk Indicators</span>
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {current.riskIndicators.map((risk, i) => (
            <div key={i} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs space-y-1">
              <div className="flex justify-between items-center">
                <span className="font-bold text-slate-900 dark:text-white">{risk.factor}</span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    risk.level === "Critical" || risk.level === "High"
                      ? "bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-500/40"
                      : "bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/40"
                  }`}
                >
                  {risk.level} Risk
                </span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed pt-1">
                💡 <strong>Mitigation:</strong> {risk.advice}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

