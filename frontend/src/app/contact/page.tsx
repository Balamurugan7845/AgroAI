"use client";

import React, { useState } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useI18n } from "@/lib/i18n";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Building2,
  ExternalLink,
  Send,
  CheckCircle2,
  HelpCircle,
  ShieldCheck,
  Smartphone,
  Globe
} from "lucide-react";

export default function ContactPage() {
  const { language } = useI18n();
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    district: "Thanjavur",
    category: "Scheme Inquiry",
    message: ""
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <DashboardLayout requireAuth={false} showSidebar={false}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-10">
        {/* Header */}
        <div className="rounded-3xl bg-gradient-to-br from-emerald-900 via-teal-950 to-slate-950 text-white p-8 sm:p-10 relative overflow-hidden border border-emerald-800/40 shadow-xl">
          <div className="relative z-10 max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-700/60 border border-emerald-400/30 text-xs font-semibold text-emerald-200">
              <Phone className="w-3.5 h-3.5 text-emerald-300" />
              {language === "ta" ? "24x7 உழவர் உதவி மையம் & தொடர்புகள்" : "24x7 Farmer Helpline & Agricultural Directory"}
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              {language === "ta" ? "வேளாண் துறை தொடர்புகள் & உதவி" : "Agricultural Support & Contacts"}
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
              {language === "ta"
                ? "மத்திய, மாநில அரசு வேளாண் திட்டங்கள், கிசான் கால் சென்டர், உழவன் செயலி மற்றும் உள்ளூர் வேளாண்மை உதவி இயக்குநர் அலுவலக தகவல்கள்."
                : "Official agricultural helplines, Uzhavan App support, TNAU extension centers, and Block Assistant Director of Agriculture contacts across Tamil Nadu."}
            </p>
          </div>
        </div>

        {/* 3 Quick Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Card 1: Kisan Call Centre */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800/50 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-bold">
              <Phone className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block">
                Toll-Free Nationwide 24x7
              </span>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
                Kisan Call Centre (KCC)
              </h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Instant voice advisory in Tamil with agricultural scientists answering crop, pest, weather, and subsidy queries.
            </p>
            <a
              href="tel:18001801551"
              className="inline-flex items-center gap-2 text-sm font-extrabold text-emerald-700 dark:text-emerald-300 hover:underline pt-1"
            >
              <span>1800-180-1551</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Card 2: Uzhavan Mobile App */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-teal-200 dark:border-teal-800/50 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-xl bg-teal-100 dark:bg-teal-950/80 text-teal-700 dark:text-teal-300 flex items-center justify-center font-bold">
              <Smartphone className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400 block">
                Govt of Tamil Nadu App
              </span>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
                Uzhavan (உழவன்) App
              </h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Official portal to register for seed booking, machinery subsidies, crop insurance claim tracking, and market commodity prices.
            </p>
            <a
              href="https://tnagrisnet.tn.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs font-bold text-teal-700 dark:text-teal-300 hover:underline pt-1"
            >
              <span>tnagrisnet.tn.gov.in</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Card 3: TNAU Agritech Portal */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-sky-200 dark:border-sky-800/50 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-xl bg-sky-100 dark:bg-sky-950/80 text-sky-700 dark:text-sky-300 flex items-center justify-center font-bold">
              <Globe className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400 block">
                Agronomic Knowledge Base
              </span>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
                TNAU Extension Portal
              </h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Tamil Nadu Agricultural University Coimbatore research center, daily weather advisories, organic inputs, and diagnostic kits.
            </p>
            <a
              href="https://agritech.tnau.ac.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs font-bold text-sky-700 dark:text-sky-300 hover:underline pt-1"
            >
              <span>agritech.tnau.ac.in</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Directory & Feedback Form */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* District Directory Guide */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-emerald-600" />
                <span>Block Level Field Offices (வேளாண் அலுவலகங்கள்)</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                In-person subsidy verification and physical document submission locations.
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                <span className="font-bold text-slate-900 dark:text-slate-100 block">
                  Office of the Assistant Director of Agriculture (ADA)
                </span>
                <p className="text-slate-600 dark:text-slate-400">
                  Located in every taluk/block headquarters. Handles PM-KISAN physical e-KYC, Uzhavar Sandhai ID cards, and free soil sampling.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                <span className="font-bold text-slate-900 dark:text-slate-100 block">
                  Agricultural Engineering Department (AED / வேளாண் பொறியியல் துறை)
                </span>
                <p className="text-slate-600 dark:text-slate-400">
                  District executive engineer offices for 70% Solar Powered Pumpset inspection and farm machinery subsidy disbursement.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                <span className="font-bold text-slate-900 dark:text-slate-100 block">
                  Horticulture & Plantation Crops Department (தோட்டக்கலை துறை)
                </span>
                <p className="text-slate-600 dark:text-slate-400">
                  Subsidies for 100% drip irrigation kits, shade net houses, vegetable seed distribution, and fruit orchard establishment.
                </p>
              </div>
            </div>
          </div>

          {/* Inquiry / Feedback Form */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Mail className="w-5 h-5 text-emerald-600" />
                <span>Platform Support & Feedback (கருத்துக்களம்)</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Have a suggestion, question about an agricultural scheme, or need platform assistance?
              </p>
            </div>

            {submitted ? (
              <div className="p-8 text-center bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-800 space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h3 className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                  {language === "ta" ? "உங்கள் செய்தி பெறப்பட்டது!" : "Message Received!"}
                </h3>
                <p className="text-xs text-emerald-700 dark:text-emerald-300">
                  Thank you for reaching out. Our agricultural team will review your inquiry.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="mt-3 text-xs font-semibold text-emerald-700 dark:text-emerald-400 underline"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Farmer / User Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. S. Murugesan"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="e.g. 9842100000"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      District (மாவட்டம்)
                    </label>
                    <select
                      value={formData.district}
                      onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    >
                      <option value="Thanjavur">Thanjavur (தஞ்சாவூர்)</option>
                      <option value="Coimbatore">Coimbatore (கோயம்புத்தூர்)</option>
                      <option value="Madurai">Madurai (மதுரை)</option>
                      <option value="Tiruchirappalli">Tiruchirappalli (திருச்சிராப்பள்ளி)</option>
                      <option value="Salem">Salem (சேலம்)</option>
                      <option value="Erode">Erode (ஈரோடு)</option>
                      <option value="Tirunelveli">Tirunelveli (திருநெல்வேலி)</option>
                      <option value="Other">Other Tamil Nadu District</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Inquiry Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  >
                    <option value="Scheme Inquiry">Government Scheme & Subsidies</option>
                    <option value="Soil & Fertilizer">Soil Test & Crop Fertilizers</option>
                    <option value="Irrigation">Drip Irrigation & Water Planning</option>
                    <option value="Bug Report">Technical Issue / Bug Report</option>
                    <option value="Feature Request">Platform Suggestion</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Your Message / Question *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Describe your farm question or feedback here..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Submit Inquiry (சமர்ப்பிக்கவும்)</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
