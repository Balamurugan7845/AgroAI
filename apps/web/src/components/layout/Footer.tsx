"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/lib/auth-context";
import { useI18n } from "@/lib/i18n";
import { apiRequest } from "@/lib/api-client";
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
  History,
  Languages,
  Users,
  Scale,
  Activity,
  ArrowUp,
  Layers,
  Sliders,
  FileCheck2,
  LifeBuoy,
  Sun,
  Moon
} from "lucide-react";

interface FooterLink {
  label: string;
  href: string;
}

interface FooterColumn {
  id: string;
  title: string;
  allowedRoles?: string[];
  links: FooterLink[];
}

const DEFAULT_FOOTER_COLUMNS: FooterColumn[] = [
  {
    id: "col-farm",
    title: "Farm Management",
    links: [
      { label: "Farmer Dashboard", href: "/dashboard" },
      { label: "My Land & Farm Map", href: "/land-records" },
      { label: "Livestock Management", href: "/livestock" },
      { label: "My Farms & Plots", href: "/farms" },
      { label: "Crop Management", href: "/crops" },
      { label: "Farm Diary & Journal", href: "/diary" },
    ],
  },
  {
    id: "col-ai",
    title: "AI Agri Intelligence",
    links: [
      { label: "Crop Profit Optimizer", href: "/profit-optimizer" },
      { label: "Crop Recommendation", href: "/crop-recommendation" },
      { label: "Leaf Pathology Scanner", href: "/disease-detection" },
      { label: "Soil Health & STCR", href: "/soil-analysis" },
      { label: "AWD Smart Irrigation", href: "/water-management" },
      { label: "Yield & Harvest Forecast", href: "/yield-prediction" },
    ],
  },
  {
    id: "col-schemes",
    title: "Schemes & Markets",
    links: [
      { label: "Government Schemes", href: "/schemes" },
      { label: "Livestock Subsidies", href: "/livestock/schemes" },
      { label: "Livestock Cost Calculator", href: "/livestock/calculator" },
      { label: "Animal Shed Planner", href: "/livestock/shed-planner" },
      { label: "AGMARKNET Mandi Rates", href: "/market" },
      { label: "Land & Patta Vault", href: "/documents" },
    ],
  },
  {
    id: "col-support",
    title: "Support & Legal",
    links: [
      { label: "Multilingual Voice AI", href: "/assistant" },
      { label: "Farmer Community", href: "/community" },
      { label: "Agri & Vet Experts", href: "/experts" },
      { label: "Weather Forecast", href: "/weather" },
      { label: "Terms & Scientific Basis", href: "/about" },
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Contact & Support", href: "/contact" },
    ],
  },
];

const TAMIL_LABELS: Record<string, string> = {
  "Farm Management": "பண்ணை மேலாண்மை",
  "AI Agri Intelligence": "AI வேளாண்மை",
  "AI Agronomy": "AI வேளாண்மை",
  "Schemes & Markets": "அரசு திட்டங்கள் & சந்தை",
  "Support & Legal": "உதவி & ஆதரவு",
  "Admin Governance": "நிர்வாகக் கட்டுப்பாடு",

  "Farmer Dashboard": "உழவர் முகப்பு பலகை",
  "My Land & Farm Map": "நில ஆவணங்கள் & வரைபடம்",
  "Livestock Management": "கால்நடை மேலாண்மை",
  "My Farms & Plots": "பண்ணைகள் & நிலங்கள்",
  "Crop Management": "பயிர் மேலாண்மை",
  "Farm Diary & Journal": "பண்ணை நாட்குறிப்பு",
  "Farm Diary": "பண்ணை நாட்குறிப்பு",
  "Crop Profit Optimizer": "பயிர் லாபக் கணிப்பான்",
  "Crop Recommendation": "AI பயிர் பரிந்துரை",
  "AI Crop Recommendation": "AI பயிர் பரிந்துரை",
  "Ensemble Crop Recommendation": "AI பயிர் பரிந்துரை",
  "Leaf Pathology Scanner": "இலை நோய் கண்டறிதல்",
  "Soil Health & STCR": "மண் வளம் & STCR உரம்",
  "Soil Health & NPK Analysis": "மண் வளம் & STCR உரம்",
  "AWD Smart Irrigation": "AWD துல்லிய பாசனம்",
  "AWD Smart Water Scheduling": "AWD துல்லிய பாசனம்",
  "Yield & Harvest Forecast": "விளைச்சல் & அறுவடை",
  "Yield & Harvest Prediction": "விளைச்சல் கணிப்பு",
  "Government Schemes": "அரசு நலத்திட்டங்கள்",
  "Official Government Schemes": "அரசு நலத்திட்டங்கள்",
  "Livestock Subsidies": "கால்நடை நலத்திட்டங்கள்",
  "Livestock Subsidies & Benefits": "கால்நடை நலத்திட்டங்கள்",
  "Livestock Cost Calculator": "கால்நடை பராமரிப்பு செலவு",
  "Maintenance Cost Calculator": "பராமரிப்பு செலவுக் கணக்கு",
  "Animal Shed Planner": "கொட்டகை திட்டமிடல்",
  "Cattle & Poultry Shed Planner": "கொட்டகை திட்டமிடல்",
  "AGMARKNET Mandi Rates": "மண்டி சந்தை விலைகள்",
  "Land & Patta Vault": "பட்டா ஆவண பெட்டகம்",
  "Secure Land & Patta Vault": "பட்டா ஆவண பெட்டகம்",
  "Multilingual Voice AI": "குரல் AI உதவியாளர்",
  "Farmer Community": "விவசாயிகள் சமூகம்",
  "Farmer Community Forum": "விவசாயிகள் சமூகம்",
  "Agri & Vet Experts": "வேளாண் நிபுணர்கள்",
  "Veterinary & Agri Experts": "கால்நடை நிபுணர்கள்",
  "Weather Forecast": "வானிலை முன்னறிவிப்பு",
  "Agrometeorology Weather": "வானிலை முன்னறிவிப்பு",
  "Terms & Scientific Basis": "விதிமுறைகள் & நோக்கம்",
  "Terms of Service & Scientific Basis": "விதிமுறைகள்",
  "Terms of Service & Disclaimer": "விதிமுறைகள்",
  "Contact & Support": "தொடர்பு & உதவி",
  "Privacy & Land Security Support": "பாதுகாப்பு & தொடர்பு",
  "Privacy & Land Data Security": "பாதுகாப்பு & தொடர்பு",
};

export interface FooterProps {
  variant?: "full" | "dashboard";
}

export const Footer: React.FC<FooterProps> = ({ variant = "full" }) => {
  const { user } = useAuth();
  const { language, setLanguage } = useI18n();
  const [currentYear, setCurrentYear] = useState("2026");
  const [cmsFooter, setCmsFooter] = useState<any>(null);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    setCurrentYear(new Date().getFullYear().toString());

    if (typeof window !== "undefined") {
      const isDark = document.documentElement.classList.contains("dark");
      setTheme(isDark ? "dark" : "light");

      const observer = new MutationObserver(() => {
        setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
      });
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
      return () => observer.disconnect();
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("agroai_theme", nextTheme);
    if (nextTheme === "dark") {
      document.documentElement.classList.add("dark");
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      document.documentElement.setAttribute("data-theme", "light");
    }
  };

  const isTamil = language === "ta";
  const role: string = user?.role || "guest";
  const isAdmin = role === "admin" || role === "super_admin";

  useEffect(() => {
    apiRequest<any>(`/cms/public-config?role=${role}`)
      .then((data) => {
        if (data?.footer) {
          setCmsFooter(data.footer);
        }
      })
      .catch(() => {
        // Fallback silently
      });
  }, [role]);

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

  const getLinkIcon = (href: string) => {
    if (href.includes("land-records")) return <Layers className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />;
    if (href.includes("livestock")) return <Heart className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />;
    if (href.includes("profit-optimizer") || href.includes("market") || href.includes("calculator"))
      return <IndianRupee className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />;
    if (href.includes("crop-recommendation") || href.includes("yield-prediction"))
      return <BrainCircuit className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />;
    if (href.includes("disease-detection")) return <FlaskConical className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />;
    if (href.includes("soil")) return <Sprout className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />;
    if (href.includes("water")) return <Droplets className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />;
    if (href.includes("schemes")) return <Landmark className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />;
    if (href.includes("documents")) return <FileCheck2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />;
    if (href.includes("assistant")) return <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />;
    if (href.includes("community") || href.includes("experts"))
      return <Users className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />;
    if (href.includes("weather")) return <CloudSun className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />;
    if (href.includes("diary")) return <Calendar className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />;
    if (href.includes("about")) return <Scale className="w-3.5 h-3.5 text-slate-500 dark:text-slate-300" />;
    if (href.includes("contact")) return <PhoneCall className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />;
    return <Leaf className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />;
  };

  const footerColumns: FooterColumn[] =
    cmsFooter?.columns && cmsFooter.columns.length > 0 ? cmsFooter.columns : DEFAULT_FOOTER_COLUMNS;

  if (variant === "dashboard") {
    return (
      <footer
        role="contentinfo"
        aria-label="AgroAI Dashboard Footer"
        className="w-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] dark:bg-[#0B1F17] dark:text-slate-200 transition-colors p-3.5 sm:p-4 rounded-2xl shadow-xs text-xs select-none"
      >
        {/* Top: Agronomic Reliability Notice & Emergency Helpline */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 pb-3 border-b border-[var(--border)] dark:border-emerald-900/40">
          <div className="flex items-start gap-2.5 text-[11px] leading-relaxed text-slate-600 dark:text-emerald-100/80">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-[#00F5A0] shrink-0 mt-0.5" />
            <p>
              <strong className="text-emerald-800 dark:text-[#00F5A0] font-bold">
                {isTamil ? "அறிவியல் வேளாண்மை மறுப்புரை: " : "Agronomic Reliability Notice: "}
              </strong>
              {isTamil
                ? "AgroAI வழங்கும் சாகுபடி மற்றும் செலவு கணிப்புகள் FAO-56, ICAR-STCR மற்றும் TNAU வழிகாட்டுதல்களின்படியான அறிவியல் பரிந்துரைகளே. தீவிர பூச்சி மேலாண்மை மற்றும் அவசர சிகிச்சைக்காக உங்கள் வட்டார வேளாண்மை உதவி இயக்குநர் அல்லது கால்நடை மருத்துவரை அணுகவும்."
                : "Cultivation models and water/fertilizer projections are probabilistic agronomic benchmarks based on FAO-56, ICAR-STCR, and TNAU guidelines. For critical interventions, consult your local Agricultural Extension Officer or Veterinary Surgeon."}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0 text-xs">
            <a
              href="tel:18001801551"
              title="National Kisan Call Centre Toll Free"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-[#00F5A0] border border-emerald-500/30 font-bold text-[11px] transition-colors"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>1800-180-1551</span>
            </a>
            <a
              href="tel:1962"
              title="Veterinary Animal Emergency"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-teal-500/10 hover:bg-teal-500/20 text-teal-700 dark:text-teal-300 border border-teal-500/30 font-bold text-[11px] transition-colors"
            >
              <LifeBuoy className="w-3.5 h-3.5 text-teal-400" />
              <span>1962</span>
            </a>
          </div>
        </div>

        {/* Bottom: Copyright & Action Controls */}
        <div className="pt-3 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-1.5 flex-wrap justify-center sm:justify-start">
            <span>{cmsFooter?.copyrightText || `© ${currentYear} AgroAI Platform.`}</span>
            <span className="hidden sm:inline">Built with</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 inline shrink-0" />
            <span className="hidden sm:inline">{isTamil ? "விவசாயிகளுக்காக." : "for Indian Farmers."}</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap justify-center sm:justify-end">
            <Link
              href="/about"
              className="hover:text-emerald-700 dark:hover:text-[#00F5A0] text-slate-600 dark:text-slate-300 font-medium transition-colors"
            >
              {isTamil ? "விதிமுறைகள்" : "Terms"}
            </Link>
            <span className="text-slate-300 dark:text-emerald-900">•</span>
            <Link
              href="/contact"
              className="hover:text-emerald-700 dark:hover:text-[#00F5A0] text-slate-600 dark:text-slate-300 font-medium transition-colors"
            >
              {isTamil ? "தொடர்பு" : "Contact"}
            </Link>
            <span className="text-slate-300 dark:text-emerald-900">•</span>

            {/* Language Toggle */}
            <button
              type="button"
              onClick={() => setLanguage(isTamil ? "en" : "ta")}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 dark:bg-[#11281E] dark:hover:bg-[#173629] dark:border-emerald-600/50 dark:text-emerald-200 font-semibold text-xs transition-all active:scale-95 cursor-pointer"
            >
              <Languages className="w-3 h-3 text-emerald-600 dark:text-[#00F5A0]" />
              <span>{isTamil ? "English" : "தமிழ்"}</span>
            </button>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 dark:bg-[#11281E] dark:hover:bg-[#173629] dark:border-emerald-600/50 dark:text-emerald-200 font-semibold text-xs transition-all active:scale-95 cursor-pointer"
            >
              {theme === "dark" ? (
                <>
                  <Sun className="w-3 h-3 text-amber-400 fill-amber-400" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3 h-3 text-emerald-700 fill-emerald-700" />
                  <span>Dark</span>
                </>
              )}
            </button>

            {/* Scroll Back to Top */}
            <button
              type="button"
              onClick={handleScrollToTop}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white dark:bg-[#00F5A0] dark:hover:bg-[#00F5A0]/90 dark:text-slate-950 font-bold text-xs transition-all active:scale-95 cursor-pointer shadow-xs"
            >
              <ArrowUp className="w-3 h-3" />
              <span>{isTamil ? "மேலே" : "Top"}</span>
            </button>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer
      role="contentinfo"
      aria-label="AgroAI Platform Footer"
      className="w-full border-t border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] dark:bg-[#06180F] dark:text-slate-200 transition-colors pb-24 md:pb-8 text-xs select-none"
    >
      {/* 1. Accessible Emergency Ribbon */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-950 to-emerald-950 text-white px-3 sm:px-6 py-2.5 border-b border-emerald-800/50 shadow-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs">
            <div className="w-6 h-6 rounded-md bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0">
              <PhoneCall className="w-3.5 h-3.5 text-emerald-300 animate-pulse" />
            </div>
            <span className="font-bold text-emerald-300 uppercase tracking-wide text-[11px]">
              {isTamil ? "உழவர் உதவி & அவசர அழைப்பு:" : "Kisan Emergency Toll-Free:"}
            </span>
            <span className="text-emerald-100 font-bold text-xs">1800-180-1551</span>
            <span className="text-emerald-700 mx-1 hidden sm:inline">•</span>
            <span className="text-teal-300 font-medium text-xs">
              {isTamil ? "கால்நடை மருத்துவம்: 1962" : "Veterinary Animal Emergency: 1962"}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
            <a
              href="tel:18001801551"
              aria-label="Call National Kisan Call Centre Toll Free at 1800-180-1551"
              className="px-3 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-slate-950 font-bold text-xs transition-all flex items-center gap-1.5 shadow-sm active:scale-95 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>1800-180-1551</span>
            </a>
            <a
              href="tel:1962"
              aria-label="Call Veterinary Animal Emergency at 1962"
              className="px-3 py-1 rounded-lg bg-teal-600 hover:bg-teal-500 active:bg-teal-700 text-white font-bold text-xs transition-all flex items-center gap-1.5 shadow-sm active:scale-95 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white"
            >
              <LifeBuoy className="w-3.5 h-3.5 text-teal-200" />
              <span>1962</span>
            </a>
            <a
              href="https://agritech.tnau.ac.in"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open TNAU Agritech portal in a new tab"
              className="px-2.5 py-1 rounded-lg bg-emerald-950/80 hover:bg-emerald-800 border border-emerald-700/60 text-emerald-200 font-medium text-xs transition-all flex items-center gap-1 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <span>TNAU</span>
              <ExternalLink className="w-3 h-3 text-emerald-400" />
            </a>
            <a
              href="https://www.tnagrisnet.tn.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open TN Agrisnet portal in a new tab"
              className="px-2.5 py-1 rounded-lg bg-emerald-950/80 hover:bg-emerald-800 border border-emerald-700/60 text-emerald-200 font-medium text-xs transition-all flex items-center gap-1 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <span>Agrisnet</span>
              <ExternalLink className="w-3 h-3 text-emerald-400" />
            </a>
          </div>
        </div>
      </div>

      {/* 2. Accessible High-Contrast Navigation Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 lg:gap-8">
          {/* Col 1: AgroAI Branding & Quick Access */}
          <div className="space-y-3 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleScrollToTop}
                aria-label="AgroAI Home and scroll to top"
                className="flex items-center gap-2 group cursor-pointer text-left focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-500 rounded-lg"
              >
                <div className="w-8 h-8 rounded-lg bg-white dark:bg-slate-900 border border-emerald-500/30 dark:border-emerald-600/50 p-1 flex items-center justify-center group-hover:scale-105 transition-transform shadow-xs">
                  <Image
                    src="/logo.png"
                    alt="AgroAI Logo"
                    width={28}
                    height={28}
                    className="object-contain"
                  />
                </div>
                <div>
                  <span className="text-lg font-black text-slate-900 dark:text-white tracking-tight group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors block leading-none">
                    Agro<span className="text-emerald-600 dark:text-emerald-400">AI</span>
                  </span>
                  <span className="text-[10px] text-emerald-700 dark:text-emerald-400/90 font-mono font-semibold">Smart Agri OS</span>
                </div>
              </button>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
              {cmsFooter?.description ||
                (isTamil
                  ? "தமிழ்நாடு மற்றும் இந்திய விவசாயிகளுக்கான AI சாகுபடி திட்டம், நேரடி மண்டி விலை, மற்றும் அரசு மானிய வழிகாட்டி."
                  : "Intelligent agricultural decision support system with FAO-56 AWD irrigation, mandi rates, and verified government welfare.")}
            </p>

            {/* Accessible Voice AI Quick Launch Pill */}
            <div>
              <Link
                href="/assistant"
                aria-label="Launch Multilingual Voice AI Assistant"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 dark:bg-emerald-950/80 dark:hover:bg-emerald-850 dark:border-emerald-500/50 dark:text-emerald-200 font-semibold text-xs transition-all group focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 group-hover:rotate-12 transition-transform" />
                <span>{isTamil ? "குரல் AI உதவியாளர்" : "Launch Voice AI"}</span>
              </Link>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-emerald-800 dark:text-emerald-300/80 pt-0.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>TNAU • ICAR • FAO-56 Calibrated</span>
            </div>
          </div>

          {/* Columns 2, 3, 4: Dynamic Navigation Links with high-contrast text */}
          {footerColumns.slice(0, 3).map((col) => (
            <div key={col.id} className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400 flex items-center gap-1.5 pb-1 border-b border-emerald-200 dark:border-emerald-900/50">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 shrink-0" />
                <span>{isTamil && TAMIL_LABELS[col.title] ? TAMIL_LABELS[col.title] : col.title}</span>
              </h4>
              <ul className="space-y-1">
                {col.links.map((link, idx) => {
                  const label = isTamil && TAMIL_LABELS[link.label] ? TAMIL_LABELS[link.label] : link.label;
                  return (
                    <li key={`${col.id}-${idx}`}>
                      <Link
                        href={link.href}
                        aria-label={label}
                        className="group flex items-center gap-2 px-1.5 py-1 rounded-md text-[12px] font-medium text-slate-700 hover:text-emerald-700 hover:bg-emerald-50 dark:text-slate-200 dark:hover:text-emerald-300 dark:hover:bg-emerald-500/15 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-500 transition-all"
                      >
                        <span className="p-1 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 group-hover:border-emerald-400 dark:bg-emerald-950/80 dark:border-emerald-800/60 dark:text-emerald-400 dark:group-hover:border-emerald-500/70 transition-colors shrink-0">
                          {getLinkIcon(link.href)}
                        </span>
                        <span className="leading-snug break-words">
                          {label}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          {/* Column 5: Support or Admin Governance */}
          {isAdmin ? (
            <div className="space-y-2 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-600/40">
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300 flex items-center gap-1.5 pb-1 border-b border-amber-300 dark:border-amber-800/50">
                <ShieldAlert className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>{isTamil ? "நிர்வாகம்" : "Admin Governance"}</span>
              </h4>
              <ul className="space-y-1">
                <li>
                  <Link
                    href="/admin/dashboard"
                    aria-label="Open Admin Control Center"
                    className="group flex items-center gap-2 px-1.5 py-1 rounded-md text-[12px] font-semibold text-amber-900 dark:text-amber-200 hover:text-amber-950 hover:bg-amber-100 dark:hover:text-white dark:hover:bg-amber-600/20 active:bg-amber-600/30 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-amber-500 transition-all"
                  >
                    <span className="p-1 rounded bg-amber-100 dark:bg-amber-950 border border-amber-300 dark:border-amber-700/60 shrink-0">
                      <Activity className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    </span>
                    <span>Admin Control Center</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/admin/livestock"
                    aria-label="Manage Livestock Schemes and Beneficiaries"
                    className="group flex items-center gap-2 px-1.5 py-1 rounded-md text-[12px] font-medium text-amber-800 dark:text-amber-100/90 hover:text-amber-950 hover:bg-amber-100 dark:hover:text-white dark:hover:bg-amber-600/20 active:bg-amber-600/30 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-amber-500 transition-all"
                  >
                    <span className="p-1 rounded bg-amber-100 dark:bg-amber-950 border border-amber-300 dark:border-amber-700/60 shrink-0">
                      <Heart className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    </span>
                    <span>Livestock Schemes</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/admin/cms"
                    aria-label="Website CMS and Layout Customizer"
                    className="group flex items-center gap-2 px-1.5 py-1 rounded-md text-[12px] font-medium text-amber-800 dark:text-amber-100/90 hover:text-amber-950 hover:bg-amber-100 dark:hover:text-white dark:hover:bg-amber-600/20 active:bg-amber-600/30 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-amber-500 transition-all"
                  >
                    <span className="p-1 rounded bg-amber-100 dark:bg-amber-950 border border-amber-300 dark:border-amber-700/60 shrink-0">
                      <Sliders className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    </span>
                    <span>Website CMS Customizer</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/admin/datasets"
                    aria-label="ML Model Tournament and Drift"
                    className="group flex items-center gap-2 px-1.5 py-1 rounded-md text-[12px] font-medium text-amber-800 dark:text-amber-100/90 hover:text-amber-950 hover:bg-amber-100 dark:hover:text-white dark:hover:bg-amber-600/20 active:bg-amber-600/30 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-amber-500 transition-all"
                  >
                    <span className="p-1 rounded bg-amber-100 dark:bg-amber-950 border border-amber-300 dark:border-amber-700/60 shrink-0">
                      <BrainCircuit className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    </span>
                    <span>ML Model Tournament</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/admin/audit-logs"
                    aria-label="Security Audit Trail Logs"
                    className="group flex items-center gap-2 px-1.5 py-1 rounded-md text-[12px] font-medium text-amber-800 dark:text-amber-100/90 hover:text-amber-950 hover:bg-amber-100 dark:hover:text-white dark:hover:bg-amber-600/20 active:bg-amber-600/30 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-amber-500 transition-all"
                  >
                    <span className="p-1 rounded bg-amber-100 dark:bg-amber-950 border border-amber-300 dark:border-amber-700/60 shrink-0">
                      <History className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    </span>
                    <span>Audit Trail Logs</span>
                  </Link>
                </li>
              </ul>
            </div>
          ) : (
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400 flex items-center gap-1.5 pb-1 border-b border-emerald-200 dark:border-emerald-900/50">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-400 shrink-0" />
                <span>{isTamil ? "உதவி & ஆதரவு" : "Support & Legal"}</span>
              </h4>
              <ul className="space-y-1">
                <li>
                  <Link
                    href="/assistant"
                    aria-label="Voice AI Assistant"
                    className="group flex items-center gap-2 px-1.5 py-1 rounded-md text-[12px] font-medium text-slate-700 hover:text-emerald-700 hover:bg-emerald-50 dark:text-slate-200 dark:hover:text-emerald-300 dark:hover:bg-emerald-500/15 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-500 transition-all"
                  >
                    <span className="p-1 rounded bg-purple-50 border border-purple-200 text-purple-700 dark:bg-emerald-950/80 dark:border-emerald-800/60 dark:text-purple-400 shrink-0">
                      <Sparkles className="w-3.5 h-3.5" />
                    </span>
                    <span>{isTamil ? "குரல் AI உதவியாளர்" : "Voice AI Assistant"}</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/community"
                    aria-label="Farmer Community Forum"
                    className="group flex items-center gap-2 px-1.5 py-1 rounded-md text-[12px] font-medium text-slate-700 hover:text-emerald-700 hover:bg-emerald-50 dark:text-slate-200 dark:hover:text-emerald-300 dark:hover:bg-emerald-500/15 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-500 transition-all"
                  >
                    <span className="p-1 rounded bg-indigo-50 border border-indigo-200 text-indigo-700 dark:bg-emerald-950/80 dark:border-emerald-800/60 dark:text-indigo-400 shrink-0">
                      <Users className="w-3.5 h-3.5" />
                    </span>
                    <span>{isTamil ? "விவசாயிகள் சமூகம்" : "Farmer Community"}</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/experts"
                    aria-label="Agricultural and Veterinary Experts"
                    className="group flex items-center gap-2 px-1.5 py-1 rounded-md text-[12px] font-medium text-slate-700 hover:text-emerald-700 hover:bg-emerald-50 dark:text-slate-200 dark:hover:text-emerald-300 dark:hover:bg-emerald-500/15 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-500 transition-all"
                  >
                    <span className="p-1 rounded bg-teal-50 border border-teal-200 text-teal-700 dark:bg-emerald-950/80 dark:border-emerald-800/60 dark:text-teal-400 shrink-0">
                      <Users className="w-3.5 h-3.5" />
                    </span>
                    <span>{isTamil ? "வேளாண் நிபுணர்கள்" : "Agri & Vet Experts"}</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/about"
                    aria-label="About AgroAI and Scientific Standards"
                    className="group flex items-center gap-2 px-1.5 py-1 rounded-md text-[12px] font-medium text-slate-700 hover:text-emerald-700 hover:bg-emerald-50 dark:text-slate-200 dark:hover:text-emerald-300 dark:hover:bg-emerald-500/15 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-500 transition-all"
                  >
                    <span className="p-1 rounded bg-slate-100 border border-slate-200 text-slate-600 dark:bg-emerald-950/80 dark:border-emerald-800/60 dark:text-slate-300 shrink-0">
                      <Scale className="w-3.5 h-3.5" />
                    </span>
                    <span>{isTamil ? "விதிமுறைகள் & நோக்கம்" : "About & Standards"}</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/contact"
                    aria-label="Contact and Farmer Support"
                    className="group flex items-center gap-2 px-1.5 py-1 rounded-md text-[12px] font-medium text-slate-700 hover:text-emerald-700 hover:bg-emerald-50 dark:text-slate-200 dark:hover:text-emerald-300 dark:hover:bg-emerald-500/15 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-500 transition-all"
                  >
                    <span className="p-1 rounded bg-teal-50 border border-teal-200 text-teal-700 dark:bg-emerald-950/80 dark:border-emerald-800/60 dark:text-teal-400 shrink-0">
                      <PhoneCall className="w-3.5 h-3.5" />
                    </span>
                    <span>{isTamil ? "தொடர்பு & உதவி மையம்" : "Contact & Support"}</span>
                  </Link>
                </li>
              </ul>
            </div>
          )}
        </div>

        {/* 3. Accessible Agronomic Notice */}
        <div className="mt-4 pt-3 border-t border-[var(--border)] dark:border-emerald-900/50 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
          <p>
            <strong className="text-emerald-800 dark:text-emerald-300 font-semibold">
              {isTamil ? "அறிவியல் வேளாண்மை மறுப்புரை: " : "Agronomic Reliability Notice: "}
            </strong>
            {isTamil
              ? "AgroAI வழங்கும் சாகுபடி மற்றும் செலவு கணிப்புகள் FAO-56, ICAR-STCR மற்றும் TNAU வழிகாட்டுதல்களின்படியான அறிவியல் பரிந்துரைகளே. தீவிர பூச்சி மேலாண்மை மற்றும் அவசர சிகிச்சைக்காக உங்கள் வட்டார வேளாண்மை உதவி இயக்குநர் அல்லது கால்நடை மருத்துவரை அணுகவும்."
              : "Cultivation models and cost projections are probabilistic agronomic benchmarks based on FAO-56, ICAR-STCR, and TNAU guidelines. For critical chemical or veterinary interventions, consult your local Agricultural Extension Officer or Veterinary Surgeon."}
          </p>
        </div>

        {/* 4. Bottom Accessible Controls */}
        <div className="mt-3 pt-3 border-t border-[var(--border)] dark:border-emerald-900/40 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-1.5 text-center sm:text-left flex-wrap justify-center sm:justify-start">
            <span>{cmsFooter?.copyrightText || `© ${currentYear} AgroAI Platform.`}</span>
            <span className="hidden sm:inline">Built with</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 inline shrink-0" />
            <span className="hidden sm:inline">{isTamil ? "விவசாயிகளுக்காக." : "for Indian Farmers."}</span>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap justify-center sm:justify-end">
            <Link
              href="/about"
              aria-label="View Terms and Conditions"
              className="hover:text-emerald-700 dark:hover:text-emerald-300 text-slate-600 dark:text-slate-300 font-medium transition-colors focus-visible:outline-hidden focus-visible:underline"
            >
              {isTamil ? "விதிமுறைகள்" : "Terms"}
            </Link>
            <span className="text-slate-300 dark:text-emerald-900">•</span>
            <Link
              href="/privacy-policy"
              aria-label="View Privacy Policy"
              className="hover:text-emerald-700 dark:hover:text-emerald-300 text-slate-600 dark:text-slate-300 font-medium transition-colors focus-visible:outline-hidden focus-visible:underline"
            >
              {isTamil ? "தனியுரிமை" : "Privacy"}
            </Link>
            <span className="text-slate-300 dark:text-emerald-900">•</span>
            <Link
              href="/contact"
              aria-label="Contact Customer Support"
              className="hover:text-emerald-700 dark:hover:text-emerald-300 text-slate-600 dark:text-slate-300 font-medium transition-colors focus-visible:outline-hidden focus-visible:underline"
            >
              {isTamil ? "தொடர்பு" : "Contact"}
            </Link>
            <span className="text-slate-300 dark:text-emerald-900">•</span>

            {/* Language Toggle */}
            <button
              type="button"
              onClick={() => setLanguage(isTamil ? "en" : "ta")}
              aria-label={isTamil ? "Switch language to English" : "தமிழுக்கு மாற்றவும்"}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 dark:bg-emerald-950/80 dark:hover:bg-emerald-850 dark:border-emerald-600/50 dark:text-emerald-200 font-semibold text-xs transition-all active:scale-95 cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <Languages className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>{isTamil ? "English" : "தமிழ்"}</span>
            </button>

            {/* Theme Toggle (Light / Dark) */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
              title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-800 dark:bg-emerald-950/80 dark:hover:bg-emerald-850 dark:border-emerald-600/50 dark:text-emerald-200 font-semibold text-xs transition-all active:scale-95 cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              {theme === "dark" ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-emerald-700 fill-emerald-700" />
                  <span>Dark</span>
                </>
              )}
            </button>

            {/* Scroll Back to Top */}
            <button
              type="button"
              onClick={handleScrollToTop}
              aria-label="Scroll back to top of the page"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white dark:bg-emerald-500 dark:hover:bg-emerald-400 dark:text-slate-950 font-bold text-xs transition-all active:scale-95 cursor-pointer shadow-xs focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white"
            >
              <ArrowUp className="w-3.5 h-3.5" />
              <span>{isTamil ? "மேலே" : "Top"}</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
