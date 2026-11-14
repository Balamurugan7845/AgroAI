"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { apiRequest } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n";
import {
  BookOpen,
  ArrowLeft,
  Calendar,
  Clock,
  Users,
  IndianRupee,
  CloudSun,
  Tag,
  FileText,
  Sprout,
  Droplets,
  AlertTriangle,
  CheckCircle2,
  MapPin,
  Save
} from "lucide-react";

interface FarmOption {
  id: number;
  name: string;
  district?: string;
  village?: string;
}

const CATEGORIES = [
  { id: "irrigation", label_en: "Irrigation", label_ta: "பாசனம்", icon: Droplets, color: "text-blue-500 bg-blue-500/10 border-blue-500/30" },
  { id: "fertilizer", label_en: "Fertilizer", label_ta: "உரமிடுதல்", icon: Sprout, color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/30" },
  { id: "pesticide", label_en: "Pesticide & Spraying", label_ta: "பூச்சிக்கொல்லி", icon: Sprout, color: "text-rose-500 bg-rose-500/10 border-rose-500/30" },
  { id: "sowing", label_en: "Sowing / Transplanting", label_ta: "விதைப்பு / நடுவு", icon: Sprout, color: "text-amber-500 bg-amber-500/10 border-amber-500/30" },
  { id: "weeding", label_en: "Weeding", label_ta: "களை எடுத்தல்", icon: Sprout, color: "text-teal-500 bg-teal-500/10 border-teal-500/30" },
  { id: "harvesting", label_en: "Harvesting", label_ta: "அறுவடை", icon: Sprout, color: "text-purple-500 bg-purple-500/10 border-purple-500/30" },
  { id: "scouting", label_en: "Crop Scouting & Inspection", label_ta: "பயிர் ஆய்வு", icon: Sprout, color: "text-indigo-500 bg-indigo-500/10 border-indigo-500/30" },
  { id: "tillage", label_en: "Tillage & Land Prep", label_ta: "உழவு / நில தயாரிப்பு", icon: Sprout, color: "text-orange-500 bg-orange-500/10 border-orange-500/30" },
];

export default function NewDiaryEntryPage() {
  const router = useRouter();
  const { language } = useI18n();
  const isTamil = language === "ta";

  const [farms, setFarms] = useState<FarmOption[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form Fields
  const [formDate, setFormDate] = useState(new Date().toISOString().split("T")[0]);
  const [formCategory, setFormCategory] = useState("irrigation");
  const [formTitle, setFormTitle] = useState("");
  const [formCrop, setFormCrop] = useState("");
  const [formFarmId, setFormFarmId] = useState<string>("");
  const [formHours, setFormHours] = useState<number>(2);
  const [formLaborCount, setFormLaborCount] = useState<number>(1);
  const [formLaborCost, setFormLaborCost] = useState<number>(0);
  const [formInputsCost, setFormInputsCost] = useState<number>(0);
  const [formWeather, setFormWeather] = useState("Sunny 32°C");
  const [formNotes, setFormNotes] = useState("");
  const [formTags, setFormTags] = useState("");

  useEffect(() => {
    async function loadFarms() {
      try {
        const data = await apiRequest<any[]>("/api/v1/farms");
        if (Array.isArray(data)) {
          setFarms(data);
          if (data.length > 0) {
            setFormFarmId(data[0].id.toString());
          }
        }
      } catch {
        // Fallback demo farms
        setFarms([
          { id: 1, name: "Thanjavur Delta Farm A", district: "Thanjavur" },
          { id: 2, name: "Cauvery North Plot", district: "Tiruvarur" }
        ]);
        setFormFarmId("1");
      }
    }
    loadFarms();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) {
      setErrorMsg(isTamil ? "செயல்பாட்டின் தலைப்பை உள்ளிடவும்" : "Please enter an activity title");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const tagList = formTags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const payload = {
      activity_date: formDate,
      entry_date: formDate,
      category: formCategory,
      activityType: formCategory,
      title: formTitle.trim(),
      crop_name: formCrop.trim() || undefined,
      farmId: formFarmId ? parseInt(formFarmId, 10) : undefined,
      farm_id: formFarmId ? parseInt(formFarmId, 10) : undefined,
      hours_spent: Number(formHours) || 0,
      labourHours: Number(formHours) || 0,
      labor_count: Number(formLaborCount) || 0,
      labour_count: Number(formLaborCount) || 0,
      labor_cost: Number(formLaborCost) || 0,
      labour_cost: Number(formLaborCost) || 0,
      inputs_cost: Number(formInputsCost) || 0,
      weather_conditions: formWeather.trim() || undefined,
      weather_condition: formWeather.trim() || "Sunny 32°C",
      notes: formNotes.trim() || "Field work recorded",
      description: formNotes.trim() || "Field work recorded",
      tags: tagList,
    };

    try {
      await apiRequest("/api/v1/diary", {
        method: "POST",
        body: payload,
      });

      setSuccessMsg(isTamil ? "செயல்பாடு வெற்றிகரமாக பதிவு செய்யப்பட்டது!" : "Activity log created successfully!");
      setTimeout(() => {
        router.push("/diary");
      }, 900);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to record farm activity");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6 pb-24">
        {/* Breadcrumb & Navigation */}
        <div className="flex items-center justify-between">
          <Link
            href="/diary"
            className="inline-flex items-center gap-2 text-xs font-bold text-[var(--text-secondary)] hover:text-[#168653] dark:hover:text-[#00F5A0] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isTamil ? "பண்ணை நாட்குறிப்புக்கு திரும்பு" : "Back to Farm Diary"}</span>
          </Link>
          <span className="text-xs px-2.5 py-1 rounded-full bg-[#168653]/15 text-[#168653] dark:text-[#00F5A0] font-bold border border-[#168653]/30">
            {isTamil ? "புதிய பதிவு" : "New Activity Log"}
          </span>
        </div>

        {/* Page Header */}
        <div className="p-6 rounded-3xl bg-gradient-to-br from-[#0F2F1D] via-[#11281E] to-[#0A1A12] border border-[#00F5A0]/25 shadow-xl text-white">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-2xl bg-[#00F5A0]/15 border border-[#00F5A0]/30 flex items-center justify-center text-[#00F5A0]">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight">
                {isTamil ? "தினசரி பண்ணை செயல்பாட்டை பதிவு செய்" : "Log Daily Farm Activity"}
              </h1>
              <p className="text-xs text-emerald-100/70">
                {isTamil
                  ? "விதைப்பு, பாசனம், உரமிடுதல், களையெடுத்தல் மற்றும் செலவு விவரங்களை துல்லியமாக சேமிக்கவும்."
                  : "Record field work, labour hours, input expenditures, and field conditions for seasonal analytics."}
              </p>
            </div>
          </div>
        </div>

        {/* Status Alerts */}
        {errorMsg && (
          <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-2 font-bold animate-pulse">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Form Card */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-md space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
            {/* Left Column: Basic Classification & Details */}
            <div className="space-y-6">
              {/* Section 1: Basic Classification */}
              <div>
                <h2 className="text-sm font-bold text-[var(--text-primary)] mb-3 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#168653] dark:text-[#00F5A0]" />
                  {isTamil ? "1. தேதி & செயல்பாட்டு வகை" : "1. Date & Category"}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5">
                      {isTamil ? "செயல்பாட்டு தேதி *" : "Activity Date *"}
                    </label>
                    <input
                      type="date"
                      required
                      value={formDate}
                      onChange={(e) => setFormDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5">
                      {isTamil ? "பண்ணை தேர்வு" : "Target Farm"}
                    </label>
                    <select
                      value={formFarmId}
                      onChange={(e) => setFormFarmId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
                    >
                      {farms.map((farm) => (
                        <option key={farm.id} value={farm.id}>
                          {farm.name} {farm.district ? `(${farm.district})` : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Category Select Pills */}
                <div className="mt-4">
                  <label className="block text-xs font-bold text-[var(--text-secondary)] mb-2">
                    {isTamil ? "செயல்பாட்டின் வகை *" : "Operation Category *"}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {CATEGORIES.map((cat) => {
                      const Icon = cat.icon;
                      const isSelected = formCategory === cat.id;
                      return (
                        <button
                          type="button"
                          key={cat.id}
                          onClick={() => setFormCategory(cat.id)}
                          className={`p-2 sm:p-2.5 rounded-xl border text-left flex items-center gap-2 transition-all cursor-pointer ${
                            isSelected
                              ? "bg-[#168653] text-white border-[#168653] shadow-md font-bold"
                              : "bg-[var(--surface-muted)] text-[var(--text-primary)] border-[var(--border)] hover:border-[#168653]/50"
                          }`}
                        >
                          <Icon className={`w-3.5 h-3.5 shrink-0 ${isSelected ? "text-white" : "text-[#168653] dark:text-[#00F5A0]"}`} />
                          <div className="min-w-0">
                            <p className="text-xs truncate font-medium">{isTamil ? cat.label_ta : cat.label_en}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="h-px bg-[var(--border)]" />

              {/* Section 2: Activity Details */}
              <div>
                <h2 className="text-sm font-bold text-[var(--text-primary)] mb-3 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#168653] dark:text-[#00F5A0]" />
                  {isTamil ? "2. பயிர் & செயல்பாட்டு விவரங்கள்" : "2. Crop & Operation Details"}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5">
                      {isTamil ? "செயல்பாட்டு தலைப்பு *" : "Activity Title *"}
                    </label>
                    <input
                      type="text"
                      required
                      placeholder={isTamil ? "எ.கா: யூரியா உரம் இடுதல்" : "e.g. Urea Top Dressing"}
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5">
                      {isTamil ? "பயிர் பெயர் & ரகம்" : "Crop Name & Variety"}
                    </label>
                    <input
                      type="text"
                      placeholder={isTamil ? "எ.கா: நெல் (கோ-51)" : "e.g. Paddy (CO-51)"}
                      value={formCrop}
                      onChange={(e) => setFormCrop(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Hours, Expenses & Weather Notes */}
            <div className="space-y-6">
              {/* Section 3: Labour & Expenditure Metrics */}
              <div>
                <h2 className="text-sm font-bold text-[var(--text-primary)] mb-3 flex items-center gap-2">
                  <IndianRupee className="w-4 h-4 text-[#168653] dark:text-[#00F5A0]" />
                  {isTamil ? "3. வேலை நேரம் & செலவுகள்" : "3. Hours & Expenses"}
                </h2>
                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#168653]" />
                      {isTamil ? "நேரம் (மணி)" : "Hours Spent"}
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      value={formHours}
                      onChange={(e) => setFormHours(parseFloat(e.target.value) || 0)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5 flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-[#168653]" />
                      {isTamil ? "ஆட்கள் எண்ணிக்கை" : "Labour Count"}
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formLaborCount}
                      onChange={(e) => setFormLaborCount(parseInt(e.target.value, 10) || 0)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5 flex items-center gap-1">
                      <IndianRupee className="w-3.5 h-3.5 text-[#168653]" />
                      {isTamil ? "கூலி செலவு (₹)" : "Labour Cost (₹)"}
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formLaborCost}
                      onChange={(e) => setFormLaborCost(parseFloat(e.target.value) || 0)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5 flex items-center gap-1">
                      <IndianRupee className="w-3.5 h-3.5 text-[#168653]" />
                      {isTamil ? "உள்ளீட்டு செலவு (₹)" : "Inputs Cost (₹)"}
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formInputsCost}
                      onChange={(e) => setFormInputsCost(parseFloat(e.target.value) || 0)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
                    />
                  </div>
                </div>
              </div>

              <div className="h-px bg-[var(--border)]" />

              {/* Section 4: Weather & Notes */}
              <div>
                <h2 className="text-sm font-bold text-[var(--text-primary)] mb-3 flex items-center gap-2">
                  <CloudSun className="w-4 h-4 text-[#168653] dark:text-[#00F5A0]" />
                  {isTamil ? "4. வானிலை & களக் குறிப்புகள்" : "4. Weather & Field Notes"}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-3">
                  <div>
                    <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5">
                      {isTamil ? "வானிலை நிலை" : "Weather Condition"}
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Sunny 32°C, Light rain"
                      value={formWeather}
                      onChange={(e) => setFormWeather(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5 flex items-center gap-1">
                      <Tag className="w-3.5 h-3.5 text-[#168653]" />
                      {isTamil ? "குறிச்சொற்கள்" : "Tags"}
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. drip, neem-oil, organic"
                      value={formTags}
                      onChange={(e) => setFormTags(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5">
                    {isTamil ? "களக் குறிப்புகள் & அவதானிப்புகள்" : "Field Notes & Observations"}
                  </label>
                  <textarea
                    rows={2}
                    placeholder={isTamil ? "பயிரின் வளர்ச்சி நிலை, பூச்சி தாக்குதல் அறிகுறிகள்..." : "Crop growth observations, soil moisture, fertilizer reaction..."}
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40 resize-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Form Actions (Sticky Bottom Bar) */}
          <div className="pt-4 border-t border-[var(--border)] flex items-center justify-between sm:justify-end gap-3 z-20">
            <Link
              href="/diary"
              className="px-4 sm:px-5 py-2.5 rounded-xl border border-[var(--border)] text-xs font-bold text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] transition-colors cursor-pointer text-center"
            >
              {isTamil ? "ரத்து செய்" : "Cancel"}
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 sm:px-6 py-2.5 rounded-xl bg-[#168653] hover:bg-[#123B2A] text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 active:scale-95"
            >
              <Save className="w-4 h-4" />
              <span>{submitting ? (isTamil ? "சேமிக்கப்படுகிறது..." : "Saving...") : (isTamil ? "பதிவை சேமி" : "Save Activity Log")}</span>
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}

