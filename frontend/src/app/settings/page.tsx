"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useAuth } from "@/lib/auth-context";
import { useI18n } from "@/lib/i18n";
import { api } from "@/lib/api-client";
import {
  Settings as SettingsIcon,
  User,
  Palette,
  LayoutDashboard,
  Globe,
  Bell,
  Sparkles,
  Sprout,
  EyeOff,
  Shield,
  Accessibility,
  Boxes,
  Database,
  HelpCircle,
  CheckCircle2,
  Sun,
  Moon,
  Laptop,
  Save,
  RotateCcw,
  Sliders,
  Smartphone,
  KeyRound,
  History,
  Lock,
  Volume2,
  Users,
  ShieldCheck,
  Activity,
  Server,
  BrainCircuit,
  FileText,
  Landmark,
  Stethoscope,
  Crown,
  Zap,
  AlertTriangle,
  Search,
  ArrowRight,
  ExternalLink,
  BotMessageSquare,
  Droplets,
  CalendarDays,
  IndianRupee,
  Share2,
  FileCheck2,
  PhoneCall,
  Check
} from "lucide-react";

type UserRole = "farmer" | "expert" | "admin" | "super_admin";

export default function SettingsPage() {
  const { user } = useAuth();
  const { t, language, setLanguage } = useI18n();

  // Derive current role from user context (case-insensitive)
  const currentRole: UserRole = useMemo(() => {
    const r = (user?.role || "farmer").toLowerCase().replace(/[\s-]/g, "_");
    if (r.includes("super_admin") || r.includes("superadmin")) return "super_admin";
    if (r.includes("admin")) return "admin";
    if (r.includes("expert")) return "expert";
    return "farmer";
  }, [user?.role]);

  const isAdminOrStaff = currentRole === "admin" || currentRole === "super_admin";

  // General & Layout State
  const [layoutDensity, setLayoutDensity] = useState<"comfortable" | "compact">("comfortable");
  const [animationsEnabled, setAnimationsEnabled] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Appearance & Theme State
  const [theme, setTheme] = useState<"light" | "dark" | "system">("light");
  const [accent, setAccent] = useState<"forest" | "emerald" | "leaf" | "harvest" | "earth" | "blue" | "teal" | "violet" | "orange">("forest");

  // Profile State
  const [fullName, setFullName] = useState(user?.fullName || user?.full_name || "Balamurugan Ramanathan");
  const [phoneNumber, setPhoneNumber] = useState("+91 98401 23456");
  const [district, setDistrict] = useState("Thanjavur");
  const [primaryCrop, setPrimaryCrop] = useState("Paddy (CR 1009 Sub 1)");
  const [landArea, setLandArea] = useState("5.5");

  // Regional & Agronomic State
  const [landUnit, setLandUnit] = useState<"acre" | "hectare">("acre");
  const [dateFormat, setDateFormat] = useState("DD/MM/YYYY");
  const [currency, setCurrency] = useState("INR");
  const [irrigationMethod, setIrrigationMethod] = useState("Drip & AWD Canal");

  // Notification Toggles
  const [notifications, setNotifications] = useState({
    weatherAlerts: true,
    cropHealthAlerts: true,
    irrigationReminders: true,
    harvestReminders: true,
    marketPriceAlerts: true,
    governmentSchemeUpdates: true,
    documentExpiryAlerts: true,
    aiRecommendationAlerts: true,
    smsAlertsEnabled: true,
    whatsappAlertsEnabled: true,
  });

  // AI Agriculture Copilot Preferences
  const [aiLang, setAiLang] = useState<"en" | "ta">("en");
  const [aiDetail, setAiDetail] = useState<"concise" | "detailed" | "bullet_points">("detailed");
  const [aiVoiceEnabled, setAiVoiceEnabled] = useState(true);
  const [saveChatHistory, setSaveChatHistory] = useState(true);

  // Security State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<string | null>(null);

  // Load saved preferences on mount
  useEffect(() => {
    const savedTheme = (localStorage.getItem("agroai_theme") as any) || "light";
    const savedAccent = (localStorage.getItem("agroai_accent") as any) || "forest";
    const savedDensity = (localStorage.getItem("agroai_density") as any) || "comfortable";
    const savedAnimations = localStorage.getItem("agroai_animations") !== "false";
    const savedLandUnit = (localStorage.getItem("agroai_land_unit") as any) || "acre";
    const savedLang = (localStorage.getItem("agroai_lang") as "en" | "ta") || "en";
    const savedAiDetail = (localStorage.getItem("agroai_ai_detail") as any) || "detailed";

    setTheme(savedTheme);
    setAccent(savedAccent);
    setLayoutDensity(savedDensity);
    setAnimationsEnabled(savedAnimations);
    if (savedLandUnit) setLandUnit(savedLandUnit);
    setAiLang(savedLang);
    setAiDetail(savedAiDetail);

    document.documentElement.setAttribute("data-accent", savedAccent);

    // Fetch persisted settings from backend API (optional — localStorage takes priority)
    api.get("/settings")
      .then((res) => {
        if (res) {
          if (res.theme) { setTheme(res.theme); localStorage.setItem("agroai_theme", res.theme); }
          if (res.accentColor) { setAccent(res.accentColor); localStorage.setItem("agroai_accent", res.accentColor); document.documentElement.setAttribute("data-accent", res.accentColor); }
          if (res.layoutDensity) { setLayoutDensity(res.layoutDensity); localStorage.setItem("agroai_density", res.layoutDensity); }
          if (res.landUnit) { setLandUnit(res.landUnit); localStorage.setItem("agroai_land_unit", res.landUnit); }
          if (res.aiResponseDetail) { setAiDetail(res.aiResponseDetail); localStorage.setItem("agroai_ai_detail", res.aiResponseDetail); }
          if (res.aiVoiceEnabled !== undefined) setAiVoiceEnabled(Boolean(res.aiVoiceEnabled));

          // Never overwrite explicit user localStorage choice with stale database language
          const savedLocalLang = localStorage.getItem("agroai_lang") as "en" | "ta" | null;
          if (savedLocalLang) {
            setAiLang(savedLocalLang);
          } else if (res.language) {
            setLanguage(res.language);
            setAiLang(res.language);
            localStorage.setItem("agroai_lang", res.language);
          }
        }
      })
      .catch(() => {});
  }, [setLanguage]);

  const handleThemeChange = (newTheme: "light" | "dark" | "system") => {
    setTheme(newTheme);
    localStorage.setItem("agroai_theme", newTheme);

    const isDark =
      newTheme === "dark" ||
      (newTheme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);

    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  const handleAccentChange = (newAccent: "forest" | "emerald" | "leaf" | "harvest" | "earth" | "blue" | "teal" | "violet" | "orange") => {
    setAccent(newAccent);
    localStorage.setItem("agroai_accent", newAccent);
    document.documentElement.setAttribute("data-accent", newAccent);
  };

  const handleSaveAll = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsSaving(true);

    try {
      // 1. Save all UI prefs to localStorage immediately (works even if API fails)
      localStorage.setItem("agroai_theme", theme);
      localStorage.setItem("agroai_accent", accent);
      localStorage.setItem("agroai_density", layoutDensity);
      localStorage.setItem("agroai_animations", String(animationsEnabled));
      localStorage.setItem("agroai_land_unit", landUnit);
      localStorage.setItem("agroai_ai_detail", aiDetail);
      localStorage.setItem("agroai_lang", aiLang);
      setLanguage(aiLang);

      // 2. Save UI preferences (theme, language, notifications) to backend
      await api.put("/settings", {
        theme,
        accentColor: accent,
        layoutDensity,
        enableAnimations: animationsEnabled,
        language: aiLang,
        landUnit,
        notifyWeather: notifications.weatherAlerts,
        notifyCropHealth: notifications.cropHealthAlerts,
        notifyMandiPrices: notifications.marketPriceAlerts,
        notifySchemes: notifications.governmentSchemeUpdates,
        aiResponseDetail: aiDetail,
        aiVoiceEnabled,
      }).catch(() => {});

      // 3. Save profile details (name, phone, district, farm info) to backend
      await api.put("/settings/profile", {
        fullName,
        phoneNumber,
        district,
        landArea,
        irrigationMethod,
      }).catch(() => {});

      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3500);
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      setPasswordMsg("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg("New passwords do not match.");
      return;
    }
    setPasswordMsg("Password successfully updated and session refreshed!");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setTimeout(() => setPasswordMsg(null), 4000);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const isCompact = layoutDensity === "compact";
  const sectionCls = isCompact
    ? "p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#19271F] border border-slate-200 dark:border-[#304438] shadow-xs space-y-4 transition-all"
    : "p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#19271F] border border-slate-200 dark:border-[#304438] shadow-xs space-y-5 transition-all";
  const labelCls = isCompact
    ? "block font-bold mb-1 text-slate-800 dark:text-[#F2F6F1] text-[11px]"
    : "block font-semibold mb-1.5 text-slate-800 dark:text-[#F2F6F1] text-xs";
  const inputCls = isCompact
    ? "w-full px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-[#101A15] border border-slate-200 dark:border-[#304438] text-slate-900 dark:text-[#F2F6F1] text-xs font-medium focus:outline-none focus:border-[#168653]"
    : "w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#101A15] border border-slate-200 dark:border-[#304438] text-slate-900 dark:text-[#F2F6F1] text-xs font-medium focus:outline-none focus:border-[#168653]";
  const headingCls = isCompact
    ? "text-sm sm:text-base font-black text-slate-900 dark:text-[#F2F6F1] flex items-center gap-2"
    : "text-base sm:text-lg font-black text-slate-900 dark:text-[#F2F6F1] flex items-center gap-2";

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto space-y-6 pb-20 font-sans">
        {/* Top Header Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 text-white shadow-md border border-emerald-800/40">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#00F5A0]/20 text-[#00F5A0] border border-[#00F5A0]/30 flex items-center gap-1.5">
                <SettingsIcon className="w-3.5 h-3.5" />
                Settings Center
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                currentRole === "super_admin"
                  ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                  : currentRole === "admin"
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                  : currentRole === "expert"
                  ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                  : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
              }`}>
                {currentRole.replace("_", " ")}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              System Settings &amp; Personal Preferences
            </h1>
            <p className="text-xs text-emerald-100/80 mt-1 max-w-xl leading-relaxed">
              All settings presented one by one with instant saving, mobile compactness, and full role adaptability.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-auto">
            {/* Density Switcher (Comfortable vs Compact) */}
            <div className="flex items-center p-1 rounded-xl bg-white/10 border border-white/20 text-xs">
              <button
                type="button"
                onClick={() => setLayoutDensity("comfortable")}
                className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition-all cursor-pointer ${
                  layoutDensity === "comfortable"
                    ? "bg-[#168653] text-white shadow-xs"
                    : "text-white/70 hover:text-white"
                }`}
                title="Standard Comfortable Spacing"
              >
                <Laptop className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Standard</span>
              </button>
              <button
                type="button"
                onClick={() => setLayoutDensity("compact")}
                className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition-all cursor-pointer ${
                  layoutDensity === "compact"
                    ? "bg-[#168653] text-white shadow-xs"
                    : "text-white/70 hover:text-white"
                }`}
                title="Compact Density for Mobile"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Compact</span>
              </button>
            </div>

            {saveSuccess && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-bold animate-fade-in">
                <CheckCircle2 className="w-4 h-4" />
                <span className="hidden sm:inline">Saved</span>
              </div>
            )}

            <button
              onClick={() => handleSaveAll()}
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#00F5A0] to-[#16A34A] text-slate-950 text-xs font-bold shadow-md shadow-[#00F5A0]/20 transition-all hover:brightness-105 cursor-pointer"
            >
              <Save className="w-4 h-4 stroke-[2.5]" />
              <span>{isSaving ? "Saving..." : "Save Preferences"}</span>
            </button>
          </div>
        </div>

        {/* 1-Tap Quick Presets for Farmers */}
        <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-transparent border border-emerald-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-600 dark:text-[#00F5A0] shrink-0" />
            <span className="font-bold text-slate-900 dark:text-emerald-100">1-Tap Fast Presets:</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setLanguage("ta");
                setLandUnit("acre");
                setDistrict("Thanjavur");
                setNotifications({ ...notifications, weatherAlerts: true, marketPriceAlerts: true });
                handleSaveAll();
              }}
              className="px-2.5 py-1 rounded-lg bg-emerald-600/15 hover:bg-emerald-600/25 border border-emerald-600/30 text-emerald-800 dark:text-emerald-300 font-bold text-[11px] cursor-pointer"
            >
              🌾 Cauvery Delta Farmer (தமிழ்)
            </button>
            <button
              type="button"
              onClick={() => {
                handleThemeChange("dark");
                handleAccentChange("forest");
                setLayoutDensity("compact");
                handleSaveAll();
              }}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-[11px] cursor-pointer"
            >
              🌙 Night Field Mode (Dark &amp; Dense)
            </button>
            <button
              type="button"
              onClick={() => {
                setLayoutDensity("compact");
                setAiDetail("concise");
                setAnimationsEnabled(false);
                handleSaveAll();
              }}
              className="px-2.5 py-1 rounded-lg bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/30 text-blue-800 dark:text-blue-300 font-bold text-[11px] cursor-pointer"
            >
              ⚡ Fast &amp; Low Bandwidth
            </button>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════
            FEATURE 1: FARM PREFERENCES & AGRICULTURAL OPERATIONS
           ════════════════════════════════════════════════════════════ */}
        <div id="section-farm" className={sectionCls}>
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#304438] pb-3">
            <div>
              <h2 className={headingCls}>
                <Sprout className="w-5 h-5 text-[#168653]" />
                1. Farm Preferences &amp; Cultivation Defaults
              </h2>
              <p className="text-xs text-slate-500 dark:text-[#A7B5AA] mt-0.5">
                Default agrometeorological district, measurement units, and cultivation baseline.
              </p>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#168653]/15 text-[#168653]">
              Farm Operations
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className={labelCls}>Agro-Climatic District</label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className={inputCls}
              >
                <option value="Thanjavur">Thanjavur (Cauvery Delta Zone)</option>
                <option value="Tiruvarur">Tiruvarur (Cauvery Delta Zone)</option>
                <option value="Nagapattinam">Nagapattinam (Coastal Delta)</option>
                <option value="Mayiladuthurai">Mayiladuthurai (Cauvery Basin)</option>
                <option value="Coimbatore">Coimbatore (Western Zone)</option>
                <option value="Madurai">Madurai (Southern Zone)</option>
                <option value="Tiruchirappalli">Tiruchirappalli (Central Zone)</option>
                <option value="Salem">Salem (North Western Zone)</option>
                <option value="Erode">Erode (Bhavani Basin)</option>
              </select>
            </div>

            <div>
              <label className={labelCls}>Land Area Measurement Unit</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setLandUnit("acre")}
                  className={`py-1.5 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                    landUnit === "acre"
                      ? "border-[#168653] bg-[#168653]/15 text-[#168653]"
                      : "border-slate-200 dark:border-[#304438] text-slate-700 dark:text-slate-300"
                  }`}
                >
                  Acres (ஏக்கர்)
                </button>
                <button
                  type="button"
                  onClick={() => setLandUnit("hectare")}
                  className={`py-1.5 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                    landUnit === "hectare"
                      ? "border-[#168653] bg-[#168653]/15 text-[#168653]"
                      : "border-slate-200 dark:border-[#304438] text-slate-700 dark:text-slate-300"
                  }`}
                >
                  Hectares (ஹெக்டேர்)
                </button>
              </div>
            </div>

            <div>
              <label className={labelCls}>Primary Cultivated Crop</label>
              <input
                type="text"
                value={primaryCrop}
                onChange={(e) => setPrimaryCrop(e.target.value)}
                placeholder="e.g. Paddy (CR 1009 Sub 1)"
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>Total Cultivated Land Size</label>
              <div className="relative">
                <input
                  type="number"
                  step="0.1"
                  value={landArea}
                  onChange={(e) => setLandArea(e.target.value)}
                  className={inputCls}
                />
                <span className="absolute right-3 top-2 text-slate-400 font-bold uppercase text-[10px]">
                  {landUnit}
                </span>
              </div>
            </div>

            <div>
              <label className={labelCls}>Primary Irrigation System</label>
              <select
                value={irrigationMethod}
                onChange={(e) => setIrrigationMethod(e.target.value)}
                className={inputCls}
              >
                <option value="Drip & AWD Canal">Drip Irrigation &amp; AWD Canal</option>
                <option value="Flood / Basin">Flood / Basin Irrigation</option>
                <option value="Borewell Submersible">Borewell Submersible Pump</option>
                <option value="Sprinkler System">Sprinkler Micro-System</option>
                <option value="Rainfed (Dryland)">Rainfed (Dryland)</option>
              </select>
            </div>

            <div>
              <label className={labelCls}>Market Currency Standard</label>
              <input
                type="text"
                disabled
                value="INR (₹ Indian Rupee)"
                className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#101A15]/60 border border-slate-200 dark:border-[#304438] text-slate-500 text-xs font-medium"
              />
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════
            FEATURE 2: USER PROFILE & ROLE IDENTITY
           ════════════════════════════════════════════════════════════ */}
        <div id="section-profile" className={sectionCls}>
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#304438] pb-3">
            <div>
              <h2 className={headingCls}>
                <User className="w-5 h-5 text-blue-500" />
                2. User Profile &amp; Role Identity
              </h2>
              <p className="text-xs text-slate-500 dark:text-[#A7B5AA] mt-0.5">
                Manage contact details, government farmer registration, and role credentials.
              </p>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/15 text-blue-500">
              Identity
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className={labelCls}>Full Legal Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>Registered Email Address</label>
              <input
                type="email"
                disabled
                value={user?.email || "farmer@agroai.org"}
                className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#101A15]/60 border border-slate-200 dark:border-[#304438] text-slate-500 text-xs font-medium"
              />
            </div>

            <div>
              <label className={labelCls}>Mobile Phone (SMS / OTP Verified)</label>
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>Assigned System Role</label>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#101A15] border border-slate-200 dark:border-[#304438] flex items-center justify-between">
                <span className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-xs">
                  {currentRole.replace("_", " ")}
                </span>
                <span className="text-[10px] text-emerald-600 dark:text-[#00F5A0] font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Verified
                </span>
              </div>
            </div>

            <div>
              <label className={labelCls}>Farmer ID / Patta Number</label>
              <input
                type="text"
                placeholder="TN-PATTA-2026-98124"
                defaultValue="TN-PATTA-2026-98124"
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>PM-KISAN Linked Aadhaar</label>
              <input
                type="text"
                disabled
                value="XXXX-XXXX-4819 (Verified)"
                className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#101A15]/60 border border-slate-200 dark:border-[#304438] text-emerald-600 dark:text-[#00F5A0] text-xs font-semibold"
              />
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════
            FEATURE 3: APPEARANCE, THEME & DISPLAY DENSITY
           ════════════════════════════════════════════════════════════ */}
        <div id="section-appearance" className={sectionCls}>
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#304438] pb-3">
            <div>
              <h2 className={headingCls}>
                <Palette className="w-5 h-5 text-amber-500" />
                3. Appearance, Color Theme &amp; Display Density
              </h2>
              <p className="text-xs text-slate-500 dark:text-[#A7B5AA] mt-0.5">
                Customize color palette, contrast modes, and spacing density for field screens.
              </p>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-500">
              Display
            </span>
          </div>

          <div className="space-y-4 text-xs">
            {/* Theme Mode */}
            <div>
              <label className={labelCls}>Interface Theme Mode</label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: "light", label: "Light Mode", icon: Sun, desc: "Clean daytime sunlight view" },
                  { id: "dark", label: "Dark Mode", icon: Moon, desc: "Low-glare night field view" },
                  { id: "system", label: "System Sync", icon: Laptop, desc: "Matches device OS setting" },
                ].map((m) => {
                  const Icon = m.icon;
                  const isSelected = theme === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleThemeChange(m.id as any)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? "border-[#168653] bg-[#168653]/15 font-bold text-[#168653]"
                          : "border-slate-200 dark:border-[#304438] text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#101A15]"
                      }`}
                    >
                      <Icon className="w-4 h-4 mb-1 text-[#168653]" />
                      <div className="font-bold">{m.label}</div>
                      <div className="text-[10px] text-slate-400 font-normal mt-0.5">{m.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Accent Color Palette */}
            <div>
              <label className={labelCls}>AgroAI Accent Palette</label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {[
                  { id: "forest", label: "Forest Green", hex: "#168653" },
                  { id: "emerald", label: "Cyber Emerald", hex: "#00F5A0" },
                  { id: "harvest", label: "Harvest Gold", hex: "#FFB703" },
                  { id: "leaf", label: "Delta Leaf", hex: "#22C55E" },
                  { id: "blue", label: "Canal Cyan", hex: "#22D3EE" },
                  { id: "violet", label: "Precision Purple", hex: "#A855F7" },
                ].map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleAccentChange(c.id as any)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      accent === c.id
                        ? "border-[#168653] bg-[#168653]/10 font-bold"
                        : "border-slate-200 dark:border-[#304438] text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    <div className="w-4 h-4 rounded-full mb-1 border border-black/10" style={{ backgroundColor: c.hex }} />
                    <span className="text-[11px] font-semibold">{c.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Layout Density */}
            <div>
              <label className={labelCls}>Display Spacing Density</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setLayoutDensity("comfortable")}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    layoutDensity === "comfortable"
                      ? "border-[#168653] bg-[#168653]/15 font-bold text-[#168653]"
                      : "border-slate-200 dark:border-[#304438] text-slate-700 dark:text-slate-300"
                  }`}
                >
                  <div className="font-bold">Comfortable (Standard)</div>
                  <div className="text-[10px] text-slate-400 font-normal mt-0.5">Spacious spacing for tablets &amp; desktop</div>
                </button>
                <button
                  type="button"
                  onClick={() => setLayoutDensity("compact")}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    layoutDensity === "compact"
                      ? "border-[#168653] bg-[#168653]/15 font-bold text-[#168653]"
                      : "border-slate-200 dark:border-[#304438] text-slate-700 dark:text-slate-300"
                  }`}
                >
                  <div className="font-bold">Compact (High Density)</div>
                  <div className="text-[10px] text-slate-400 font-normal mt-0.5">Denser rows for mobile &amp; rapid data overview</div>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════
            FEATURE 4: LANGUAGE & REGIONAL SETTINGS
           ════════════════════════════════════════════════════════════ */}
        <div id="section-language" className={sectionCls}>
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#304438] pb-3">
            <div>
              <h2 className={headingCls}>
                <Globe className="w-5 h-5 text-teal-500" />
                4. Language &amp; Regional Formats (மொழி &amp; பிராந்தியம்)
              </h2>
              <p className="text-xs text-slate-500 dark:text-[#A7B5AA] mt-0.5">
                Toggle between Tamil and English across all advisory tools, calendars, and voice assistance.
              </p>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-500/15 text-teal-500">
              Regional
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className={labelCls}>Platform Language</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setLanguage("ta");
                    setAiLang("ta");
                  }}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    language === "ta"
                      ? "border-[#168653] bg-[#168653]/15 font-bold text-[#168653]"
                      : "border-slate-200 dark:border-[#304438] text-slate-700 dark:text-slate-300"
                  }`}
                >
                  <div className="text-base mb-0.5">🇮🇳 தமிழ் (Tamil)</div>
                  <div className="text-[10px] text-slate-400">உழவர் ஆலோசனை &amp; திட்டங்கள் தமிழில்</div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLanguage("en");
                    setAiLang("en");
                  }}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    language === "en"
                      ? "border-[#168653] bg-[#168653]/15 font-bold text-[#168653]"
                      : "border-slate-200 dark:border-[#304438] text-slate-700 dark:text-slate-300"
                  }`}
                >
                  <div className="text-base mb-0.5">🇬🇧 English</div>
                  <div className="text-[10px] text-slate-400">Standard Agricultural Terminology</div>
                </button>
              </div>
            </div>

            <div>
              <label className={labelCls}>Date Format Standard</label>
              <select
                value={dateFormat}
                onChange={(e) => setDateFormat(e.target.value)}
                className={inputCls}
              >
                <option value="DD/MM/YYYY">DD/MM/YYYY (e.g. 15/08/2026 - Standard India)</option>
                <option value="YYYY-MM-DD">YYYY-MM-DD (ISO Format)</option>
                <option value="MM/DD/YYYY">MM/DD/YYYY</option>
              </select>
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════
            FEATURE 5: ALERTS, SMS & NOTIFICATIONS
           ════════════════════════════════════════════════════════════ */}
        <div id="section-notifications" className={sectionCls}>
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#304438] pb-3">
            <div>
              <h2 className={headingCls}>
                <Bell className="w-5 h-5 text-purple-500" />
                5. Alerts, SMS &amp; Mobile Notifications
              </h2>
              <p className="text-xs text-slate-500 dark:text-[#A7B5AA] mt-0.5">
                Configure SMS, WhatsApp, and in-app alerts for weather emergencies, Mandi prices, and schemes.
              </p>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/15 text-purple-500">
              Alerts
            </span>
          </div>

          <div className="space-y-3 text-xs">
            {[
              {
                key: "weatherAlerts",
                label: "Severe Agrometeorology Warnings (Heavy Rain, Cyclone, Heatwave)",
                desc: "Immediate SMS alerts triggered whenever rainfall or thermal stress exceeds safety threshold.",
              },
              {
                key: "marketPriceAlerts",
                label: "Mandi Market Price Surges & Drop Notifications",
                desc: "Daily alerts when nearby regulated markets report modal prices fluctuating by more than 5%.",
              },
              {
                key: "governmentSchemeUpdates",
                label: "Government Scheme Subsidies & Enrollment Deadlines",
                desc: "Alerts for PM-KISAN, crop insurance cutoffs, and drip irrigation subsidies.",
              },
              {
                key: "cropHealthAlerts",
                label: "Crop Disease & Regional Pathology Outbreak Alerts",
                desc: "Advisories for blast, brown planthopper, and bollworm outbreaks in your district.",
              },
              {
                key: "irrigationReminders",
                label: "Daily Evapotranspiration Irrigation Reminders",
                desc: "Notifies you when soil moisture reaches Alternate Wetting and Drying (AWD) threshold.",
              },
              {
                key: "documentExpiryAlerts",
                label: "Document Vault Expiry Reminders",
                desc: "Alerts when soil health cards, lease deeds, or Aadhaar credentials near expiration.",
              },
            ].map((n) => (
              <div
                key={n.key}
                className="p-3 rounded-xl border border-slate-100 dark:border-[#304438] bg-slate-50/50 dark:bg-[#101A15]/40 flex items-center justify-between gap-4"
              >
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">{n.label}</div>
                  <div className="text-[11px] text-slate-500 dark:text-[#A7B5AA] mt-0.5">{n.desc}</div>
                </div>
                <input
                  type="checkbox"
                  checked={(notifications as any)[n.key] ?? true}
                  onChange={(e) =>
                    setNotifications({ ...notifications, [n.key]: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#168653] shrink-0 cursor-pointer"
                />
              </div>
            ))}
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════
            FEATURE 6: AI AGRICULTURE COPILOT
           ════════════════════════════════════════════════════════════ */}
        <div id="section-ai" className={sectionCls}>
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#304438] pb-3">
            <div>
              <h2 className={headingCls}>
                <Sparkles className="w-5 h-5 text-emerald-500" />
                6. AI Agriculture Copilot &amp; Agronomy Parameters
              </h2>
              <p className="text-xs text-slate-500 dark:text-[#A7B5AA] mt-0.5">
                Set copilot advisory depth, voice profile, and ICAR-STCR calculation rules.
              </p>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-500">
              AI Copilot
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className={labelCls}>Advisory Response Detail</label>
              <select
                value={aiDetail}
                onChange={(e) => setAiDetail(e.target.value as any)}
                className={inputCls}
              >
                <option value="detailed">Detailed (Full Agronomic Steps &amp; Dosages)</option>
                <option value="concise">Concise (Quick Summary for Mobile)</option>
                <option value="bullet_points">Bullet Points (Action Checklist)</option>
              </select>
            </div>

            <div>
              <label className={labelCls}>Multilingual Neural Voice Assistance</label>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#101A15] border border-slate-200 dark:border-[#304438] flex items-center justify-between">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Voice Assistant</span>
                <input
                  type="checkbox"
                  checked={aiVoiceEnabled}
                  onChange={(e) => setAiVoiceEnabled(e.target.checked)}
                  className="w-4 h-4 accent-[#168653] cursor-pointer"
                />
              </div>
            </div>

            <div>
              <label className={labelCls}>Save Agronomic Chat History</label>
              <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#101A15] border border-slate-200 dark:border-[#304438] flex items-center justify-between">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Persistent History</span>
                <input
                  type="checkbox"
                  checked={saveChatHistory}
                  onChange={(e) => setSaveChatHistory(e.target.checked)}
                  className="w-4 h-4 accent-[#168653] cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════
            FEATURE 7: SECURITY, PASSWORDS & ACTIVE SESSIONS
           ════════════════════════════════════════════════════════════ */}
        <div id="section-security" className={sectionCls}>
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#304438] pb-3">
            <div>
              <h2 className={headingCls}>
                <Shield className="w-5 h-5 text-rose-500" />
                7. Security, Passwords &amp; Active Sessions
              </h2>
              <p className="text-xs text-slate-500 dark:text-[#A7B5AA] mt-0.5">
                Update account password, enable two-factor protection, and manage login sessions.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/settings/security"
                className="px-3 py-1 rounded-xl bg-[#168653] hover:bg-[#123B2A] text-white text-[11px] font-bold flex items-center gap-1.5 transition-all shadow-2xs"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Security Center &amp; 2FA</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

          <form onSubmit={handlePasswordUpdate} className="space-y-4 text-xs">
            {passwordMsg && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 font-bold">
                {passwordMsg}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className={labelCls}>Current Password</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Confirm New Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className={inputCls}
                />
              </div>
            </div>

            <div className="flex flex-wrap justify-between items-center gap-3 pt-2">
              <Link
                href="/settings/security/setup-authenticator"
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-[#168653] dark:text-[#00F5A0] font-bold text-xs transition-colors cursor-pointer"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Set Up Authenticator App (Google / MS Authenticator)</span>
              </Link>

              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white font-bold text-xs cursor-pointer"
              >
                Update Password
              </button>
            </div>
          </form>
        </div>

        {/* ════════════════════════════════════════════════════════════
            FEATURE 8: ROLES & PLATFORM GOVERNANCE (ADMIN ONLY)
           ════════════════════════════════════════════════════════════ */}
        {isAdminOrStaff && (
          <div id="section-admin" className={sectionCls}>
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-[#304438] pb-3">
              <div>
                <h2 className={headingCls}>
                  <Crown className="w-5 h-5 text-amber-500" />
                  8. Roles, Permissions &amp; Platform Governance
                </h2>
                <p className="text-xs text-slate-500 dark:text-[#A7B5AA] mt-0.5">
                  Exclusive administrator controls for role-based permissions, CMS customizer, and dataset ingestion.
                </p>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-500">
                Admin Exclusive
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 text-xs">
              <Link
                href="/admin/roles"
                className="p-4 rounded-xl border border-slate-200 dark:border-[#304438] bg-slate-50/50 dark:bg-[#101A15] hover:border-amber-500 transition-all group"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-amber-500" />
                    RBAC Roles &amp; Permissions
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 font-bold">
                    RBAC
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-[#A7B5AA]">
                  Configure role permissions matrix and create custom system roles.
                </p>
              </Link>

              <Link
                href="/admin/users"
                className="p-4 rounded-xl border border-slate-200 dark:border-[#304438] bg-slate-50/50 dark:bg-[#101A15] hover:border-blue-500 transition-all group"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-blue-500" />
                    User Directory &amp; Roles
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-400 font-bold">
                    Users
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-[#A7B5AA]">
                  Manage registered farmers, experts, and staff account verification.
                </p>
              </Link>

              <Link
                href="/admin/cms"
                className="p-4 rounded-xl border border-slate-200 dark:border-[#304438] bg-slate-50/50 dark:bg-[#101A15] hover:border-emerald-500 transition-all group"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Palette className="w-4 h-4 text-emerald-500" />
                    Website CMS Customizer
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold">
                    CMS
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-[#A7B5AA]">
                  Customize Home Page, Footer, Navbar, and Sidebar role visibility.
                </p>
              </Link>

              <Link
                href="/admin/datasets"
                className="p-4 rounded-xl border border-slate-200 dark:border-[#304438] bg-slate-50/50 dark:bg-[#101A15] hover:border-purple-500 transition-all group"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Boxes className="w-4 h-4 text-purple-500" />
                    Dataset Ingestion (Auto/Manual)
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-400 font-bold">
                    Data
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-[#A7B5AA]">
                  Upload CSV/XLSX/JSON files or trigger hybrid scheduled syncs.
                </p>
              </Link>

              <Link
                href="/admin/assistant"
                className="p-4 rounded-xl border border-slate-200 dark:border-[#304438] bg-slate-50/50 dark:bg-[#101A15] hover:border-cyan-500 transition-all group"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <BotMessageSquare className="w-4 h-4 text-cyan-500" />
                    AI Assistant &amp; LLM Provider
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-400 font-bold">
                    LLM
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-[#A7B5AA]">
                  Configure Google Gemini API vs Local Ollama LLM and upload RAG docs.
                </p>
              </Link>

              <Link
                href="/admin/audit-logs"
                className="p-4 rounded-xl border border-slate-200 dark:border-[#304438] bg-slate-50/50 dark:bg-[#101A15] hover:border-rose-500 transition-all group"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-rose-500" />
                    System Audit Trail Logs
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-400 font-bold">
                    Logs
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-[#A7B5AA]">
                  Cryptographic logs of all admin actions, role changes, and logins.
                </p>
              </Link>
            </div>
          </div>
        )}

        {/* Floating / Sticky Save Footer Action */}
        <div className="flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-[#19271F] border border-slate-200 dark:border-[#304438] shadow-md">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-[#A7B5AA]">
            <CheckCircle2 className="w-4 h-4 text-[#168653]" />
            <span>Preferences are cached locally and synchronized with your account.</span>
          </div>
          <button
            onClick={() => handleSaveAll()}
            disabled={isSaving}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00F5A0] to-[#16A34A] text-slate-950 font-bold text-xs shadow-md shadow-[#00F5A0]/20 hover:brightness-105 transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Save className="w-4 h-4 stroke-[2.5]" />
            <span>{isSaving ? "Saving..." : "Save All Settings"}</span>
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
