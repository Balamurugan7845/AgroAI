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
  const isTamil = language === "ta";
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
              {isTamil ? "24x7 உழவர் உதவி மையம் & தொடர்புகள்" : "24x7 Farmer Helpline & Agricultural Directory"}
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              {isTamil ? "வேளாண் துறை தொடர்புகள் & உதவி மையம்" : "Agricultural Support & Contacts"}
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
              {isTamil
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
                {isTamil ? "நாடு தழுவிய இலவச உதவி 24x7" : "Toll-Free Nationwide 24x7"}
              </span>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
                {isTamil ? "கிசான் கால் சென்டர் (KCC)" : "Kisan Call Centre (KCC)"}
              </h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {isTamil
                ? "பயிர் பாதுகாப்பு, பூச்சி மேலாண்மை, மானியங்கள் மற்றும் வானிலை சந்தேகங்களுக்கு வேளாண் விஞ்ஞானிகளிடம் தமிழில் நேரடி ஆலோசனை."
                : "Instant voice advisory in Tamil with agricultural scientists answering crop, pest, weather, and subsidy queries."}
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
                {isTamil ? "தமிழ்நாடு அரசு அதிகாரப்பூர்வ செயலி" : "Govt of Tamil Nadu App"}
              </span>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
                {isTamil ? "உழவன் செயலி" : "Uzhavan Mobile App"}
              </h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {isTamil
                ? "விதை முன்பதிவு, வேளாண் இயந்திர மானியம், பயிர்க் காப்பீடு நிலை மற்றும் சந்தை விலை நிலவரங்களுக்கான அதிகாரப்பூர்வ செயலி."
                : "Official portal to register for seed booking, machinery subsidies, crop insurance claim tracking, and market commodity prices."}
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
                {isTamil ? "வேளாண் ஆராய்ச்சி வழிகாட்டி" : "Agronomic Knowledge Base"}
              </span>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-slate-100">
                {isTamil ? "தமிழ்நாடு வேளாண் பல்கலைக்கழகம் (TNAU)" : "TNAU Extension Portal"}
              </h3>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {isTamil
                ? "கோயம்புத்தூர் வேளாண் பல்கலைக்கழகத்தின் தினசரி வானிலை முன்னறிவிப்பு, இயற்கை இடுபொருட்கள் மற்றும் நோய் கண்டறியும் வழிகாட்டி."
                : "Tamil Nadu Agricultural University Coimbatore research center, daily weather advisories, organic inputs, and diagnostic kits."}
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
                <span>{isTamil ? "வட்டார வேளாண் அலுவலகங்கள்" : "Block Level Field Offices"}</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isTamil
                  ? "நேரடி மானிய சரிபார்ப்பு மற்றும் ஆவண சமர்ப்பிப்பு மையங்கள்."
                  : "In-person subsidy verification and physical document submission locations."}
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                <span className="font-bold text-slate-900 dark:text-slate-100 block">
                  {isTamil
                    ? "வட்டார வேளாண்மை உதவி இயக்குநர் அலுவலகம் (ADA)"
                    : "Office of the Assistant Director of Agriculture (ADA)"}
                </span>
                <p className="text-slate-600 dark:text-slate-400">
                  {isTamil
                    ? "ஒவ்வொரு தாலுகா/வட்டார தலைநகரிலும் இயங்குகிறது. பி.எம்-கிசான் e-KYC சரிபார்ப்பு, உழவர் சந்தை அடையாள அட்டை, மற்றும் இலவச மண் பரிசோதனை."
                    : "Located in every taluk/block headquarters. Handles PM-KISAN physical e-KYC, Uzhavar Sandhai ID cards, and free soil sampling."}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                <span className="font-bold text-slate-900 dark:text-slate-100 block">
                  {isTamil
                    ? "வேளாண் பொறியியல் துறை (AED)"
                    : "Agricultural Engineering Department (AED)"}
                </span>
                <p className="text-slate-600 dark:text-slate-400">
                  {isTamil
                    ? "மாவட்ட உதவி பொறியாளர் அலுவலகங்கள்: 70% சூரிய சக்தி பம்புசெட் ஆய்வு, டிராக்டர் மற்றும் பண்ணை இயந்திர மானியங்கள்."
                    : "District executive engineer offices for 70% Solar Powered Pumpset inspection and farm machinery subsidy disbursement."}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
                <span className="font-bold text-slate-900 dark:text-slate-100 block">
                  {isTamil
                    ? "தோட்டக்கலை & தோட்டப்பயிர்கள் துறை"
                    : "Department of Horticulture & Plantation Crops"}
                </span>
                <p className="text-slate-600 dark:text-slate-400">
                  {isTamil
                    ? "100% சொட்டுநீர் பாசன மானியம், நிழல்வலை குடில், காய்கறி விதை தொகுப்பு மற்றும் பழத்தோட்டம் அமைத்தல் உதவிகள்."
                    : "Subsidies for 100% drip irrigation kits, shade net houses, vegetable seed distribution, and fruit orchard establishment."}
                </p>
              </div>
            </div>
          </div>

          {/* Inquiry / Feedback Form */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Mail className="w-5 h-5 text-emerald-600" />
                <span>{isTamil ? "தொடர்பு & உழவர் கருத்துக்களம்" : "Platform Support & Feedback"}</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isTamil
                  ? "வேளாண் திட்டங்கள் பற்றிய கேள்விகள் அல்லது தளம் குறித்த கருத்துக்கள் உள்ளதா? எங்களை தொடர்பு கொள்ளவும்."
                  : "Have a suggestion, question about an agricultural scheme, or need platform assistance?"}
              </p>
            </div>

            {submitted ? (
              <div className="p-8 text-center bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-800 space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h3 className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                  {isTamil ? "உங்கள் செய்தி பெறப்பட்டது!" : "Message Received!"}
                </h3>
                <p className="text-xs text-emerald-700 dark:text-emerald-300">
                  {isTamil
                    ? "தொடர்புகொண்டமைக்கு நன்றி! எங்கள் வேளாண் ஆலோசனைக் குழு உங்கள் கோரிக்கையை விரைவில் பரிசீலிக்கும்."
                    : "Thank you for reaching out. Our agricultural team will review your inquiry."}
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="mt-3 text-xs font-semibold text-emerald-700 dark:text-emerald-400 underline cursor-pointer"
                >
                  {isTamil ? "மீண்டும் ஒரு செய்தி அனுப்ப" : "Send another message"}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    {isTamil ? "விவசாயி / பயனர் பெயர் *" : "Farmer / User Name *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder={isTamil ? "எ.கா. சு. முருகேசன்" : "e.g. S. Murugesan"}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      {isTamil ? "அலைபேசி எண் *" : "Phone Number *"}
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
                      {isTamil ? "மாவட்டம்" : "District"}
                    </label>
                    <select
                      value={formData.district}
                      onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    >
                      <option value="Thanjavur">{isTamil ? "தஞ்சாவூர்" : "Thanjavur"}</option>
                      <option value="Coimbatore">{isTamil ? "கோயம்புத்தூர்" : "Coimbatore"}</option>
                      <option value="Madurai">{isTamil ? "மதுரை" : "Madurai"}</option>
                      <option value="Tiruchirappalli">{isTamil ? "திருச்சிராப்பள்ளி" : "Tiruchirappalli"}</option>
                      <option value="Salem">{isTamil ? "சேலம்" : "Salem"}</option>
                      <option value="Erode">{isTamil ? "ஈரோடு" : "Erode"}</option>
                      <option value="Tirunelveli">{isTamil ? "திருநெல்வேலி" : "Tirunelveli"}</option>
                      <option value="Other">{isTamil ? "இதர தமிழ்நாடு மாவட்டம்" : "Other Tamil Nadu District"}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    {isTamil ? "விசாரணை பிரிவு" : "Inquiry Category"}
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  >
                    <option value="Scheme Inquiry">{isTamil ? "அரசு நலத்திட்டங்கள் & மானியம்" : "Government Scheme & Subsidies"}</option>
                    <option value="Soil & Fertilizer">{isTamil ? "மண் பரிசோதனை & உரம்" : "Soil Test & Crop Fertilizers"}</option>
                    <option value="Irrigation">{isTamil ? "சொட்டுநீர் & பாசன மேலாண்மை" : "Drip Irrigation & Water Planning"}</option>
                    <option value="Bug Report">{isTamil ? "தொழில்நுட்ப பிழை அறிக்கை" : "Technical Issue / Bug Report"}</option>
                    <option value="Feature Request">{isTamil ? "தள பரிந்துரை & யோசனை" : "Platform Suggestion"}</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    {isTamil ? "உங்கள் செய்தி / கேள்விகள் *" : "Your Message / Question *"}
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder={isTamil ? "உங்கள் பண்ணைக் கேள்விகள் அல்லது கருத்துக்களை இங்கு எழுதவும்..." : "Describe your farm question or feedback here..."}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>{isTamil ? "கருத்தை சமர்ப்பிக்கவும்" : "Submit Inquiry"}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
