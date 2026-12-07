"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { apiRequest, api } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth-context";
import {
  BookOpen,
  Calendar,
  Clock,
  Users,
  IndianRupee,
  Plus,
  Trash2,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  CloudSun,
  Droplets,
  Sprout,
  Bug,
  Sparkles,
  X,
  FileText,
  MapPin,
  TrendingUp,
} from "lucide-react";

interface DiaryEntry {
  id: number;
  user_id: number;
  farm_id?: number | null;
  plot_id?: number | null;
  activity_date?: string;
  entry_date?: string;
  category: string;
  title: string;
  crop_name?: string | null;
  hours_spent: number;
  labour_count?: number;
  labor_count?: number;
  labour_cost?: number;
  labor_cost?: number;
  inputs_cost?: number;
  weather_condition?: string | null;
  weather_conditions?: string | null;
  notes?: string | null;
  photo_url?: string | null;
  tags?: string[] | null;
  created_at: string;
}

interface FarmOption {
  id: number;
  name: string;
}

const CATEGORIES = [
  { id: "all", label_en: "All Logs", label_ta: "அனைத்து பதிவுகள்", color: "bg-slate-500" },
  { id: "irrigation", label_en: "Irrigation", label_ta: "பாசனம்", color: "bg-blue-600", icon: Droplets },
  { id: "fertilizer", label_en: "Fertilizer", label_ta: "உரமிடுதல்", color: "bg-amber-600", icon: Sprout },
  { id: "pest_disease", label_en: "Pest & Disease", label_ta: "பூச்சி & நோய்", color: "bg-rose-600", icon: Bug },
  { id: "weeding", label_en: "Weeding", label_ta: "களை எடுத்தல்", color: "bg-emerald-600", icon: Sprout },
  { id: "harvest", label_en: "Harvesting", label_ta: "அறுவடை", color: "bg-purple-600", icon: TrendingUp },
  { id: "land_prep", label_en: "Land Prep", label_ta: "நிலத்தயாரிப்பு", color: "bg-yellow-700", icon: MapPin },
  { id: "labour", label_en: "General Labour", label_ta: "பண்ணை கூலி", color: "bg-indigo-600", icon: Users },
  { id: "general", label_en: "General", label_ta: "பொது", color: "bg-slate-600", icon: BookOpen },
];

export default function FarmDiaryPage() {
  const { language, t } = useI18n();
  const { user } = useAuth();
  const isTamil = language === "ta";

  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [farms, setFarms] = useState<FarmOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFarmFilter, setSelectedFarmFilter] = useState<string>("all");

  // Log Activity Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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
    loadDiaryEntries();
    loadFarms();
  }, []);

  const loadDiaryEntries = async () => {
    try {
      const data = await apiRequest<DiaryEntry[]>("/api/v1/diary");
      setEntries(Array.isArray(data) ? data : []);
    } catch (err) {
      console.warn("Failed to load diary entries", err);
      setEntries([]);
    } finally {
      setLoading(false);
    }
  };

  const loadFarms = async () => {
    try {
      const data = await apiRequest<FarmOption[]>("/api/v1/farms");
      setFarms(Array.isArray(data) ? data : []);
    } catch (err) {
      console.warn("Failed to load farms", err);
      setFarms([]);
    }
  };

  const handleCreateEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) {
      setErrorMsg(isTamil ? "செயல்பாட்டின் தலைப்பை உள்ளிடவும்" : "Please enter an activity title");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    const tagList = formTags
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    const payload = {
      activity_date: formDate,
      entry_date: formDate,
      category: formCategory,
      title: formTitle.trim(),
      crop_name: formCrop.trim() || undefined,
      farm_id: formFarmId ? parseInt(formFarmId, 10) : undefined,
      hours_spent: Number(formHours) || 0,
      labour_count: Number(formLaborCount) || 0,
      labor_count: Number(formLaborCount) || 0,
      labour_cost: Number(formLaborCost) || 0,
      labor_cost: Number(formLaborCost) || 0,
      inputs_cost: Number(formInputsCost) || 0,
      weather_condition: formWeather.trim() || "sunny",
      weather_conditions: formWeather.trim() || undefined,
      notes: formNotes.trim() || "Field work recorded",
      tags: tagList.length > 0 ? tagList : undefined,
    };

    try {
      const created = await api.post<DiaryEntry>("/api/v1/diary", payload);
      setEntries((prev) => [created, ...prev]);
      setModalOpen(false);
      // Reset form
      setFormTitle("");
      setFormCrop("");
      setFormHours(2);
      setFormLaborCount(1);
      setFormLaborCost(0);
      setFormInputsCost(0);
      setFormNotes("");
      setFormTags("");
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to save diary entry");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteEntry = async (id: number) => {
    if (!window.confirm(isTamil ? "இந்த பதிவை நீக்க விரும்புகிறீர்களா?" : "Delete this diary record?")) {
      return;
    }
    try {
      await api.delete(`/api/v1/diary/${id}`);
      setEntries((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      console.error("Delete failed", err);
    }
  };

  // Filtered entries
  const filteredEntries = entries.filter((item) => {
    const matchesCat = activeCategory === "all" || item.category === activeCategory;
    const matchesFarm =
      selectedFarmFilter === "all" ||
      (selectedFarmFilter === "unassigned" ? !item.farm_id : item.farm_id === parseInt(selectedFarmFilter, 10));
    const matchesSearch =
      searchQuery === "" ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.crop_name && item.crop_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.notes && item.notes.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesCat && matchesFarm && matchesSearch;
  });

  // Aggregations
  const totalHours = entries.reduce((acc, curr) => acc + (curr.hours_spent || 0), 0);
  const totalLaborCost = entries.reduce((acc, curr) => acc + (curr.labor_cost ?? curr.labour_cost ?? 0), 0);
  const totalInputsCost = entries.reduce((acc, curr) => acc + (curr.inputs_cost || 0), 0);

  const formatINR = (val: number | string | undefined | null) => {
    if (val === undefined || val === null || val === "") return "0";
    const num = typeof val === "number" ? val : parseFloat(String(val));
    return isNaN(num) ? "0" : num.toLocaleString("en-IN");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-7xl mx-auto pb-12">
        {/* Top Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-emerald-900 to-teal-900 text-white p-6 rounded-2xl shadow-lg border border-emerald-800/40">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-emerald-300" />
                {isTamil ? "தினசரி பண்ணை குறிப்பேடு" : "Daily Farm Logbook"}
              </span>
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500/20 border border-blue-400/30 text-blue-200">
                {entries.length} {isTamil ? "பதிவுகள்" : "Records"}
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              {isTamil ? "பண்ணை செயல்பாடுகள் நாட்குறிப்பு" : "Farmer's Daily Diary"}
            </h1>
            <p className="text-emerald-100/80 text-sm mt-1 max-w-2xl leading-relaxed">
              {isTamil
                ? "பாசனம், உரம், பூச்சி தாக்குதல் மற்றும் தொழிலாளர் செலவுகளை துல்லியமாக பதிவு செய்து கணக்குகளை பராமரிக்கவும்."
                : "Track daily field operations, labor hours, fertilizer applications, and agrometeorological observations in real time."}
            </p>
          </div>

          <Link
            href="/diary/new"
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold text-sm shadow-md transition-all active:scale-95 shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            {isTamil ? "புதிய குறிப்பு சேர்" : "Log Daily Activity"}
          </Link>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4.5 rounded-2xl bg-white dark:bg-[var(--surface)] border border-slate-200 dark:border-[var(--border)] shadow-xs hover:border-[#00F5A0]/40 transition-all group">
            <div className="flex items-center justify-between text-slate-500 dark:text-emerald-400/80 text-xs font-semibold mb-1">
              <span>{isTamil ? "மொத்த பதிவுகள்" : "Total Logged Entries"}</span>
              <BookOpen className="w-4.5 h-4.5 text-emerald-600 dark:text-[#00F5A0] group-hover:scale-110 transition-transform" />
            </div>
            <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-[#00F5A0] tracking-tight">{entries.length}</p>
            <p className="text-[11px] text-slate-500 dark:text-[#9DB4A6] mt-1 font-medium">
              {isTamil ? "அனைத்து களப்பணிகள்" : "Across all registered plots"}
            </p>
          </div>

          <div className="p-4.5 rounded-2xl bg-white dark:bg-[var(--surface)] border border-slate-200 dark:border-[var(--border)] shadow-xs hover:border-[#22D3EE]/40 transition-all group">
            <div className="flex items-center justify-between text-slate-500 dark:text-[#22D3EE]/80 text-xs font-semibold mb-1">
              <span>{isTamil ? "கள உழைப்பு நேரம்" : "Field Work Hours"}</span>
              <Clock className="w-4.5 h-4.5 text-sky-600 dark:text-[#22D3EE] group-hover:scale-110 transition-transform" />
            </div>
            <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-[#22D3EE] tracking-tight">{totalHours.toFixed(1)} hrs</p>
            <p className="text-[11px] text-slate-500 dark:text-[#9DB4A6] mt-1 font-medium">
              {isTamil ? "மொத்த ஆட்கள் உழைப்பு" : "Cumulative operational time"}
            </p>
          </div>

          <div className="p-4.5 rounded-2xl bg-white dark:bg-[var(--surface)] border border-slate-200 dark:border-[var(--border)] shadow-xs hover:border-[#FFB703]/40 transition-all group">
            <div className="flex items-center justify-between text-slate-500 dark:text-[#FFB703]/80 text-xs font-semibold mb-1">
              <span>{isTamil ? "கூலிச் செலவு" : "Labor Expenses"}</span>
              <Users className="w-4.5 h-4.5 text-amber-600 dark:text-[#FFB703] group-hover:scale-110 transition-transform" />
            </div>
            <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-[#FFB703] tracking-tight">₹{formatINR(totalLaborCost)}</p>
            <p className="text-[11px] text-slate-500 dark:text-[#9DB4A6] mt-1 font-medium">
              {isTamil ? "பண்ணை வேலையாட்கள் ஊதியம்" : "Farm workers wage payout"}
            </p>
          </div>

          <div className="p-4.5 rounded-2xl bg-white dark:bg-[var(--surface)] border border-slate-200 dark:border-[var(--border)] shadow-xs hover:border-[#A855F7]/40 transition-all group">
            <div className="flex items-center justify-between text-slate-500 dark:text-[#A855F7]/80 text-xs font-semibold mb-1">
              <span>{isTamil ? "உள்ளீடுகள் செலவு" : "Inputs & Fertilizer Cost"}</span>
              <IndianRupee className="w-4.5 h-4.5 text-purple-600 dark:text-[#A855F7] group-hover:scale-110 transition-transform" />
            </div>
            <p className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-[#A855F7] tracking-tight">₹{formatINR(totalInputsCost)}</p>
            <p className="text-[11px] text-slate-500 dark:text-[#9DB4A6] mt-1 font-medium">
              {isTamil ? "உரம், விதை, மருந்துகள்" : "Seeds, chemicals & bio-inputs"}
            </p>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="p-4.5 rounded-2xl bg-white dark:bg-[var(--surface)] border border-slate-200 dark:border-[var(--border)] shadow-xs space-y-3.5">
          <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
            {/* Search */}
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-emerald-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isTamil ? "தேடு (பயிர், தலைப்பு, குறிப்பு)..." : "Search diary (crop, task, notes)..."}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-emerald-100 text-sm border border-slate-200 dark:border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/30 focus:border-[#00F5A0]"
              />
            </div>

            {/* Farm filter */}
            <div className="flex items-center gap-2 w-full md:w-auto">
              <span className="text-xs font-semibold text-slate-500 dark:text-[#00F5A0] shrink-0">
                {isTamil ? "பண்ணை:" : "Farm:"}
              </span>
              <select
                value={selectedFarmFilter}
                onChange={(e) => setSelectedFarmFilter(e.target.value)}
                className="w-full md:w-56 px-3.5 py-2.5 rounded-xl bg-white dark:bg-[var(--surface-muted)] text-slate-900 dark:text-emerald-100 text-sm border border-slate-200 dark:border-[var(--border)] focus:ring-2 focus:ring-[#00F5A0]/30 focus:border-[#00F5A0] font-medium"
              >
                <option value="all">{isTamil ? "அனைத்து பண்ணைகளும்" : "All Farms"}</option>
                {farms.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Category Tabs */}
          <div
            className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar text-xs"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-3.5 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 ${
                    active
                      ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-950/40 font-bold border border-emerald-400/40"
                      : "bg-slate-100 dark:bg-[var(--surface-muted)] text-slate-600 dark:text-emerald-200/80 hover:bg-slate-200 dark:hover:bg-[var(--surface-elevated)] border border-transparent dark:border-[var(--border)] hover:border-[#00F5A0]/20"
                  }`}
                >
                  {cat.icon && <cat.icon className="w-3.5 h-3.5" />}
                  {isTamil ? cat.label_ta : cat.label_en}
                </button>
              );
            })}
          </div>
        </div>

        {/* Diary Entries List */}
        {loading ? (
          <div className="p-12 text-center text-slate-500 dark:text-slate-400 bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-xs">
            <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-sm font-medium">{isTamil ? "பதிவுகள் ஏற்றப்படுகின்றன..." : "Loading diary entries..."}</p>
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="p-12 text-center bg-white dark:bg-[var(--surface)] rounded-2xl border border-dashed border-slate-300 dark:border-[var(--border)] shadow-xs">
            <BookOpen className="w-12 h-12 text-slate-400 dark:text-emerald-500/40 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {isTamil ? "பதிவுகள் எதுவும் கிடைக்கவில்லை" : "No Diary Records Found"}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
              {isTamil
                ? "இன்று செய்த பாசனம், உரமிடுதல் அல்லது வயல் உழைப்பை பதிவு செய்து எதிர்கால சாகுபடிக்கு வழிகாட்டியாக பயன்படுத்துங்கள்."
                : "Start logging your daily farm activities, fertilizer applications, and irrigation events to maintain clean digital records."}
            </p>
            <Link
              href="/diary/new"
              className="mt-4 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              {isTamil ? "முதல் குறிப்பை சேர்" : "Log First Activity"}
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredEntries.map((item) => {
              const catMeta = CATEGORIES.find((c) => c.id === item.category) || CATEGORIES[CATEGORIES.length - 1];
              const CatIcon = catMeta.icon || BookOpen;

              return (
                <div
                  key={item.id}
                  className="p-5 rounded-2xl bg-white dark:bg-[var(--surface)] border border-slate-200 dark:border-[var(--border)] hover:border-emerald-500/50 dark:hover:border-[#00F5A0]/40 transition-all shadow-xs hover:-translate-y-0.5 group"
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                      <div className={`p-2.5 rounded-xl ${catMeta.color} text-white shrink-0 mt-0.5 shadow-xs`}>
                        <CatIcon className="w-5 h-5" />
                      </div>

                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-[#00F5A0] transition-colors">{item.title}</h3>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[11px] font-bold text-white uppercase tracking-wider ${catMeta.color}`}
                          >
                            {isTamil ? catMeta.label_ta : catMeta.label_en}
                          </span>
                          {item.crop_name && (
                            <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                              🌱 {item.crop_name}
                            </span>
                          )}
                        </div>

                        {item.notes && (
                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
                            {item.notes}
                          </p>
                        )}

                        {/* Tags */}
                        {item.tags && item.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1.5">
                            {item.tags.map((tag, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-[var(--surface-muted)] text-slate-600 dark:text-emerald-300 border border-transparent dark:border-[var(--border)]"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex md:flex-col items-end justify-between md:justify-start gap-2 text-right shrink-0">
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{item.entry_date || item.activity_date}</span>
                      </div>
                      {(item.weather_conditions || item.weather_condition) && (
                        <div className="flex items-center gap-1 text-[11px] text-amber-700 dark:text-amber-400 font-medium">
                          <CloudSun className="w-3.5 h-3.5" />
                          <span>{item.weather_conditions || item.weather_condition}</span>
                        </div>
                      )}
                      <button
                        onClick={() => handleDeleteEntry(item.id)}
                        className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors p-1"
                        title={isTamil ? "நீக்கு" : "Delete record"}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Operational Metrics Bar */}
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-[var(--border)] grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div>
                      <span className="text-slate-400 dark:text-slate-400 text-[11px] block">{isTamil ? "நேரம்" : "Duration"}</span>
                      <span className="font-semibold text-slate-700 dark:text-[#22D3EE]">
                        {item.hours_spent || 0} {isTamil ? "மணி" : "hours"}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 dark:text-slate-400 text-[11px] block">{isTamil ? "வேலையாட்கள்" : "Workers"}</span>
                      <span className="font-semibold text-slate-700 dark:text-[#00F5A0]">
                        {item.labor_count ?? item.labour_count ?? 0} {isTamil ? "நபர்கள்" : "labourers"}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 dark:text-slate-400 text-[11px] block">{isTamil ? "கூலி" : "Labour Cost"}</span>
                      <span className="font-semibold text-slate-900 dark:text-[#FFB703]">
                        ₹{formatINR(item.labor_cost ?? item.labour_cost)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 dark:text-slate-400 text-[11px] block">{isTamil ? "உள்ளீடு செலவு" : "Inputs Cost"}</span>
                      <span className="font-semibold text-slate-900 dark:text-[#A855F7]">
                        ₹{formatINR(item.inputs_cost)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Modal: Log Activity */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <div className="bg-white dark:bg-[var(--surface)] rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 dark:border-[var(--border)] max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-[var(--border)]">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-emerald-600 dark:text-[#00F5A0]" />
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    {isTamil ? "புதிய களப்பணி பதிவு" : "Log Farm Activity"}
                  </h2>
                </div>
                <button
                  onClick={() => setModalOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {errorMsg && (
                <div className="mt-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleCreateEntry} className="mt-4 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-emerald-200 mb-1">
                      {isTamil ? "தேதி" : "Activity Date"} *
                    </label>
                    <input
                      type="date"
                      required
                      value={formDate}
                      onChange={(e) => setFormDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white text-sm border border-slate-200 dark:border-[var(--border)] focus:ring-2 focus:ring-[#00F5A0]/40 focus:border-[#00F5A0]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-emerald-200 mb-1">
                      {isTamil ? "வகை" : "Category"} *
                    </label>
                    <select
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white text-sm border border-slate-200 dark:border-[var(--border)] focus:ring-2 focus:ring-[#00F5A0]/40 focus:border-[#00F5A0]"
                    >
                      {CATEGORIES.filter((c) => c.id !== "all").map((c) => (
                        <option key={c.id} value={c.id}>
                          {isTamil ? c.label_ta : c.label_en}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-emerald-200 mb-1">
                    {isTamil ? "செயல்பாட்டின் தலைப்பு" : "Activity Title"} *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={
                      isTamil
                        ? "எ.கா: சொட்டுநீர் மூலம் யூரியா கரைசல் பாய்ச்சுதல்"
                        : "e.g., Drip fertigation with 19:19:19 & bio-fertilizer"
                    }
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white text-sm border border-slate-200 dark:border-[var(--border)] focus:ring-2 focus:ring-[#00F5A0]/40 focus:border-[#00F5A0]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-emerald-200 mb-1">
                      {isTamil ? "பயிர் பெயர்" : "Crop Name"}
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Paddy (Ponni), Tomato, Cotton"
                      value={formCrop}
                      onChange={(e) => setFormCrop(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white text-sm border border-slate-200 dark:border-[var(--border)] focus:ring-2 focus:ring-[#00F5A0]/40 focus:border-[#00F5A0]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-emerald-200 mb-1">
                      {isTamil ? "பண்ணை (தேர்வு)" : "Associated Farm (Optional)"}
                    </label>
                    <select
                      value={formFarmId}
                      onChange={(e) => setFormFarmId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white text-sm border border-slate-200 dark:border-[var(--border)] focus:ring-2 focus:ring-[#00F5A0]/40 focus:border-[#00F5A0]"
                    >
                      <option value="">{isTamil ? "பொது / தேர்வு செய்யவில்லை" : "None / General"}</option>
                      {farms.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Labor and costs */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 dark:bg-[var(--surface-muted)] p-3.5 rounded-xl border border-slate-200 dark:border-[var(--border)]">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-emerald-200 mb-1">
                      {isTamil ? "நேரம் (மணி)" : "Hours"}
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={formHours}
                      onChange={(e) => setFormHours(parseFloat(e.target.value) || 0)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[var(--surface)] text-slate-900 dark:text-white text-xs border border-slate-200 dark:border-[var(--border)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-emerald-200 mb-1">
                      {isTamil ? "ஆட்கள்" : "Laborers"}
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formLaborCount}
                      onChange={(e) => setFormLaborCount(parseInt(e.target.value, 10) || 0)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[var(--surface)] text-slate-900 dark:text-white text-xs border border-slate-200 dark:border-[var(--border)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-emerald-200 mb-1">
                      {isTamil ? "கூலி (₹)" : "Labor ₹"}
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formLaborCost}
                      onChange={(e) => setFormLaborCost(parseFloat(e.target.value) || 0)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[var(--surface)] text-slate-900 dark:text-white text-xs border border-slate-200 dark:border-[var(--border)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-emerald-200 mb-1">
                      {isTamil ? "உள்ளீடு (₹)" : "Inputs ₹"}
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formInputsCost}
                      onChange={(e) => setFormInputsCost(parseFloat(e.target.value) || 0)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[var(--surface)] text-slate-900 dark:text-white text-xs border border-slate-200 dark:border-[var(--border)]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-emerald-200 mb-1">
                      {isTamil ? "வானிலை நிலை" : "Weather Condition"}
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Sunny 34°C, Cloudy with light showers"
                      value={formWeather}
                      onChange={(e) => setFormWeather(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white text-sm border border-slate-200 dark:border-[var(--border)] focus:ring-2 focus:ring-[#00F5A0]/40 focus:border-[#00F5A0]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-emerald-200 mb-1">
                      {isTamil ? "குறிச்சொற்கள் (கமாவால் பிரிக்கவும்)" : "Tags (comma-separated)"}
                    </label>
                    <input
                      type="text"
                      placeholder="drip, urea, weed-control"
                      value={formTags}
                      onChange={(e) => setFormTags(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white text-sm border border-slate-200 dark:border-[var(--border)] focus:ring-2 focus:ring-[#00F5A0]/40 focus:border-[#00F5A0]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-emerald-200 mb-1">
                    {isTamil ? "களக் குறிப்புகள் & அவதானிப்புகள்" : "Field Observations & Notes"}
                  </label>
                  <textarea
                    rows={3}
                    placeholder={
                      isTamil
                        ? "இன்று கண்ட பூச்சி தாக்குதல்கள், பயிர் வளர்ச்சி நிலைகள் மற்றும் மேலாண்மை குறிப்புகள்..."
                        : "Record observations regarding crop canopy, moisture retention, weed emergence..."
                    }
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white text-sm border border-slate-200 dark:border-[var(--border)] focus:ring-2 focus:ring-[#00F5A0]/40 focus:border-[#00F5A0]"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 dark:border-[var(--border)]">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[var(--surface-muted)] text-sm font-semibold transition-colors"
                  >
                    {isTamil ? "ரத்து செய்" : "Cancel"}
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold shadow-md transition-all disabled:opacity-50 flex items-center gap-1.5"
                  >
                    {submitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>{isTamil ? "சேமிக்கிறது..." : "Saving..."}</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{isTamil ? "பதிவை சேமி" : "Save Record"}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

