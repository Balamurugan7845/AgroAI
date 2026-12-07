"use client";

import React from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useI18n } from "@/lib/i18n";
import {
  Sprout,
  BrainCircuit,
  Activity,
  Droplets,
  TrendingUp,
  Landmark,
  FolderLock,
  BotMessageSquare,
  Satellite,
  Compass,
  Layers,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";

export default function FeaturesPage() {
  const { language } = useI18n();
  const isTamil = language === "ta";

  const featureList = [
    {
      icon: Sprout,
      title: "AI Crop Recommendation",
      titleTa: "AI பயிர் தேர்வுப் பரிந்துரை",
      desc: "Calibrated Random Forest multi-class ensemble predicting the optimal crops based on NPK, pH, and historical rainfall.",
      descTa: "மண் வளம் (NPK), அமிலத்தன்மை (pH) மற்றும் பருவ மழைக்கு ஏற்ற உகந்த பயிர்களை துல்லியமாக கணிக்கும் AI மாதிரி.",
      badge: isTamil ? "100% அறிவியல் சான்று" : "100% Calibrated",
      href: "/crop-recommendation",
    },
    {
      icon: Activity,
      title: "Plant Disease Detection",
      titleTa: "இலை நோய் கண்டறிதல்",
      desc: "Computer vision image analysis isolating necrotic lesions with HSV contour detection and verified TNAU treatment protocols.",
      descTa: "புகைப்படம் மூலம் பயிர் இலை நோய்களை கண்டறிந்து TNAU வழிகாட்டுதல்படியான பூச்சி மேலாண்மை தீர்வுகள்.",
      badge: isTamil ? "கணினி பார்வை AI" : "OpenCV Pathology",
      href: "/disease-detection",
    },
    {
      icon: TrendingUp,
      title: "Tamil Nadu Yield Regressor",
      titleTa: "விளைச்சல் & அறுவடை கணிப்பு",
      desc: "Regional ensemble regressor predicting harvest quintals across 12 agro-districts with calibrated prediction intervals.",
      descTa: "தமிழ்நாட்டின் 12 வேளாண் மண்டலங்களுக்கான அறுவடை மகசூலை துல்லியமாக கணிக்கும் Regressor மாதிரி.",
      badge: "R² = 0.9895",
      href: "/yield-prediction",
    },
    {
      icon: Droplets,
      title: "Precision Water Management",
      titleTa: "AWD துல்லிய பாசன நீர் மேலாண்மை",
      desc: "Calculates daily crop evapotranspiration (ETc = Kc × ETo) and delivers automated AWD irrigation schedules.",
      descTa: "FAO-56 வழிமுறைப்படி தினசரி பயிர் நீர் தேவையை கணக்கிட்டு AWD சொட்டுநீர் பாசன அட்டவணையை அமைக்கிறது.",
      badge: isTamil ? "AWD & சொட்டுநீர்" : "AWD & Drip",
      href: "/water-management",
    },
    {
      icon: TrendingUp,
      title: "Market Intelligence (AGMARKNET)",
      titleTa: "மண்டி சந்தை விலை நிலவரம்",
      desc: "Official mandi modal, minimum, and maximum prices synced across Tamil Nadu regulated agricultural markets.",
      descTa: "தமிழ்நாடு ஒழுங்குமுறை விற்பனைக் கூடங்களின் அதிகாரப்பூர்வ நேரடி மண்டி விளைபொருள் விலைகள்.",
      badge: isTamil ? "நேரடி மண்டி விலை" : "Official Mandi Data",
      href: "/market",
    },
    {
      icon: Landmark,
      title: "Government Schemes Directory",
      titleTa: "அரசு வேளாண் திட்டங்கள் கையேடு",
      desc: "Directory of 12+ verified central and state subsidies (PM-KISAN, Kuruvai package) with rule-based eligibility checks.",
      descTa: "12+ மத்திய, மாநில அரசு மானிய திட்டங்கள் (PM-KISAN, குறுவை தொகுப்பு) மற்றும் தகுதி சரிபார்ப்பு வசதி.",
      badge: isTamil ? "அங்கீகரிக்கப்பட்டவை" : "Verified Schemes",
      href: "/schemes",
    },
    {
      icon: FolderLock,
      title: "Secure Farmer Document Vault",
      titleTa: "பாதுகாப்பான உழவர் ஆவணப் பெட்டகம்",
      desc: "Private encrypted cloud storage for Patta, Chitta, Adangal, Aadhaar, and Soil Health Cards with OCR matching.",
      descTa: "பட்டா, சிட்டா, அடங்கல், ஆதார் மற்றும் மண் வள அட்டைகளுக்கான உயர் பாதுகாப்பு மறைகுறியாக்கப்பட்ட கிளவுட் பெட்டகம்.",
      badge: isTamil ? "பாதுகாக்கப்பட்ட Vault" : "Encrypted Vault",
      href: "/documents",
    },
    {
      icon: BotMessageSquare,
      title: "AI Agriculture Assistant",
      titleTa: "இருமொழி வேளாண் குரல் AI",
      desc: "Domain RAG assistant responding in Tamil and English to voice and text inquiries with cited agronomic guidance.",
      descTa: "தமிழ் மற்றும் ஆங்கிலத்தில் குரல் & எழுத்து வடிவில் உழவர் கேள்விகளுக்கு பதிலளிக்கும் AI ஆலோசகர்.",
      badge: isTamil ? "தமிழ் & English AI" : "Tamil & English RAG",
      href: "/assistant",
    },
    {
      icon: Satellite,
      title: "Copernicus Satellite NDVI",
      titleTa: "செயற்கைக்கோள் பயிர் கண்காணிப்பு",
      desc: "10-meter ground resolution Sentinel-2 multi-spectral canopy vigor and soil moisture telemetry every 5 days.",
      descTa: "Sentinel-2 செயற்கைக்கோள் மூலம் 5 நாட்களுக்கு ஒருமுறை பயிர் பசுமை குறியீடு (NDVI) மற்றும் ஈரப்பதம் பகுப்பாய்வு.",
      badge: "ESA Sentinel-2",
      href: "/satellite-monitoring",
    },
  ];

  return (
    <DashboardLayout requireAuth={false} showSidebar={false}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-12">
        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto pt-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#168653]/10 text-[#168653] dark:text-[#86B94A] text-xs font-bold mb-4">
            <BrainCircuit className="w-4 h-4" />
            {isTamil ? "முழுமையான நவீன வேளாண் தொழில்நுட்ப தளம்" : "Complete Enterprise AgriTech SaaS Platform"}
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[var(--text-primary)] tracking-tight leading-tight">
            {isTamil
              ? "நவீன இந்திய உழவர்களுக்கான அறிவார்ந்த சிறப்பம்சங்கள்"
              : "Intelligent Features Engineered for the Modern Indian Farmer"}
          </h1>
          <p className="text-base text-[var(--text-secondary)] mt-4 leading-relaxed">
            {isTamil
              ? "மண் பரிசோதனை முதல் AI நோய் கண்டறிதல், செயற்கைக்கோள் கண்காணிப்பு மற்றும் நேரடி மண்டி விலை வரை — AgroAI விவசாயிகளுக்கு நம்பகமான அறிவியல் முடிவுகளை வழங்குகிறது."
              : "From precision soil tests to AI disease pathology, satellite vegetation telemetry, and direct mandi spot pricing — AgroAI equips farmers and agronomists with trustworthy, data-driven decisions."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
            <Link
              href="/register"
              className="px-6 py-3 rounded-xl bg-[#168653] hover:bg-[#123B2A] text-white font-bold text-sm shadow-md transition-colors flex items-center gap-2"
            >
              <span>{isTamil ? "இலவசமாக தொடங்கவும்" : "Get Started Free"}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/dashboard"
              className="px-6 py-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-muted)] text-[var(--text-primary)] font-bold text-sm transition-colors"
            >
              {isTamil ? "மாதிரி பலகையை பார்க்க" : "Explore Live Demo"}
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featureList.map((feat, i) => {
            const Icon = feat.icon;
            return (
              <div
                key={i}
                className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] hover:border-[#168653]/40 transition-all shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-[#168653]/15 text-[#168653] flex items-center justify-center">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-[var(--surface-muted)] text-[10px] font-bold text-[var(--text-secondary)] border border-[var(--border)]">
                      {feat.badge}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">
                    {isTamil ? feat.titleTa : feat.title}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {isTamil ? feat.descTa : feat.desc}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[var(--border)]">
                  <Link
                    href={feat.href}
                    className="text-xs font-bold text-[#168653] dark:text-[#86B94A] hover:underline flex items-center gap-1.5"
                  >
                    <span>{isTamil ? "பிரிவை திறக்கவும்" : "Open Module"}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
}
