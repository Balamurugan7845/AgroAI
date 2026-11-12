"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useAuth } from "@/lib/auth-context";
import { useI18n } from "@/lib/i18n";
import { api } from "@/lib/api-client";
import { Farm, CultivationPlan, FarmActivity, WeatherData } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import {
  Sprout,
  MapPin,
  Droplets,
  CloudSun,
  AlertTriangle,
  CalendarCheck,
  TrendingUp,
  Leaf,
  CheckCircle2,
  BrainCircuit,
  FolderLock,
  BookOpen,
  Boxes,
  Stethoscope,
  SlidersHorizontal,
  ChevronRight,
  Landmark,
  IndianRupee,
  FlaskConical,
  Activity,
  ArrowRight,
  Sparkles,
  PieChart as PieIcon,
  BarChart3,
  ShieldCheck,
  ChevronDown
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend
} from "recharts";
import { motion } from "framer-motion";

export default function DashboardPage() {
  const { user, isLoading: authLoading } = useAuth();
  const { t, language } = useI18n();

  const [farms, setFarms] = useState<Farm[]>([]);
  const [selectedFarm, setSelectedFarm] = useState<Farm | null>(null);
  const [plans, setPlans] = useState<CultivationPlan[]>([]);
  const [activities, setActivities] = useState<FarmActivity[]>([]);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);

  const [mandiPrices, setMandiPrices] = useState<any[]>([]);

  useEffect(() => {
    if (!authLoading && user) {
      loadDashboardData();
    }
  }, [user, authLoading]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [farmsData, marketData] = await Promise.all([
        api.get<Farm[]>("/farms").catch(() => []),
        api.get<any[]>("/market/prices?limit=6").catch(() => [])
      ]);

      if (Array.isArray(marketData) && marketData.length > 0) {
        setMandiPrices(marketData);
      }

      const activeFarms = Array.isArray(farmsData) ? farmsData : [];
      setFarms(activeFarms);

      if (activeFarms.length > 0) {
        const farm = activeFarms[0];
        setSelectedFarm(farm);
        const plansData = await api.get<CultivationPlan[]>(`/farms/${farm.id}/plans`).catch(() => []);
        setPlans(plansData);

        if (plansData.length > 0) {
          const actData = await api.get<FarmActivity[]>(`/plans/${plansData[0].id}/calendar`).catch(() => []);
          setActivities(actData.slice(0, 5));
        } else {
          setActivities([]);
        }

        const weatherData = await api.get<WeatherData>(`/weather/current?farm_id=${farm.id}`).catch(() => null);
        setWeather(weatherData);
      } else {
        setSelectedFarm(null);
        setPlans([]);
        setActivities([]);
        const weatherData = await api.get<WeatherData>(`/weather/current`).catch(() => null);
        setWeather(weatherData);
      }
    } catch (err) {
      console.error("Dashboard data load error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActivity = async (activityId: number, currentStatus: string) => {
    const newStatus = currentStatus === "completed" ? "pending" : "completed";
    try {
      await api.patch(`/activities/${activityId}`, { status: newStatus });
      setActivities((prev) =>
        prev.map((a) => (a.id === activityId ? { ...a, status: newStatus as any } : a))
      );
    } catch {
      // Local fallback
      setActivities((prev) =>
        prev.map((a) => (a.id === activityId ? { ...a, status: newStatus as any } : a))
      );
    }
  };

  // Recharts Data Sets with User Recommended Cyber-Agri Dark Palette
  const cropDistributionData = [
    { name: "Samba Paddy (CR 1009)", value: 55, color: "#00F5A0" }, // Cyber Emerald
    { name: "Cotton (MCU-5)", value: 25, color: "#22D3EE" },        // Neon Aqua / Cyan
    { name: "Black Gram (VBN 8)", value: 15, color: "#FFB703" },    // Sunset Amber
    { name: "Irrigation Canal Buffer", value: 5, color: "#A855F7" },// AI Purple
  ];

  const financialOverviewData = [
    { month: "Jan", expenses: 14500, projectedRevenue: 0 },
    { month: "Feb", expenses: 18200, projectedRevenue: 0 },
    { month: "Mar", expenses: 12000, projectedRevenue: 42000 },
    { month: "Apr", expenses: 9500, projectedRevenue: 68000 },
    { month: "May", expenses: 6200, projectedRevenue: 34000 },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-12 font-sans">
        {/* Personalized Welcome Header with Farm Selector - Cyber-Agri Aurora Style */}
        <div className="relative overflow-hidden rounded-2xl p-4 sm:p-6 bg-gradient-to-r from-[#0D3B24] via-[#124D30] to-[#185F3B] dark:from-[#071911] dark:via-[#0E271F] dark:to-[#132A26] border border-emerald-500/40 dark:border-[#00F5A0]/35 shadow-xl dark:shadow-[0_4px_30px_rgba(0,245,160,0.12)] text-[#F8FAF5]">
          <div className="absolute top-0 right-0 w-[450px] h-[300px] bg-gradient-to-br from-[#00F5A0]/15 via-[#06B6D4]/12 to-[#A855F7]/12 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-5">
            <div>
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-2">
                <span className="px-2.5 sm:px-3 py-0.5 rounded-full text-[11px] sm:text-xs font-semibold bg-[#16A34A]/25 dark:bg-[#00F5A0]/20 border border-[#D9F99D]/40 dark:border-[#00F5A0]/40 text-[#D9F99D] dark:text-[#00F5A0] flex items-center gap-1.5 shadow-xs shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00F5A0] animate-pulse" />
                  Kuruvai Season 2026
                </span>

                {/* Interactive Farm Selector */}
                <div className="relative inline-block max-w-[200px] sm:max-w-none">
                  {farms.length > 0 ? (
                    <select
                      value={selectedFarm?.id || ""}
                      onChange={(e) => {
                        const found = farms.find((f) => f.id === Number(e.target.value));
                        if (found) setSelectedFarm(found);
                      }}
                      className="appearance-none pl-2.5 pr-7 sm:pl-3 sm:pr-8 py-0.5 sm:py-1 rounded-full text-[11px] sm:text-xs font-semibold bg-white/10 hover:bg-white/20 border border-white/20 text-white cursor-pointer transition-all outline-none truncate max-w-full"
                    >
                      {farms.map((farm) => (
                        <option key={farm.id} value={farm.id} className="text-[#0B1F17] bg-white">
                          🌾 {farm.name} ({farm.total_area} {farm.area_unit})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <Link
                      href="/farms"
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/30 text-emerald-200 transition-all"
                    >
                      <span>+ Register Farm</span>
                    </Link>
                  )}
                  {farms.length > 0 && <ChevronDown className="w-3.5 h-3.5 text-white/70 absolute right-2 sm:right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />}
                </div>

                <span className="px-2 py-0.5 rounded-full text-[11px] sm:text-xs font-medium bg-white/10 text-white/90 border border-white/15 shrink-0">
                  {selectedFarm ? [selectedFarm.location_name, selectedFarm.district].filter(Boolean).join(", ") || "Tamil Nadu" : "No Farm Selected"}
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight text-white flex items-center gap-2">
                {t.welcome || "Welcome back"}, {user?.full_name?.split(" ")[0] || user?.fullName?.split(" ")[0] || "Balamurugan"}! 👋
              </h1>
              <p className="text-xs sm:text-sm text-[#F8FAF5]/85 mt-1 max-w-2xl leading-relaxed line-clamp-2 sm:line-clamp-none">
                Precision farm decision cockpit &bull; FAO-56 AWD water scheduling &bull; Scheme subsidies & Vault &bull; Tamil Nadu wholesale Mandis
              </p>
            </div>

            {/* Responsive Quick Action Buttons - 2x2 grid on mobile, flex row on tablet/desktop */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5 shrink-0 w-full lg:w-auto pt-1 sm:pt-0">
              <Link
                href="/decision-center"
                className="w-full sm:w-auto px-3 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-[#FFB703] to-[#F59E0B] text-slate-950 shadow-md shadow-[#FFB703]/25 hover:brightness-105 flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer text-center"
              >
                <BrainCircuit className="w-4 h-4 text-slate-950 shrink-0" />
                <span>Decision Center</span>
              </Link>
              <Link
                href="/disease-detection"
                className="w-full sm:w-auto px-3 py-2 text-xs font-semibold rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 dark:text-[#00F5A0] border border-emerald-400/40 dark:border-[#00F5A0]/40 backdrop-blur-sm shadow-xs flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer text-center"
              >
                <Activity className="w-4 h-4 text-emerald-300 dark:text-[#00F5A0] shrink-0" />
                <span>Leaf Scan</span>
              </Link>
              <Link
                href="/assistant"
                className="w-full sm:w-auto px-3 py-2 text-xs font-semibold rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-200 dark:text-[#C084FC] border border-purple-400/40 dark:border-[#A855F7]/40 backdrop-blur-sm shadow-xs flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer text-center"
              >
                <Sparkles className="w-4 h-4 text-purple-300 dark:text-[#C084FC] shrink-0" />
                <span>AI Copilot</span>
              </Link>
              <Link
                href="/documents"
                className="w-full sm:w-auto px-3 py-2 text-xs font-semibold rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 dark:text-[#22D3EE] border border-cyan-400/40 dark:border-[#06B6D4]/40 backdrop-blur-sm shadow-xs flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer text-center"
              >
                <FolderLock className="w-4 h-4 text-cyan-300 dark:text-[#22D3EE] shrink-0" />
                <span>Vault</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Live Mandi Rates Ticker Strip with Multi-Color Spot Markers */}
        <div className="rounded-xl bg-white dark:bg-[#071710]/95 border border-emerald-200/90 dark:border-[#00F5A0]/30 text-slate-800 dark:text-white p-2 sm:p-2.5 px-2.5 sm:px-3.5 flex items-center justify-between overflow-hidden shadow-xs backdrop-blur-md gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 pr-2 sm:pr-3 border-r border-slate-200 dark:border-white/10">
            <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-[#00F5A0] animate-pulse" />
            <TrendingUp className="w-3.5 h-3.5 text-emerald-600 dark:text-[#00F5A0]" />
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-emerald-800 dark:text-[#00F5A0]">
              <span className="hidden sm:inline">AGMARKNET </span>Rates
            </span>
          </div>

          <div className="flex items-center gap-4 sm:gap-8 overflow-x-auto no-scrollbar text-xs px-1 sm:px-3 flex-1 min-w-0">
            {mandiPrices.length > 0 ? (
              mandiPrices.map((m, idx) => (
                <div key={idx} className="flex items-center gap-1.5 sm:gap-2 whitespace-nowrap shrink-0">
                  <span className="font-semibold text-slate-800 dark:text-white">{m.commodity_name || m.commodity}</span>
                  <span className="text-[10px] text-slate-500 dark:text-white/60">({m.market_name || m.market || m.district})</span>
                  <span className="font-mono text-emerald-600 dark:text-[#22D3EE] font-bold">
                    ₹{(m.modal_price || m.modalPricePerQuintal || 0).toLocaleString()}/q
                  </span>
                </div>
              ))
            ) : (
              <span className="text-slate-500 dark:text-white/60 text-xs truncate">
                Real-time AGMARKNET Mandi daily auctions &bull; Connecting to live state markets
              </span>
            )}
          </div>

          <Link
            href="/market"
            className="text-[10px] sm:text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 dark:text-[#00F5A0] dark:hover:underline shrink-0 pl-2 sm:pl-3 border-l border-slate-200 dark:border-white/15 flex items-center gap-1 cursor-pointer"
          >
            <span><span className="hidden sm:inline">All 8 </span>Mandis</span>
            <ChevronRight className="w-3 h-3" />
          </Link>
        </div>

        {/* Top 4 Key Metric Cards in Cyber-Agri Multi-Color Palette */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Total Farmland (Cyber Emerald Glow) */}
          <div className="agro-card p-5 relative overflow-hidden group dark:bg-gradient-to-b dark:from-[#0E241B] dark:to-[#091712] dark:border-[#00F5A0]/35 dark:shadow-[0_4px_20px_rgba(0,0,0,0.6),0_0_15px_rgba(0,245,160,0.15)] transition-all">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">Total Farmland</span>
              <div className="w-9 h-9 rounded-xl bg-[#16A34A]/15 dark:bg-[#00F5A0]/15 text-[#16A34A] dark:text-[#00F5A0] flex items-center justify-center">
                <MapPin className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] dark:text-white tracking-tight">
              {selectedFarm ? `${selectedFarm.total_area} ${selectedFarm.area_unit}` : "5.5 Acres"}
            </div>
            <div className="mt-3 pt-2.5 border-t border-[var(--border)] dark:border-[#00F5A0]/20 flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
              <span className="truncate max-w-[130px] font-medium text-[var(--text-primary)] dark:text-white/90">
                {selectedFarm ? selectedFarm.name : "Cauvery Delta Farm"}
              </span>
              <span className="font-bold text-[#16A34A] dark:text-[#00F5A0] bg-[#16A34A]/10 dark:bg-[#00F5A0]/15 px-2 py-0.5 rounded-full dark:border dark:border-[#00F5A0]/30">
                3 Active Plots
              </span>
            </div>
          </div>

          {/* Card 2: Active Crops (AI Cyber Purple Glow) */}
          <div className="agro-card p-5 relative overflow-hidden group dark:bg-gradient-to-b dark:from-[#1D172E] dark:to-[#110E1D] dark:border-[#A855F7]/35 dark:shadow-[0_4px_20px_rgba(0,0,0,0.6),0_0_15px_rgba(168,85,247,0.15)] transition-all">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">Active Crops</span>
              <div className="w-9 h-9 rounded-xl bg-[#A855F7]/15 dark:bg-[#A855F7]/20 text-[#A855F7] dark:text-[#C084FC] flex items-center justify-center">
                <Sprout className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] dark:text-white tracking-tight">
              Kuruvai Ponni
            </div>
            <div className="mt-3 pt-2.5 border-t border-[var(--border)] dark:border-[#A855F7]/20 flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
              <span className="font-medium dark:text-white/80">Target: 26 qtl/acre</span>
              <span className="font-bold text-[#A855F7] dark:text-[#C084FC] bg-[#A855F7]/10 dark:bg-[#A855F7]/15 px-2 py-0.5 rounded-full dark:border dark:border-[#A855F7]/30">
                Day 35 / 130
              </span>
            </div>
          </div>

          {/* Card 3: Net Water Demand (Aurora Cyan Glow) */}
          <div className="agro-card p-5 relative overflow-hidden group dark:bg-gradient-to-b dark:from-[#0D242E] dark:to-[#08151D] dark:border-[#06B6D4]/35 dark:shadow-[0_4px_20px_rgba(0,0,0,0.6),0_0_15px_rgba(6,182,212,0.15)] transition-all">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">Net Water Demand</span>
              <div className="w-9 h-9 rounded-xl bg-[#0EA5E9]/15 dark:bg-[#06B6D4]/15 text-[#0EA5E9] dark:text-[#22D3EE] flex items-center justify-center">
                <Droplets className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-[#0EA5E9] dark:text-[#22D3EE] tracking-tight">
              4.8 mm / day
            </div>
            <div className="mt-3 pt-2.5 border-t border-[var(--border)] dark:border-[#06B6D4]/20 flex items-center justify-between text-[11px] text-[#0EA5E9] dark:text-[#22D3EE] font-medium">
              <span>FAO-56 AWD Regime</span>
              <span className="font-bold bg-[#0EA5E9]/10 dark:bg-[#06B6D4]/15 px-2 py-0.5 rounded-full dark:border dark:border-[#06B6D4]/30">
                -32% vs Flood
              </span>
            </div>
          </div>

          {/* Card 4: Farm Health Index (Sunset Amber Glow) */}
          <div className="agro-card p-5 relative overflow-hidden group dark:bg-gradient-to-b dark:from-[#251E10] dark:to-[#171207] dark:border-[#FFB703]/35 dark:shadow-[0_4px_20px_rgba(0,0,0,0.6),0_0_15px_rgba(255,183,3,0.15)] transition-all">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-[var(--text-secondary)]">Farm Health Index</span>
              <div className="w-9 h-9 rounded-xl bg-[#EAB308]/15 dark:bg-[#FFB703]/15 text-[#EAB308] dark:text-[#FFB703] flex items-center justify-center">
                <Leaf className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-[#16A34A] dark:text-[#FFB703] tracking-tight">
              92 / 100
            </div>
            <div className="mt-3 pt-2.5 border-t border-[var(--border)] dark:border-[#FFB703]/20 flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
              <span className="flex items-center gap-1 font-semibold text-[#16A34A] dark:text-[#FFB703]">
                <Sparkles className="w-3 h-3 text-[#EAB308] dark:text-[#FFB703]" />
                <span>ICAR-STCR Tier</span>
              </span>
              <span className="font-bold text-[#16A34A] dark:text-[#FFB703] bg-[#16A34A]/10 dark:bg-[#FFB703]/15 px-2 py-0.5 rounded-full dark:border dark:border-[#FFB703]/30">
                Optimal
              </span>
            </div>
          </div>
        </div>

        {/* AI Agronomy Live Telemetry Ribbon */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-3.5 rounded-2xl bg-white dark:bg-gradient-to-r dark:from-[#081812] dark:via-[#0F261E] dark:to-[#081812] border border-emerald-200/90 dark:border-[#00F5A0]/25 shadow-xs text-xs">
          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-emerald-50/70 dark:bg-white/5 border border-emerald-100 dark:border-white/5">
            <div className="w-2.5 h-8 rounded-full bg-gradient-to-t from-[#16A34A] to-[#00F5A0]" />
            <div>
              <span className="text-[10px] text-slate-500 dark:text-white/60 uppercase font-bold block">Soil NPK Health</span>
              <span className="text-xs font-black text-emerald-700 dark:text-[#00F5A0]">120:60:60 Optimal</span>
            </div>
          </div>
          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-cyan-50/70 dark:bg-white/5 border border-cyan-100 dark:border-white/5">
            <div className="w-2.5 h-8 rounded-full bg-gradient-to-t from-[#06B6D4] to-[#22D3EE]" />
            <div>
              <span className="text-[10px] text-slate-500 dark:text-white/60 uppercase font-bold block">Canopy NDVI Vigor</span>
              <span className="text-xs font-black text-cyan-700 dark:text-[#22D3EE]">0.78 High Density</span>
            </div>
          </div>
          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-purple-50/70 dark:bg-white/5 border border-purple-100 dark:border-white/5">
            <div className="w-2.5 h-8 rounded-full bg-gradient-to-t from-[#8B5CF6] to-[#C084FC]" />
            <div>
              <span className="text-[10px] text-slate-500 dark:text-white/60 uppercase font-bold block">AWD Sluice Inflow</span>
              <span className="text-xs font-black text-purple-700 dark:text-[#C084FC]">140 L/min Active</span>
            </div>
          </div>
          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-amber-50/70 dark:bg-white/5 border border-amber-100 dark:border-white/5">
            <div className="w-2.5 h-8 rounded-full bg-gradient-to-t from-[#F59E0B] to-[#FFB703]" />
            <div>
              <span className="text-[10px] text-slate-500 dark:text-white/60 uppercase font-bold block">Pest Threat Index</span>
              <span className="text-xs font-black text-amber-700 dark:text-[#FFB703]">Low Risk (12%)</span>
            </div>
          </div>
        </div>

        {/* Flagship AI Intelligence Quick-Action Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            href="/crop-recommendation"
            className="p-4 rounded-2xl bg-white dark:bg-[var(--surface)] border border-slate-200 dark:border-[var(--border)] hover:border-emerald-500/60 dark:hover:border-[#00F5A0]/50 hover:-translate-y-0.5 transition-all shadow-xs group cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-[#00F5A0] flex items-center justify-center group-hover:scale-110 transition-transform">
                <BrainCircuit className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-[#00F5A0]">
                ML Ensemble
              </span>
            </div>
            <h4 className="text-sm font-black text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-[#00F5A0] transition-colors">
              Crop Recommendation
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-[#9DB4A6] mt-1 leading-relaxed">
              Match soil NPK, pH, and climate with ranked high-yielding crops.
            </p>
          </Link>

          <Link
            href="/yield-prediction"
            className="p-4 rounded-2xl bg-white dark:bg-[var(--surface)] border border-slate-200 dark:border-[var(--border)] hover:border-[#22D3EE]/60 dark:hover:border-[#22D3EE]/50 hover:-translate-y-0.5 transition-all shadow-xs group cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 rounded-xl bg-[#22D3EE]/15 text-[#0284C7] dark:text-[#22D3EE] flex items-center justify-center group-hover:scale-110 transition-transform">
                <TrendingUp className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#22D3EE]/15 text-[#0284C7] dark:text-[#22D3EE]">
                XGBoost Regressor
              </span>
            </div>
            <h4 className="text-sm font-black text-slate-900 dark:text-white group-hover:text-[#0284C7] dark:group-hover:text-[#22D3EE] transition-colors">
              Harvest Yield Forecaster
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-[#9DB4A6] mt-1 leading-relaxed">
              Predict total harvest quintals with 95% CI bounds & feature weights.
            </p>
          </Link>

          <Link
            href="/profit-optimizer"
            className="p-4 rounded-2xl bg-white dark:bg-[var(--surface)] border border-slate-200 dark:border-[var(--border)] hover:border-amber-500/60 dark:hover:border-[#FFB703]/50 hover:-translate-y-0.5 transition-all shadow-xs group cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 rounded-xl bg-[#FFB703]/15 text-amber-600 dark:text-[#FFB703] flex items-center justify-center group-hover:scale-110 transition-transform">
                <IndianRupee className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFB703]/15 text-amber-700 dark:text-[#FFB703]">
                Signature AI
              </span>
            </div>
            <h4 className="text-sm font-black text-slate-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-[#FFB703] transition-colors">
              Crop Profit Optimizer
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-[#9DB4A6] mt-1 leading-relaxed">
              Model gross revenue, 8-factor production costs, and break-even MSP.
            </p>
          </Link>

          <Link
            href="/market"
            className="p-4 rounded-2xl bg-white dark:bg-[var(--surface)] border border-slate-200 dark:border-[var(--border)] hover:border-emerald-500/60 dark:hover:border-[#00F5A0]/50 hover:-translate-y-0.5 transition-all shadow-xs group cursor-pointer"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 rounded-xl bg-[#00F5A0]/15 text-emerald-700 dark:text-[#00F5A0] flex items-center justify-center group-hover:scale-110 transition-transform">
                <BarChart3 className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#00F5A0]/15 text-emerald-700 dark:text-[#00F5A0]">
                Live Mandis
              </span>
            </div>
            <h4 className="text-sm font-black text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-[#00F5A0] transition-colors">
              Wholesale Mandi Rates
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-[#9DB4A6] mt-1 leading-relaxed">
              AGMARKNET minimum, modal, maximum prices & best market locator.
            </p>
          </Link>
        </div>

        {/* Visual Data Analytics Section: Crop Distribution & Financial Overview Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Crop Distribution Donut Chart (2 cols) */}
          <div className="lg:col-span-2 agro-card p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
                <div className="flex items-center gap-2">
                  <PieIcon className="w-4 h-4 text-[#168653]" />
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">Crop Distribution</h3>
                </div>
                <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                  {selectedFarm?.total_area || 5.5} Acres Total
                </span>
              </div>

              <div className="h-56 mt-4 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={cropDistributionData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={4}
                    >
                      {cropDistributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#071710",
                        border: "1px solid rgba(0, 245, 160, 0.4)",
                        borderRadius: "12px",
                        fontSize: "12px",
                        color: "#F8FAF5",
                        boxShadow: "0 0 16px rgba(0, 245, 160, 0.25)",
                      }}
                      formatter={(val: any) => [`${val}% of land`, "Allocation"]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[var(--border)] text-xs">
              {cropDistributionData.map((crop, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full shrink-0 shadow-xs" style={{ backgroundColor: crop.color, boxShadow: `0 0 8px ${crop.color}` }} />
                  <span className="text-[11px] text-[var(--text-secondary)] truncate">{crop.name}</span>
                  <span className="text-[11px] font-bold text-[var(--text-primary)] ml-auto">{crop.value}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Revenue & Expenses Bar Chart (3 cols) */}
          <div className="lg:col-span-3 agro-card p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-[#FFB703]" />
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">Cultivation Cost vs. Mandi Revenue</h3>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#F43F5E] shadow-[0_0_6px_#F43F5E]" /> Expenses
                  </span>
                  <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#00F5A0] shadow-[0_0_6px_#00F5A0]" /> Projected Revenue
                  </span>
                </div>
              </div>

              <div className="h-56 mt-4 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={financialOverviewData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} stroke="#6B7280" />
                    <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} stroke="#6B7280" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#071710",
                        border: "1px solid rgba(0, 245, 160, 0.4)",
                        borderRadius: "12px",
                        fontSize: "12px",
                        color: "#F8FAF5",
                        boxShadow: "0 0 16px rgba(0, 245, 160, 0.25)",
                      }}
                      formatter={(val: any) => [`₹${val.toLocaleString()}`, ""]}
                    />
                    <Bar dataKey="expenses" fill="#F43F5E" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="projectedRevenue" fill="#00F5A0" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span>Total Seed &amp; Input Outlay: <strong>₹60,400</strong></span>
              <span className="text-[#00F5A0] font-bold">Estimated Net Margin: +₹83,600</span>
            </div>
          </div>
        </div>

        {/* Middle Two-Column Grid: AI Recommendations & Soil Health Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* AI Decision Recommendations (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
                <BrainCircuit className="w-4 h-4 text-[#168653]" />
                <span>AI Agronomic Recommendations</span>
              </h2>
              <Link href="/decision-center" className="text-xs font-semibold text-[#168653] hover:underline flex items-center gap-1">
                <span>Decision Cockpit</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              <div className="agro-card p-4.5 border-l-4 border-l-[#3B82F6] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#3B82F6]/15 text-[#3B82F6]">
                      WATER MANAGEMENT
                    </span>
                    <span className="text-[10px] text-[var(--text-secondary)]">Plot 1 &bull; Penman-Monteith</span>
                  </div>
                  <h4 className="text-xs font-bold text-[var(--text-primary)]">
                    Schedule 45-minute Drip Flush cycle before 10:00 AM
                  </h4>
                  <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                    Evapotranspiration deficit (4.8 mm/day) combined with topsoil moisture at 28%.
                  </p>
                </div>
                <Link
                  href="/water-management"
                  className="px-3 py-1.5 rounded-xl bg-[var(--surface-muted)] hover:bg-[#3B82F6]/15 text-[#3B82F6] text-xs font-semibold shrink-0 transition-colors"
                >
                  Apply &rarr;
                </Link>
              </div>

              <div className="agro-card p-4.5 border-l-4 border-l-[#D6A84B] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#D6A84B]/15 text-[#D6A84B]">
                      DISEASE PREVENTION
                    </span>
                    <span className="text-[10px] text-[var(--text-secondary)]">Plot 2 &bull; Crop Pathology Model</span>
                  </div>
                  <h4 className="text-xs font-bold text-[var(--text-primary)]">
                    Scout tillers for Brown Planthopper (BPH) at plant bases
                  </h4>
                  <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                    Persistent relative humidity &gt; 75% favorable for early nymph emergence.
                  </p>
                </div>
                <Link
                  href="/disease-detection"
                  className="px-3 py-1.5 rounded-xl bg-[var(--surface-muted)] hover:bg-[#D6A84B]/15 text-[#D6A84B] text-xs font-semibold shrink-0 transition-colors"
                >
                  Diagnose &rarr;
                </Link>
              </div>

              <div className="agro-card p-4.5 border-l-4 border-l-[#168653] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#168653]/15 text-[#168653]">
                      STCR NUTRIENT
                    </span>
                    <span className="text-[10px] text-[var(--text-secondary)]">Plot 1 &bull; ICAR-STCR</span>
                  </div>
                  <h4 className="text-xs font-bold text-[var(--text-primary)]">
                    Incorporate 2nd split dose of Potassium (MOP @ 15 kg/acre)
                  </h4>
                  <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                    Booting stage initiation requires potassium for grain density and drought resilience.
                  </p>
                </div>
                <Link
                  href="/fertilizer-guidance"
                  className="px-3 py-1.5 rounded-xl bg-[var(--surface-muted)] hover:bg-[#168653]/15 text-[#168653] text-xs font-semibold shrink-0 transition-colors"
                >
                  View Split &rarr;
                </Link>
              </div>
            </div>
          </div>

          {/* Soil Health Summary Card (1 col) */}
          <div className="agro-card p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
                <div className="flex items-center gap-2">
                  <FlaskConical className="w-4 h-4 text-[#8A6545]" />
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">Soil Health Summary</h3>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#168653]/15 text-[#168653]">
                  Lab Card 2026
                </span>
              </div>

              <div className="space-y-3 mt-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-secondary)]">Soil Reaction (pH)</span>
                  <span className="font-bold text-[#168653]">6.8 (Neutral Optimal)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-secondary)]">Available Nitrogen (N)</span>
                  <span className="font-bold text-[#DC2626]">185 kg/ha (Low Deficit)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-secondary)]">Available Phosphate (P)</span>
                  <span className="font-bold text-[#168653]">14.2 kg/ha (Medium)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-secondary)]">Available Potassium (K)</span>
                  <span className="font-bold text-[#168653]">165 kg/ha (Adequate)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-secondary)]">Organic Carbon (OC)</span>
                  <span className="font-bold text-[#D6A84B]">0.48% (Marginal)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-secondary)]">Soil Type</span>
                  <span className="font-bold text-[var(--text-primary)]">Clay Loam (Alluvial)</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[var(--border)]">
              <Link
                href="/soil-analysis"
                className="w-full py-2 rounded-xl bg-[var(--surface-muted)] hover:bg-[#168653]/15 text-[#168653] font-bold text-xs flex items-center justify-center gap-1 transition-colors"
              >
                <span>Full Soil Analysis</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Current Weather Card & Upcoming Farm Activities */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Current Weather Card (1 col) */}
          <div className="agro-card p-6 bg-gradient-to-br from-[#123B2A] to-[#16251B] text-white flex flex-col justify-between relative overflow-hidden">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="text-xs text-[#D8E8C6] font-medium block">
                    {weather?.location || "Kumbakonam, Thanjavur"}
                  </span>
                  <div className="text-3xl sm:text-4xl font-black mt-1 tracking-tight text-white">
                    {weather ? `${Math.round(weather.current.temperature_c)}°C` : "32°C"}
                  </div>
                </div>
                <div className="w-13 h-13 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-[#86B94A] shadow-inner">
                  <CloudSun className="w-7 h-7" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs pt-3.5 border-t border-white/15">
                <div>
                  <span className="text-white/60 block text-[10px]">Humidity</span>
                  <span className="font-semibold text-white">{weather?.current.humidity_pct || 68}%</span>
                </div>
                <div>
                  <span className="text-white/60 block text-[10px]">Wind Speed</span>
                  <span className="font-semibold text-white">{weather?.current.wind_speed_kmh || 14} km/h</span>
                </div>
                <div>
                  <span className="text-white/60 block text-[10px]">Rainfall (7d)</span>
                  <span className="font-semibold text-white">{weather?.summary_7d.total_rainfall_forecast_mm || 12.0} mm</span>
                </div>
                <div>
                  <span className="text-white/60 block text-[10px]">Daily ET0</span>
                  <span className="font-semibold text-white">{weather?.summary_7d.average_daily_et0_mm || 4.5} mm/day</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-white/15 flex items-center justify-between text-xs">
              <span className="text-white/70">Weather Alerts: Clear</span>
              <Link href="/weather" className="text-[#86B94A] hover:underline font-semibold">
                7-Day Forecast &rarr;
              </Link>
            </div>
          </div>

          {/* Upcoming Activities (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
                <CalendarCheck className="w-4 h-4 text-[#168653]" />
                <span>Upcoming Farming Activities</span>
              </h2>
              <Link href="/crop-calendar" className="text-xs font-semibold text-[#168653] hover:underline">
                Full Calendar &rarr;
              </Link>
            </div>

            <div className="agro-card divide-y divide-[var(--border)] overflow-hidden">
              {activities.length === 0 ? (
                <div className="p-8 text-center">
                  <CalendarCheck className="w-8 h-8 text-slate-400 mx-auto mb-2 opacity-50" />
                  <p className="text-xs font-semibold text-[var(--text-secondary)]">
                    No farm activities scheduled currently.
                  </p>
                  <p className="text-[11px] text-[var(--text-secondary)] opacity-70 mt-0.5">
                    Register a farm or build a seasonal cultivation plan to schedule tasks automatically.
                  </p>
                  <Link
                    href="/crop-calendar"
                    className="mt-3 inline-block text-xs font-bold text-emerald-500 dark:text-[#00F5A0] hover:underline"
                  >
                    Open Crop Calendar &rarr;
                  </Link>
                </div>
              ) : (
                activities.map((act) => {
                  const isDone = act.status === "completed";
                  return (
                    <div
                      key={act.id}
                      className="p-4 flex items-start justify-between gap-4 hover:bg-[var(--surface-muted)]/50 transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        <button
                          onClick={() => handleToggleActivity(act.id, act.status)}
                          aria-label={isDone ? "Mark as pending" : "Mark as completed"}
                          className={`w-5 h-5 rounded-md mt-0.5 flex items-center justify-center transition-colors cursor-pointer ${
                            isDone
                              ? "bg-[#168653] text-white"
                              : "border border-[var(--border)] hover:border-[#168653]"
                          }`}
                        >
                          {isDone && <CheckCircle2 className="w-3.5 h-3.5" />}
                        </button>
                        <div>
                          <h4 className={`text-xs font-bold ${isDone ? "text-[var(--text-secondary)] line-through" : "text-[var(--text-primary)]"}`}>
                            {language === "ta" && act.tamil_title ? act.tamil_title : act.title}
                          </h4>
                          <p className="text-[11px] text-[var(--text-secondary)] mt-0.5 leading-relaxed">
                            {language === "ta" && act.tamil_description ? act.tamil_description : act.description}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-[11px] font-semibold text-[var(--text-secondary)] block">
                          {formatDate(act.scheduled_date)}
                        </span>
                        <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isDone
                            ? "bg-[#168653]/15 text-[#168653]"
                            : "bg-[#D6A84B]/15 text-[#D6A84B]"
                        }`}>
                          {isDone ? "Completed" : "Pending"}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
