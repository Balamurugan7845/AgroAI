"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/lib/auth-context";
import { useI18n } from "@/lib/i18n";
import {
  Sprout,
  Landmark,
  BrainCircuit,
  Droplets,
  FlaskConical,
  PhoneCall,
  ExternalLink,
  ShieldCheck,
  ShieldAlert,
  Heart,
  Sparkles,
  Calendar,
  CloudSun,
  IndianRupee,
  Leaf,
  FileText,
  History,
  Languages,
  CheckCircle2,
  Users,
  Scale,
  Activity,
  ArrowUp,
  Layers,
  Sliders,
  FileCheck2
} from "lucide-react";

export const Footer: React.FC = () => {
  const { user } = useAuth();
  const { language, setLanguage } = useI18n();
  const [currentYear, setCurrentYear] = React.useState("2026");

  React.useEffect(() => {
    setCurrentYear(new Date().getFullYear().toString());
  }, []);

  const isTamil = language === "ta";

  // Role resolution
  const role: string = user?.role || "guest";
  const isAdmin = role === "admin" || role === "super_admin";
  const isExpert = role === "expert";
  const isContentManager = role === "content_manager";
  const isFarmer = role === "farmer";
  const isStaff = isAdmin || isExpert || isContentManager;

  const handleScrollToTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      document.documentElement.scrollTo({ top: 0, behavior: "smooth" });
      document.body.scrollTo({ top: 0, behavior: "smooth" });
      const mainEl = document.querySelector("main");
      if (mainEl) {
        mainEl.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  };

  return (
    <footer className="mt-auto border-t border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] transition-colors pb-24 md:pb-8">
      {/* 1. Agricultural Support & Kisan Helpline Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-950 to-emerald-950 text-white px-4 py-3.5 sm:px-6 lg:px-8 border-b border-emerald-800/40">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3 text-center md:text-left">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center shrink-0">
              <PhoneCall className="w-4 h-4 text-emerald-300" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 block">
                {isTamil ? "உழவர் இலவச உதவி மையம் & அரசு வழிகாட்டல்" : "National Kisan Toll-Free & Agronomic Extension"}
              </span>
              <p className="text-xs text-emerald-100/90 font-medium">
                {isTamil
                  ? "விவசாய சந்தேகங்களுக்கு: 1800-180-1551 (காலை 6 மணி முதல் இரவு 10 மணி வரை அனைத்து நாட்களும்)"
                  : "National Kisan Call Centre: 1800-180-1551 (6:00 AM - 10:00 PM Daily)"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <a
              href="tel:18001801551"
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs active:scale-95"
            >
              <PhoneCall className="w-3 h-3" />
              <span>1800-180-1551</span>
            </a>
            <a
              href="https://agritech.tnau.ac.in"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg bg-emerald-950/80 hover:bg-emerald-800 border border-emerald-700/60 text-emerald-200 text-xs font-medium transition-all flex items-center gap-1"
            >
              <span>TNAU Agritech</span>
              <ExternalLink className="w-3 h-3 text-emerald-400" />
            </a>
            <a
              href="https://www.tnagrisnet.tn.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg bg-emerald-950/80 hover:bg-emerald-800 border border-emerald-700/60 text-emerald-200 text-xs font-medium transition-all flex items-center gap-1"
            >
              <span>TN Agrisnet</span>
              <ExternalLink className="w-3 h-3 text-emerald-400" />
            </a>
          </div>
        </div>
      </div>

      {/* 2. Main Role-Based Navigation Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 lg:gap-8">
          {/* Col 1 & 2: Branding & Role Status Profile */}
          <div className="lg:col-span-2 space-y-4">
            <button
              type="button"
              onClick={handleScrollToTop}
              title="AgroAI Home & Scroll to Top"
              className="flex items-center gap-2.5 group cursor-pointer text-left active:scale-98 transition-transform"
            >
              <div className="relative w-10 h-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-1 shadow-xs flex items-center justify-center overflow-hidden group-hover:scale-105 transition-transform">
                <Image
                  src="/logo.png"
                  alt="AgroAI Logo"
                  width={38}
                  height={38}
                  className="object-contain"
                />
              </div>
              <span className="text-xl font-black text-slate-900 dark:text-white tracking-tight group-hover:text-emerald-600 transition-colors">
                Agro<span className="text-emerald-600">AI</span>
              </span>
            </button>

            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400 max-w-sm">
              {isTamil
                ? "தமிழ்நாடு மற்றும் இந்திய விவசாயிகளுக்கான AI பண்ணைத் திட்டமிடல், அரசு திட்டங்கள் வழிகாட்டுதல், FAO-56 பாசனம் மற்றும் ICAR-STCR மண் உர மேலாண்மை தளம்."
                : "Intelligent agricultural decision support system providing personalized cultivation plans, government schemes application guidance, FAO-56 water scheduling, and ICAR-STCR stoichiometric soil health recommendations."}
            </p>

            {/* Dynamic Role Badge */}
            <div className="space-y-2 pt-1">
              {isAdmin && (
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-[11px] font-bold text-amber-800 dark:text-amber-300">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                  <span>
                    {isTamil
                      ? "நிர்வாகக் கட்டுப்பாட்டு அணுகல் • மாதிரி கண்காணிப்பு செயலில் உள்ளது"
                      : "Administrator Console • ML Model Governance Active"}
                  </span>
                </div>
              )}

              {isExpert && (
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 dark:bg-purple-950/40 border border-purple-300 dark:border-purple-800 text-[11px] font-bold text-purple-800 dark:text-purple-300">
                  <FlaskConical className="w-3.5 h-3.5 text-purple-600" />
                  <span>
                    {isTamil
                      ? "வேளாண் நிபுணர் சுயவிவரம் • அறிவியல் சரிபார்ப்பு செயலில் உள்ளது"
                      : "Agricultural Expert • Scientific Validation Console Active"}
                  </span>
                </div>
              )}

              {isFarmer && (
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-[11px] font-bold text-emerald-800 dark:text-emerald-300">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>
                    {isTamil
                      ? "உழவர் கணக்கு • இலவச அரசு திட்ட வழிகாட்டுதல் செயலில் உள்ளது"
                      : "Verified Farmer Account • Free Government Scheme Advisory Active"}
                  </span>
                </div>
              )}

              {!user && (
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  <span className="w-2 h-2 rounded-full bg-slate-400" />
                  <span>
                    {isTamil ? "பொது வேளாண்மை வழிகாட்டி" : "Public Agricultural Portal"}
                  </span>
                </div>
              )}

              <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                <span>Calibrated with TNAU, ICAR, IMD Agromet, and FAO-56 standards</span>
              </div>
            </div>
          </div>

          {/* Col 3: AI & Cultivation Planning (Visible to all) */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              {isTamil ? "AI & சாகுபடி திட்டமிடல்" : "AI & Cultivation"}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link
                  href="/predictions"
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center gap-1.5"
                >
                  <BrainCircuit className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{isTamil ? "AI கணிப்பு & பரிந்துரைகள்" : "AI Prediction Engine"}</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/planning"
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center gap-1.5"
                >
                  <Sprout className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{isTamil ? "சாகுபடி திட்டம்" : "Cultivation Planner"}</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/soil"
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center gap-1.5"
                >
                  <FlaskConical className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{isTamil ? "மண் பரிசோதனை & உரம்" : "Soil Health & STCR"}</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/calendar"
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center gap-1.5"
                >
                  <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{isTamil ? "பண்ணை நாட்காட்டி" : "Farm Calendar"}</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/assistant"
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                  <span>{isTamil ? "குரல் AI உதவியாளர்" : "Multilingual Voice AI"}</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Government Schemes (Tailored based on role) */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">
              {isTamil ? "அரசு திட்டங்கள்" : "Govt Schemes"}
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link
                  href="/schemes"
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center gap-1.5"
                >
                  <Landmark className="w-3.5 h-3.5 text-amber-600" />
                  <span>{isTamil ? "அனைத்து அரசு திட்டங்கள்" : "Schemes Directory"}</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/scheme-assistant"
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>{isTamil ? "திட்ட வழிகாட்டி AI" : "Scheme AI Assistant"}</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/scheme-tracker"
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-600" />
                  <span>{isTamil ? "விண்ணப்ப கண்காணிப்பு" : "Application Tracker"}</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/schemes?state=Tamil+Nadu"
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-amber-600" />
                  <span>{isTamil ? "தமிழ்நாடு திட்டங்கள்" : "Tamil Nadu Subsidies"}</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/schemes?ministry=central"
                  className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-amber-600" />
                  <span>{isTamil ? "மத்திய அரசு திட்டங்கள்" : "Central Schemes (PM-KISAN)"}</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 5: ROLE-BASED CONDITIONAL COLUMN */}
          {isAdmin ? (
            /* ADMIN SPECIFIC COLUMN */
            <div className="space-y-3 p-3.5 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/60">
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                <span>{isTamil ? "நிர்வாகக் கட்டுப்பாட்டகம்" : "Admin Governance"}</span>
              </h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link
                    href="/admin/dashboard"
                    className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors flex items-center gap-1.5 font-semibold text-amber-800 dark:text-amber-300"
                  >
                    <Activity className="w-3.5 h-3.5 text-amber-600" />
                    <span>Admin Dashboard</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/admin/predictions"
                    className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors flex items-center gap-1.5"
                  >
                    <BrainCircuit className="w-3.5 h-3.5 text-amber-600" />
                    <span>AI Model Suite & Drift</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/admin/schemes"
                    className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors flex items-center gap-1.5"
                  >
                    <FileCheck2 className="w-3.5 h-3.5 text-amber-600" />
                    <span>Schemes CMS Review</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/admin/users"
                    className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors flex items-center gap-1.5"
                  >
                    <Users className="w-3.5 h-3.5 text-amber-600" />
                    <span>User Roles & RBAC</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/admin/audit-logs"
                    className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors flex items-center gap-1.5"
                  >
                    <History className="w-3.5 h-3.5 text-amber-600" />
                    <span>Security Audit Logs</span>
                  </Link>
                </li>
              </ul>
            </div>
          ) : isExpert ? (
            /* EXPERT SPECIFIC COLUMN */
            <div className="space-y-3 p-3.5 rounded-2xl bg-purple-50/60 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-900/60">
              <h4 className="text-xs font-bold uppercase tracking-wider text-purple-900 dark:text-purple-300 flex items-center gap-1.5">
                <FlaskConical className="w-3.5 h-3.5 text-purple-600" />
                <span>{isTamil ? "நிபுணர் சரிபார்ப்பு" : "Expert Review"}</span>
              </h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link
                    href="/admin/schemes"
                    className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors flex items-center gap-1.5"
                  >
                    <FileCheck2 className="w-3.5 h-3.5 text-purple-600" />
                    <span>Scheme Technical Audit</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/admin/predictions"
                    className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors flex items-center gap-1.5"
                  >
                    <Scale className="w-3.5 h-3.5 text-purple-600" />
                    <span>Agronomic Safety Rules</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/soil"
                    className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors flex items-center gap-1.5"
                  >
                    <FlaskConical className="w-3.5 h-3.5 text-purple-600" />
                    <span>Soil STCR Diagnostics</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/reports"
                    className="hover:text-purple-600 dark:hover:text-purple-400 transition-colors flex items-center gap-1.5"
                  >
                    <FileText className="w-3.5 h-3.5 text-purple-600" />
                    <span>Farm Dossier Review</span>
                  </Link>
                </li>
              </ul>
            </div>
          ) : (
            /* FARMER / PUBLIC ECONOMICS & SUSTAINABILITY COLUMN */
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-200">
                {isTamil ? "பொருளாதாரம் & சூழல்" : "Economics & Eco"}
              </h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link
                    href="/weather"
                    className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center gap-1.5"
                  >
                    <CloudSun className="w-3.5 h-3.5 text-sky-600" />
                    <span>{isTamil ? "வானிலை முன்னறிவிப்பு" : "Agrometeorology"}</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/expenses"
                    className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center gap-1.5"
                  >
                    <IndianRupee className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{isTamil ? "செலவு & லாபக் கணக்கு" : "Expenses & Profitability"}</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/sustainability"
                    className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center gap-1.5"
                  >
                    <Leaf className="w-3.5 h-3.5 text-green-600" />
                    <span>{isTamil ? "பசுமை விவசாயம்" : "Green Skills & Carbon"}</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/reports"
                    className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center gap-1.5"
                  >
                    <FileText className="w-3.5 h-3.5 text-teal-600" />
                    <span>{isTamil ? "பண்ணை ஆவணம் & பதிவிறக்கம்" : "Farm Dossiers"}</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/history"
                    className="hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center gap-1.5"
                  >
                    <History className="w-3.5 h-3.5 text-slate-500" />
                    <span>{isTamil ? "பண்ணை வரலாறு" : "Farm History"}</span>
                  </Link>
                </li>
              </ul>
            </div>
          )}
        </div>

        {/* 3. Scientific Agronomic Disclaimer */}
        <div className="mt-8 pt-5 border-t border-slate-200/80 dark:border-slate-800/80">
          <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            <strong className="text-slate-700 dark:text-slate-300 font-semibold">
              {isTamil ? "அறிவியல் வேளாண்மை மறுப்புரை: " : "Agronomic Reliability Disclaimer: "}
            </strong>
            {isTamil
              ? "அக்ரோ ஏஐ (AgroAI) வழங்கும் சாகுபடி கணிப்புகள், நீர் தேவைகள் மற்றும் பொருளாதார காட்சிகள் ஆகியவை FAO-56, ICAR-STCR மற்றும் தமிழ்நாடு வேளாண் பல்கலைக்கழகத்தின் (TNAU) அறிவியல் பரிந்துரைகளின்படி கணக்கிடப்படுகின்றன. இவை கள அளவிலான அறிவியல் ஆலோசனைகளே அன்றி வணிக உத்தரவாதங்கள் அல்ல. தீவிர பூச்சி மேலாண்மைக்கு உங்கள் வட்டார வேளாண்மை உதவி இயக்குநர் (ADA) அலுவலகத்தை அணுகவும்."
              : "Cultivation predictions, water requirements, and financial forecasts provided by AgroAI are generated using validated deterministic scientific models including FAO-56 Penman-Monteith, ICAR-STCR stoichiometry, and TNAU Crop Production Guides. These represent probabilistic agronomic benchmarks, not commercial yield or price guarantees. For critical chemical pest interventions, always consult your local Agricultural Extension Officer."}
          </p>
        </div>

        {/* 4. Bottom Bar: Copyright & Language Toggle */}
        <div className="mt-6 pt-4 border-t border-slate-200/60 dark:border-slate-800/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-1">
            <span>© {currentYear} AgroAI Platform. Built with</span>
            <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
            <span>for Farmers in Tamil Nadu & India.</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setLanguage(isTamil ? "en" : "ta")}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 font-medium transition-all"
            >
              <Languages className="w-3.5 h-3.5 text-emerald-600" />
              <span>{isTamil ? "Switch to English" : "தமிழுக்கு மாற்றவும்"}</span>
            </button>
            <button
              type="button"
              onClick={handleScrollToTop}
              title="Scroll back to top"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 font-bold text-xs transition-all active:scale-95 cursor-pointer shadow-2xs"
            >
              <ArrowUp className="w-3.5 h-3.5" />
              <span>{isTamil ? "மேலே செல்லவும்" : "Back to Top"}</span>
            </button>
            <span className="text-[11px] font-mono">v2.5 Hybrid Edition</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
