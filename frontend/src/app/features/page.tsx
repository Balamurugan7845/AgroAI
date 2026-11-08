"use client";

import React from "react";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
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
  const featureList = [
    {
      icon: Sprout,
      title: "AI Crop Recommendation",
      titleTa: "பயிர் பரிந்துரை",
      desc: "Calibrated Random Forest multi-class ensemble predicting the optimal crops based on NPK, pH, and historical rainfall.",
      badge: "100% Calibrated",
      href: "/crop-recommendation",
    },
    {
      icon: Activity,
      title: "Plant Disease Detection",
      titleTa: "பயிர் நோய் கண்டறிதல்",
      desc: "Computer vision image analysis isolating necrotic lesions with HSV contour detection and verified TNAU treatment protocols.",
      badge: "OpenCV Pathology",
      href: "/disease-detection",
    },
    {
      icon: TrendingUp,
      title: "Tamil Nadu Yield Regressor",
      titleTa: "மகசூல் கணிப்பு",
      desc: "Regional ensemble regressor predicting harvest quintals across 12 agro-districts with calibrated prediction intervals.",
      badge: "R² = 0.9895",
      href: "/yield-prediction",
    },
    {
      icon: Droplets,
      title: "Precision Water Management",
      titleTa: "நீர் மேலாண்மை",
      desc: "Calculates daily crop evapotranspiration (ETc = Kc × ETo) and delivers automated AWD irrigation schedules.",
      badge: "AWD & Drip",
      href: "/water-management",
    },
    {
      icon: TrendingUp,
      title: "Market Intelligence (AGMARKNET)",
      titleTa: "சந்தை விலை நிலவரம்",
      desc: "Official mandi modal, minimum, and maximum prices synced across Tamil Nadu regulated agricultural markets.",
      badge: "Official Mandi Data",
      href: "/market",
    },
    {
      icon: Landmark,
      title: "Government Schemes Directory",
      titleTa: "அரசு மானிய திட்டங்கள்",
      desc: "Directory of 12+ verified central and state subsidies (PM-KISAN, Kuruvai package) with rule-based eligibility checks.",
      badge: "Verified Schemes",
      href: "/schemes",
    },
    {
      icon: FolderLock,
      title: "Secure Farmer Document Vault",
      titleTa: "ஆவண காப்பகம்",
      desc: "Private encrypted cloud storage for Patta, Chitta, Adangal, Aadhaar, and Soil Health Cards with OCR matching.",
      badge: "Encrypted Vault",
      href: "/documents",
    },
    {
      icon: BotMessageSquare,
      title: "AI Agriculture Assistant",
      titleTa: "விவசாய AI உதவியாளர்",
      desc: "Domain RAG assistant responding in Tamil and English to voice and text inquiries with cited agronomic guidance.",
      badge: "Tamil & English RAG",
      href: "/assistant",
    },
    {
      icon: Satellite,
      title: "Copernicus Satellite NDVI",
      titleTa: "செயற்கைக்கோள் கண்காணிப்பு",
      desc: "10-meter ground resolution Sentinel-2 multi-spectral canopy vigor and soil moisture telemetry every 5 days.",
      badge: "ESA Sentinel-2",
      href: "/satellite-monitoring",
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--background)] flex flex-col font-sans text-[var(--text-primary)]">
      <Header />

      <main className="flex-1 max-w-6xl mx-auto px-4 py-12 w-full">
        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#168653]/10 text-[#168653] dark:text-[#86B94A] text-xs font-bold mb-4">
            <BrainCircuit className="w-4 h-4" />
            Complete Enterprise AgriTech SaaS Platform
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[var(--text-primary)] tracking-tight leading-tight">
            Intelligent Features Engineered for the Modern Indian Farmer
          </h1>
          <p className="text-base text-[var(--text-secondary)] mt-4 leading-relaxed">
            From precision soil tests to AI disease pathology, satellite vegetation telemetry, and direct mandi spot pricing — AgroAI equips farmers and agronomists with trustworthy, data-driven decisions.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
            <Link
              href="/register"
              className="px-6 py-3 rounded-xl bg-[#168653] hover:bg-[#123B2A] text-white font-bold text-sm shadow-md transition-colors flex items-center gap-2"
            >
              Get Started Free <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/dashboard"
              className="px-6 py-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-muted)] text-[var(--text-primary)] font-bold text-sm transition-colors"
            >
              Explore Live Demo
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
                  <h3 className="text-lg font-bold text-[var(--text-primary)] mb-0.5">
                    {feat.title}
                  </h3>
                  <div className="text-xs font-semibold text-[#168653] dark:text-[#86B94A] mb-2.5">
                    {feat.titleTa}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {feat.desc}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[var(--border)]">
                  <Link
                    href={feat.href}
                    className="text-xs font-bold text-[#168653] dark:text-[#86B94A] hover:underline flex items-center gap-1.5"
                  >
                    Open Module <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      <Footer />
    </div>
  );
}

