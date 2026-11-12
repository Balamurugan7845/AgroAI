"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { apiRequest } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import {
  Sprout,
  ShieldCheck,
  CloudSun,
  Droplets,
  FlaskConical,
  LineChart,
  BotMessageSquare,
  ArrowRight,
  Leaf,
  CheckCircle2,
  Landmark,
  Sparkles,
  Activity,
  Boxes,
  TrendingUp,
  FolderLock,
  ChevronRight,
  ShieldAlert,
  ScanEye,
  MapPin,
  Cpu,
  SlidersHorizontal,
  Compass,
  Check,
  Zap,
  Gauge,
  Sun,
  Satellite
} from "lucide-react";
import { motion } from "framer-motion";
import { useI18n } from "@/lib/i18n";

export default function LandingPage() {
  const { t } = useI18n();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"farm" | "disease" | "water" | "soil" | "mandi">("farm");
  const [cmsConfig, setCmsConfig] = useState<any>(null);

  useEffect(() => {
    const roleParam = user?.role || "guest";
    apiRequest<any>(`/cms/public-config?role=${roleParam}`)
      .then((data) => setCmsConfig(data))
      .catch((err) => console.warn("Failed to load CMS public config", err));
  }, [user]);

  const isSectionVisible = (sectionId: string) => {
    if (!cmsConfig?.pageContent?.sections) return true;
    const match = cmsConfig.pageContent.sections.find((s: any) => s.id === sectionId);
    return match ? match.enabled : true;
  };

  return (
    <div className="min-h-screen bg-[var(--background)] flex flex-col font-sans text-[var(--text-primary)]">
      <Header />

      {/* Hero Section — Premium Nature + Cyber-Agri Aurora Tech with Real Farm Backdrop */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#071911] via-[#0E271F] to-[#0B1F17] text-white pt-16 pb-20 lg:pt-24 lg:pb-32 px-4 sm:px-6 lg:px-8 border-b border-[#00F5A0]/25">
        {/* Real Farm Landscape Hero Background Image with Natural Sunrise & Paddy Fields */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <Image
            src="/hero-farm.jpg"
            alt="Lush Paddy Farmland at Sunrise"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center scale-105 brightness-85 contrast-105"
          />
          {/* Multi-layered Vignette & Dark Cyber-Agri Scrim for Crystal Clear Typography */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#071911]/85 via-[#0B1F17]/75 to-[#071911]/95" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-[#00F5A0]/20 via-[#06B6D4]/10 to-transparent pointer-events-none" />
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-r from-[#00F5A0]/15 via-[#06B6D4]/12 to-[#A855F7]/12 blur-[140px] rounded-full pointer-events-none" />
          <div className="absolute inset-0 agro-texture-grid opacity-15 pointer-events-none" />
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center max-w-4xl mx-auto mb-12 sm:mb-16">
            {/* Global Announcement Banner from CMS */}
            {cmsConfig?.pageContent?.announcementBanner?.enabled && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4"
              >
                <Link
                  href={cmsConfig.pageContent.announcementBanner.link || "/market"}
                  className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFB703]/15 border border-[#FFB703]/35 text-[#FFB703] text-xs font-bold hover:bg-[#FFB703]/25 transition-all shadow-md"
                >
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-[#FFB703] text-slate-950">
                    {cmsConfig.pageContent.announcementBanner.badge || "ALERT"}
                  </span>
                  <span>{cmsConfig.pageContent.announcementBanner.text}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </motion.div>
            )}

            {/* Ecosystem Badge */}
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-[#00F5A0]/15 border border-[#00F5A0]/35 text-[#00F5A0] text-[11px] sm:text-xs font-semibold mb-6 shadow-sm backdrop-blur-md max-w-full truncate"
            >
              <span className="w-2 h-2 rounded-full bg-[#00F5A0] animate-pulse shrink-0" />
              <Sprout className="w-4 h-4 text-[#00F5A0] shrink-0" />
              <span className="truncate">AgroAI Ecosystem &bull; Cyber-Agri Intelligence &bull; Tamil Nadu &amp; India</span>
            </motion.div>

            {/* Main Headline with Vibrant 3-Color Gradient */}
            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-white leading-[1.12] mb-6"
            >
              {cmsConfig?.pageContent?.heroTitle ? (
                <span>{cmsConfig.pageContent.heroTitle}</span>
              ) : (
                <>
                  Predict. Recommend. <br className="hidden sm:inline" />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00F5A0] via-[#22D3EE] to-[#FFB703]">
                    Guide. Grow.
                  </span>
                </>
              )}
            </motion.h1>

            {/* Subheading */}
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="max-w-3xl mx-auto text-base sm:text-lg lg:text-xl text-[#F8FAF5]/85 mb-10 leading-relaxed font-normal"
            >
              {cmsConfig?.pageContent?.heroSubtitle ||
                "The intelligent operating system for Indian farmers. Combining validated agronomic science, computer vision disease diagnosis, FAO-56 AWD water budgeting, AGMARKNET live mandi prices, and verified government subsidies."}
            </motion.p>

            {/* Action Buttons with Radiant Neon Colors */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4"
            >
              <Link
                href={cmsConfig?.pageContent?.heroCtaLink || "/dashboard"}
                className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-[#16A34A] to-[#00F5A0] text-[#071911] font-black text-sm shadow-xl shadow-[#00F5A0]/25 transition-all flex items-center justify-center gap-2 group active:scale-95 cursor-pointer ring-1 ring-[#00F5A0]/50 hover:brightness-110"
              >
                <Sprout className="w-4 h-4 text-[#071911]" />
                <span>{cmsConfig?.pageContent?.heroCtaText || "Launch Farmer Dashboard"}</span>
                <ArrowRight className="w-4 h-4 text-[#071911] group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/decision-center"
                className="w-full sm:w-auto px-7 py-4 rounded-xl bg-gradient-to-r from-[#FFB703] to-[#F59E0B] text-[#0B1F17] font-black text-sm shadow-xl shadow-[#FFB703]/25 transition-all flex items-center justify-center gap-2 active:scale-95 cursor-pointer hover:brightness-110"
              >
                <Activity className="w-4 h-4 text-[#0B1F17]" />
                <span>AI Farm Decision Center</span>
              </Link>
              <Link
                href="/disease-detection"
                className="w-full sm:w-auto px-6 py-4 rounded-xl bg-gradient-to-r from-[#06B6D4]/15 to-[#0EA5E9]/25 hover:bg-[#06B6D4]/30 text-[#22D3EE] font-bold text-sm border border-[#06B6D4]/40 backdrop-blur-md transition-all flex items-center justify-center gap-2 active:scale-95 cursor-pointer shadow-md shadow-[#06B6D4]/15"
              >
                <ScanEye className="w-4 h-4 text-[#22D3EE]" />
                <span>Try Leaf Scan</span>
              </Link>
            </motion.div>
          </div>

          {/* Interactive AgriTech Interactive Mockup Showcase */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="rounded-3xl p-3 sm:p-5 bg-gradient-to-b from-[#11281E]/90 to-[#0B1F17]/95 border border-[#16A34A]/40 shadow-2xl backdrop-blur-2xl max-w-5xl mx-auto"
          >
            {/* Top Device Window Bar */}
            <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-[#16A34A]/20 px-2 sm:px-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-[#EF4444]" />
                <span className="w-3 h-3 rounded-full bg-[#EAB308]" />
                <span className="w-3 h-3 rounded-full bg-[#16A34A]" />
                <span className="ml-2 font-mono text-[11px] text-[#D9F99D]/80 hidden sm:inline">
                  agroai://cauvery-delta-farm/live-telemetry
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#16A34A]/25 text-[#D9F99D] border border-[#16A34A]/40 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D9F99D] animate-ping" />
                  LIVE AGRONOMY TELEMETRY
                </span>
              </div>
            </div>

            {/* Interactive Feature Tabs */}
            <div className="flex flex-wrap items-center gap-2 pt-3 pb-4">
              <button
                onClick={() => setActiveTab("farm")}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === "farm"
                    ? "bg-[#16A34A] text-white shadow-md shadow-[#16A34A]/30"
                    : "bg-white/5 text-white/70 hover:bg-white/10"
                }`}
              >
                <Compass className="w-3.5 h-3.5 text-[#D9F99D]" />
                <span>Real Farm & Land Map</span>
              </button>
              <button
                onClick={() => setActiveTab("disease")}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === "disease"
                    ? "bg-[#16A34A] text-white shadow-md shadow-[#16A34A]/30"
                    : "bg-white/5 text-white/70 hover:bg-white/10"
                }`}
              >
                <ScanEye className="w-3.5 h-3.5 text-[#D9F99D]" />
                <span>Leaf Vision Scan</span>
              </button>
              <button
                onClick={() => setActiveTab("water")}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === "water"
                    ? "bg-[#0EA5E9] text-white shadow-md shadow-[#0EA5E9]/30"
                    : "bg-white/5 text-white/70 hover:bg-white/10"
                }`}
              >
                <Droplets className="w-3.5 h-3.5 text-white" />
                <span>FAO-56 Water Budget</span>
              </button>
              <button
                onClick={() => setActiveTab("soil")}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === "soil"
                    ? "bg-[#84CC16] text-[#0B1F17] shadow-md shadow-[#84CC16]/30"
                    : "bg-white/5 text-white/70 hover:bg-white/10"
                }`}
              >
                <FlaskConical className="w-3.5 h-3.5" />
                <span>ICAR-STCR Soil Lab</span>
              </button>
              <button
                onClick={() => setActiveTab("mandi")}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === "mandi"
                    ? "bg-[#EAB308] text-[#0B1F17] shadow-md shadow-[#EAB308]/30"
                    : "bg-white/5 text-white/70 hover:bg-white/10"
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Mandi Price Ticker</span>
              </button>
            </div>

            {/* Interactive Showcase Panel */}
            <div className="rounded-2xl bg-[#0B1F17] border border-[#16A34A]/30 p-4 sm:p-6">
              {activeTab === "farm" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-[#16A34A]/20 text-[#D9F99D] border border-[#16A34A]/30">
                      <MapPin className="w-3.5 h-3.5 text-[#00F5A0]" />
                      <span>Thanjavur Delta &bull; Registered Farm Plot #2</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black text-white">
                      Live GPS Farm Visualization &amp; Soil Telemetry
                    </h3>
                    <p className="text-xs sm:text-sm text-[#F8FAF5]/80 leading-relaxed">
                      Connect your Patta, Chitta, and FMB cadastral survey sketch directly to verified satellite GIS coordinates. Track real-time Kuruvai paddy irrigation channels, AWD sluice inflows, and automated tractor telemetry.
                    </p>
                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                        <span className="text-[10px] text-white/60 uppercase font-bold block">Canopy NDVI Vigor</span>
                        <span className="text-lg font-black text-[#00F5A0]">0.78 High Density</span>
                      </div>
                      <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                        <span className="text-[10px] text-white/60 uppercase font-bold block">AWD Sluice Inflow</span>
                        <span className="text-lg font-black text-[#22D3EE]">140 L/min Active</span>
                      </div>
                    </div>
                    <Link
                      href="/land-records"
                      className="inline-flex items-center gap-2 text-xs font-bold text-[#D9F99D] hover:underline"
                    >
                      <span>Explore Smart Land Documents &amp; GIS Map &rarr;</span>
                    </Link>
                  </div>

                  {/* Visual Farm Showcase Box with Real Image */}
                  <div className="relative rounded-2xl overflow-hidden border border-[#16A34A]/40 shadow-xl h-64 sm:h-72 group">
                    <Image
                      src="/hero-farm.jpg"
                      alt="Real Farm Paddy Landscape at Sunrise"
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover object-center group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-black/65 backdrop-blur-md border border-white/15 text-[11px] font-mono text-emerald-300 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                      <span>GPS: 10.7870° N, 79.1378° E</span>
                    </div>
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white">
                      <div>
                        <p className="font-bold">Cauvery Delta Farm #2</p>
                        <p className="text-[10px] text-emerald-200">Kuruvai Paddy &bull; Day 35 of 130</p>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/90 text-slate-950 font-black text-[10px]">
                        AWD ACTIVE
                      </span>
                    </div>
                  </div>
                </div>
              )}
              {activeTab === "disease" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-[#EF4444]/20 text-[#F87171] border border-[#EF4444]/30">
                      <ShieldAlert className="w-3.5 h-3.5" />
                      <span>Lesion Detected: Rice Blast (Magnaporthe oryzae)</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black text-white">
                      Instant Computer Vision Leaf Diagnosis
                    </h3>
                    <p className="text-xs sm:text-sm text-[#F8FAF5]/80 leading-relaxed">
                      Farmers simply snap a photo. Our OpenCV HSV chlorophyll mask isolates healthy vs. infected tissue, calculates lesion area percentage, and generates TNAU/ICAR-verified chemical and organic treatment protocols.
                    </p>
                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                        <span className="text-[10px] text-white/60 uppercase font-bold block">Confidence</span>
                        <span className="text-lg font-black text-[#D9F99D]">98.4% Match</span>
                      </div>
                      <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                        <span className="text-[10px] text-white/60 uppercase font-bold block">Infected Area</span>
                        <span className="text-lg font-black text-[#F87171]">12.8% of Blade</span>
                      </div>
                    </div>
                    <Link
                      href="/disease-detection"
                      className="inline-flex items-center gap-2 text-xs font-bold text-[#D9F99D] hover:underline"
                    >
                      <span>Scan Your Crop Leaves Now &rarr;</span>
                    </Link>
                  </div>

                  {/* Visual Diagnostic Box */}
                  <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#11281E] to-[#173629] p-5 border border-[#16A34A]/40 flex flex-col justify-between h-64 sm:h-72">
                    <div className="flex items-center justify-between text-xs text-white/70">
                      <span>Camera Sensor [RGB 1080p]</span>
                      <span className="text-[#D9F99D] font-mono">TNAU Rice Rule 4</span>
                    </div>
                    <div className="my-auto text-center space-y-2">
                      <div className="w-16 h-16 mx-auto rounded-2xl bg-[#16A34A]/25 border-2 border-dashed border-[#D9F99D] flex items-center justify-center animate-pulse">
                        <ScanEye className="w-8 h-8 text-[#D9F99D]" />
                      </div>
                      <p className="text-xs font-semibold text-white">Spindle-shaped elliptical lesions identified</p>
                      <span className="inline-block text-[11px] px-2.5 py-0.5 rounded-full bg-[#16A34A]/30 text-[#D9F99D] border border-[#16A34A]/50">
                        Organic: Pseudomonas fluorescens @ 10g/L
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-white/60 pt-2 border-t border-white/10">
                      <span>Processed in 218ms</span>
                      <span className="text-[#16A34A] font-bold">Verified Prescriptions</span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "water" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-[#0EA5E9]/20 text-[#38BDF8] border border-[#0EA5E9]/30">
                      <Droplets className="w-3.5 h-3.5" />
                      <span>FAO-56 Dual Kc Evapotranspiration</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black text-white">
                      Alternate Wetting &amp; Drying (AWD) Water Budgeting
                    </h3>
                    <p className="text-xs sm:text-sm text-[#F8FAF5]/80 leading-relaxed">
                      Eliminate groundwater wastage. AgroAI calculates daily reference evapotranspiration (ET₀) and crop coefficient factors, instructing farmers exactly when to irrigate and saving up to 35% of canal and borewell water.
                    </p>
                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                        <span className="text-[10px] text-white/60 uppercase font-bold block">Net Requirement</span>
                        <span className="text-lg font-black text-[#38BDF8]">4.8 mm / day</span>
                      </div>
                      <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                        <span className="text-[10px] text-white/60 uppercase font-bold block">Water Conserved</span>
                        <span className="text-lg font-black text-[#D9F99D]">-32% vs Flood</span>
                      </div>
                    </div>
                    <Link
                      href="/water-management"
                      className="inline-flex items-center gap-2 text-xs font-bold text-[#38BDF8] hover:underline"
                    >
                      <span>Calculate Crop Water Demand &rarr;</span>
                    </Link>
                  </div>

                  <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#0B1F17] to-[#11281E] p-5 border border-[#0EA5E9]/40 flex flex-col justify-between h-64 sm:h-72">
                    <div className="flex items-center justify-between text-xs text-white/70">
                      <span>Field Capacity Probe</span>
                      <span className="text-[#38BDF8] font-bold">Plot #1 (5.5 ac)</span>
                    </div>
                    <div className="my-auto space-y-3">
                      <div className="flex items-center justify-between text-xs font-semibold text-white">
                        <span>Current Soil Water Depletion</span>
                        <span className="text-[#38BDF8]">42% (Safe Zone)</span>
                      </div>
                      <div className="w-full bg-white/10 h-3 rounded-full overflow-hidden">
                        <div className="bg-gradient-to-r from-[#0EA5E9] to-[#38BDF8] h-full rounded-full" style={{ width: "42%" }} />
                      </div>
                      <p className="text-[11px] text-white/70 text-center">
                        Perforated field tube depth: 15cm below soil surface. No irrigation needed today.
                      </p>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-white/60 pt-2 border-t border-white/10">
                      <span>Next Flush: In 36 hours</span>
                      <span className="text-[#D9F99D] font-bold">Electricity Saved</span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "soil" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-[#84CC16]/20 text-[#D9F99D] border border-[#84CC16]/30">
                      <FlaskConical className="w-3.5 h-3.5" />
                      <span>ICAR-STCR Targeted Yield Model</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black text-white">
                      Soil-Test-Based Fertilizer Calibration
                    </h3>
                    <p className="text-xs sm:text-sm text-[#F8FAF5]/80 leading-relaxed">
                      Zero guessing and zero pesticide over-dosing. Based on Tamil Nadu agricultural soil profiles, we compute exact split doses of Urea, DAP, and MOP tailored to target yield (e.g. 26 quintals/acre).
                    </p>
                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                        <span className="text-[10px] text-white/60 uppercase font-bold block">Soil Health Score</span>
                        <span className="text-lg font-black text-[#D9F99D]">92 / 100</span>
                      </div>
                      <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                        <span className="text-[10px] text-white/60 uppercase font-bold block">NPK Ratio</span>
                        <span className="text-lg font-black text-white">120:60:60 kg</span>
                      </div>
                    </div>
                    <Link
                      href="/soil-analysis"
                      className="inline-flex items-center gap-2 text-xs font-bold text-[#D9F99D] hover:underline"
                    >
                      <span>Analyze Your Soil Report &rarr;</span>
                    </Link>
                  </div>

                  <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#11281E] to-[#1E4434] p-5 border border-[#84CC16]/40 flex flex-col justify-between h-64 sm:h-72">
                    <div className="flex items-center justify-between text-xs text-white/70">
                      <span>Soil Lab Card #TN-2026</span>
                      <span className="text-[#D9F99D] font-bold">Clay Loam</span>
                    </div>
                    <div className="space-y-2.5 my-auto text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-white/80">Nitrogen (N) Available:</span>
                        <span className="text-[#D9F99D] font-bold">210 kg/ha (Medium)</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-white/80">Phosphorus (P₂O₅):</span>
                        <span className="text-[#EAB308] font-bold">18 kg/ha (Low - Add DAP)</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-white/80">Potassium (K₂O):</span>
                        <span className="text-[#D9F99D] font-bold">240 kg/ha (High)</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-white/80">Organic Carbon (OC):</span>
                        <span className="text-[#D9F99D] font-bold">0.68% (Optimal)</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-white/60 pt-2 border-t border-white/10">
                      <span>Target: Kuruvai Paddy</span>
                      <span className="text-[#EAB308] font-bold">Input Cost: -₹2,800/ac</span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "mandi" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                  <div className="space-y-4">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-[#EAB308]/20 text-[#FDE047] border border-[#EAB308]/30">
                      <TrendingUp className="w-3.5 h-3.5" />
                      <span>AGMARKNET Wholesale Exchange</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-black text-white">
                      Real-Time Mandi Prices Across Tamil Nadu
                    </h3>
                    <p className="text-xs sm:text-sm text-[#F8FAF5]/80 leading-relaxed">
                      Sell at maximum profit. Compare live modal rates across Koyambedu, Kumbakonam, Thanjavur, Madurai, and Erode markets with automated price alerts and transport distance intelligence.
                    </p>
                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                        <span className="text-[10px] text-white/60 uppercase font-bold block">Ponni Paddy (Kumbakonam)</span>
                        <span className="text-lg font-black text-[#D9F99D]">₹2,450 / qtl</span>
                      </div>
                      <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                        <span className="text-[10px] text-white/60 uppercase font-bold block">Turmeric (Erode)</span>
                        <span className="text-lg font-black text-[#EAB308]">₹13,800 / qtl</span>
                      </div>
                    </div>
                    <Link
                      href="/market"
                      className="inline-flex items-center gap-2 text-xs font-bold text-[#EAB308] hover:underline"
                    >
                      <span>Explore Wholesale Mandi Rates &rarr;</span>
                    </Link>
                  </div>

                  <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#11281E] to-[#1E4434] p-5 border border-[#EAB308]/40 flex flex-col justify-between h-64 sm:h-72">
                    <div className="flex items-center justify-between text-xs text-white/70">
                      <span>Agmarknet Live Feed</span>
                      <span className="text-[#EAB308] font-bold">8 Regulated Markets</span>
                    </div>
                    <div className="space-y-2 my-auto text-xs">
                      <div className="flex items-center justify-between p-2 rounded-lg bg-white/5">
                        <span className="font-semibold text-white">Ponni Paddy</span>
                        <span className="text-white/60">Kumbakonam</span>
                        <span className="text-[#D9F99D] font-mono font-bold">₹2,450 (+₹60)</span>
                      </div>
                      <div className="flex items-center justify-between p-2 rounded-lg bg-white/5">
                        <span className="font-semibold text-white">Tomato Hybrid</span>
                        <span className="text-white/60">Koyambedu</span>
                        <span className="text-[#D9F99D] font-mono font-bold">₹1,850 (+₹40)</span>
                      </div>
                      <div className="flex items-center justify-between p-2 rounded-lg bg-white/5">
                        <span className="font-semibold text-white">Turmeric Salem</span>
                        <span className="text-white/60">Erode</span>
                        <span className="text-[#EAB308] font-mono font-bold">₹13,800 (+₹150)</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-white/60 pt-2 border-t border-white/10">
                      <span>Updated 15 mins ago</span>
                      <span className="text-[#D9F99D] font-bold">Official Govt Feeds</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>

          {/* Trust Metrics Pill Strip */}
          <div className="mt-14 pt-8 border-t border-white/10 grid grid-cols-2 md:grid-cols-4 gap-4 text-left">
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <span className="text-[10px] uppercase font-bold text-[#D9F99D] block">Crop Vision AI</span>
              <span className="text-base font-extrabold text-white mt-0.5 block">OpenCV 5.0 CNN</span>
              <span className="text-[11px] text-white/70">Lesion contour area %</span>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <span className="text-[10px] uppercase font-bold text-[#0EA5E9] block">Physical Model</span>
              <span className="text-base font-extrabold text-white mt-0.5 block">FAO-56 Dual Kc</span>
              <span className="text-[11px] text-white/70">AWD water conservation</span>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <span className="text-[10px] uppercase font-bold text-[#84CC16] block">Nutrient Cal</span>
              <span className="text-base font-extrabold text-white mt-0.5 block">ICAR-STCR Equations</span>
              <span className="text-[11px] text-white/70">Soil-test Urea, DAP &amp; MOP</span>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <span className="text-[10px] uppercase font-bold text-[#EAB308] block">Market Intelligence</span>
              <span className="text-base font-extrabold text-white mt-0.5 block">AGMARKNET Live</span>
              <span className="text-[11px] text-white/70">Verified mandi prices</span>
            </div>
          </div>
        </div>
      </section>

      {/* 6 Core Functional Modules Section (Glassmorphism & Nature Cards) */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#16A34A]/10 border border-[#16A34A]/25 text-[#16A34A] dark:text-[#D9F99D] mb-3">
            <Sparkles className="w-3.5 h-3.5 text-[#16A34A] dark:text-[#D9F99D]" />
            <span>Complete Farm Operating System</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[var(--text-primary)] tracking-tight">
            Designed for Smallholders &amp; Commercial Growers
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-2 leading-relaxed">
            Data-driven agronomy tailored to Cauvery Delta and Indian smallholders, powered by calibrated machine learning and verified state datasets.
          </p>
        </div>

        {/* Feature Cards Grid with Cyber Multi-Color Glows */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1: Decision Center (Cyber Emerald) */}
          <div className="agro-card p-6 rounded-2xl agro-card-interactive group flex flex-col justify-between dark:hover:border-[#00F5A0]/60 dark:hover:shadow-[0_0_24px_rgba(0,245,160,0.25)] transition-all">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#00F5A0]/15 text-[#00F5A0] flex items-center justify-center mb-4 shadow-[0_0_12px_rgba(0,245,160,0.2)]">
                <Activity className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">AI Farm Decision Center</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed mb-4">
                Unified cockpit with today&apos;s agronomic priorities: AWD irrigation triggers, weather hazards, fertilizer split schedules, and pest scouting alerts.
              </p>
            </div>
            <Link href="/decision-center" className="text-xs font-bold text-[#16A34A] dark:text-[#00F5A0] hover:underline inline-flex items-center gap-1">
              <span>Enter Decision Center</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Card 2: Crop Disease Detection (Sunset Amber) */}
          <div className="agro-card p-6 rounded-2xl agro-card-interactive group flex flex-col justify-between dark:hover:border-[#FFB703]/60 dark:hover:shadow-[0_0_24px_rgba(255,183,3,0.25)] transition-all">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#FFB703]/15 text-[#FFB703] flex items-center justify-center mb-4 shadow-[0_0_12px_rgba(255,183,3,0.2)]">
                <ScanEye className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">Leaf Disease Recognition</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed mb-4">
                Upload infected foliage photos for HSV chlorophyll segmentation and automated diagnosis of Rice Blast, Brown Spot, and Bacterial Leaf Blight.
              </p>
            </div>
            <Link href="/disease-detection" className="text-xs font-bold text-[#EAB308] dark:text-[#FFB703] hover:underline inline-flex items-center gap-1">
              <span>Diagnose Leaf Disease</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Card 3: Government Schemes (Fresh Mint) */}
          <div className="agro-card p-6 rounded-2xl agro-card-interactive group flex flex-col justify-between dark:hover:border-[#10B981]/60 dark:hover:shadow-[0_0_24px_rgba(16,185,129,0.25)] transition-all">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#10B981]/15 text-[#10B981] flex items-center justify-center mb-4 shadow-[0_0_12px_rgba(16,185,129,0.2)]">
                <Landmark className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">Government Scheme Vault</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed mb-4">
                Discover verified subsidies (PM-KISAN, Micro-Irrigation up to 100%, PMFBY, Solar Pumps) matched directly to your Patta/Chitta land records.
              </p>
            </div>
            <Link href="/schemes" className="text-xs font-bold text-[#16A34A] dark:text-[#10B981] hover:underline inline-flex items-center gap-1">
              <span>Explore 35+ Schemes</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Card 4: Water & Irrigation Management (Aurora Cyan) */}
          <div className="agro-card p-6 rounded-2xl agro-card-interactive group flex flex-col justify-between dark:hover:border-[#06B6D4]/60 dark:hover:shadow-[0_0_24px_rgba(6,182,212,0.25)] transition-all">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#06B6D4]/15 text-[#22D3EE] flex items-center justify-center mb-4 shadow-[0_0_12px_rgba(6,182,212,0.2)]">
                <Droplets className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">FAO-56 Water Budgeting</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed mb-4">
                Crop coefficient (Kc) evapotranspiration modeling with AWD conservation, delivering precise litre-per-plot calculations to protect water tables.
              </p>
            </div>
            <Link href="/water-management" className="text-xs font-bold text-[#0EA5E9] dark:text-[#22D3EE] hover:underline inline-flex items-center gap-1">
              <span>Calculate Water Budget</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Card 5: Soil Analysis (Neon Lime) */}
          <div className="agro-card p-6 rounded-2xl agro-card-interactive group flex flex-col justify-between dark:hover:border-[#CCFF00]/60 dark:hover:shadow-[0_0_24px_rgba(204,255,0,0.2)] transition-all">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#84CC16]/15 text-[#84CC16] dark:text-[#CCFF00] flex items-center justify-center mb-4 shadow-[0_0_12px_rgba(204,255,0,0.2)]">
                <FlaskConical className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">ICAR-STCR Soil Calibration</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed mb-4">
                Soil-test-based nutrient assessment for targeted Urea, DAP, and Potash splits. Zero invented pesticide doses; strictly agronomic protocols.
              </p>
            </div>
            <Link href="/soil-analysis" className="text-xs font-bold text-[#16A34A] dark:text-[#CCFF00] hover:underline inline-flex items-center gap-1">
              <span>Analyse Soil Health</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Card 6: AgroAI Voice Copilot (Cyber Violet) */}
          <div className="agro-card p-6 rounded-2xl agro-card-interactive group flex flex-col justify-between dark:hover:border-[#A855F7]/60 dark:hover:shadow-[0_0_24px_rgba(168,85,247,0.25)] transition-all">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#A855F7]/15 text-[#C084FC] flex items-center justify-center mb-4 shadow-[0_0_12px_rgba(168,85,247,0.2)]">
                <BotMessageSquare className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">Tamil &amp; English Voice AI</h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed mb-4">
                Ask questions in spoken Tamil, English, or Thanglish with low-latency neural speech synthesis and farm context awareness.
              </p>
            </div>
            <Link href="/assistant" className="text-xs font-bold text-[#16A34A] dark:text-[#C084FC] hover:underline inline-flex items-center gap-1">
              <span>Launch Voice Assistant</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Tamil Nadu Agro-Ecological Focus Banner */}
      <section className="py-14 bg-[var(--surface-muted)] border-y border-[var(--border)] px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#16A34A] dark:text-[#D9F99D] block mb-1">
              Grounded Regional Calibration
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
              Calibrated for Tamil Nadu&apos;s 7 Agro-Climatic Zones
            </h3>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1 max-w-2xl">
              Cauvery Delta (Thanjavur, Tiruvarur, Nagapattinam), Western Zone (Coimbatore, Erode, Tirupur), Southern Zone (Madurai, Ramanathapuram), and High Altitude Nilgiris.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[var(--surface)] border border-[var(--border)] text-[var(--text-primary)]">
              🌾 Kuruvai &bull; Thaladi &bull; Samba
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[var(--surface)] border border-[var(--border)] text-[var(--text-primary)]">
              💧 Cauvery Sluice &amp; Borewell AWD
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#16A34A]/15 text-[#16A34A] dark:text-[#D9F99D] border border-[#16A34A]/30">
              🏛️ TNAU Agronomy Guidelines
            </span>
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#0B1F17] via-[#11281E] to-[#173629] text-white py-16 px-4 sm:px-6 lg:px-8 text-center border-t border-[#16A34A]/30">
        <div className="max-w-3xl mx-auto relative z-10 space-y-5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#16A34A]/30 border border-[#D9F99D]/40 text-[#D9F99D]">
            <Sprout className="w-3.5 h-3.5 text-[#D9F99D]" />
            Free for Indian Farmers
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-white">
            Empower Your Farm With Artificial Intelligence Today
          </h2>
          <p className="text-xs sm:text-sm text-[#F8FAF5]/80 max-w-xl mx-auto leading-relaxed">
            Diagnose diseases in seconds, optimize irrigation water, calculate exact ICAR-STCR fertilizers, and track real-time mandi prices.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/register"
              className="px-8 py-3.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-bold text-sm shadow-lg shadow-[#16A34A]/30 transition-all cursor-pointer ring-1 ring-[#D9F99D]/40"
            >
              Get Started Free
            </Link>
            <Link
              href="/dashboard"
              className="px-7 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm border border-white/20 backdrop-blur-sm transition-all cursor-pointer"
            >
              View Live Demo Dashboard
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
}
