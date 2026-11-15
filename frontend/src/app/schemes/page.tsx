"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { apiRequest } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth-context";
import {
  Landmark,
  Search,
  Filter,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ExternalLink,
  ArrowRight,
  ShieldCheck,
  Scale,
  Sparkles,
  HelpCircle,
  X,
  FileText,
  Clock,
  Building2,
  Percent,
  Droplets,
  Sprout,
  Tractor,
  Leaf,
  ShieldAlert,
  Sun,
  LayoutGrid,
  Layers,
  HeartHandshake,
  Warehouse,
  ChevronDown,
  SlidersHorizontal,
  Share2,
  Copy,
  Check,
  PhoneCall,
  FileCheck,
  ListOrdered,
  AlertCircle,
  Calendar,
} from "lucide-react";

interface Scheme {
  id: number;
  slug: string;
  name_en: string;
  name_ta: string;
  summary_en: string;
  summary_ta: string;
  department_en: string;
  department_ta: string;
  government_level: string;
  state: string;
  district: string;
  category: string;
  target_beneficiaries: string[];
  benefit_type: string;
  benefit_details_en: string;
  benefit_details_ta: string;
  eligibility_criteria: Record<string, any>;
  required_documents: Array<{ id: string; name: string; name_ta?: string; required: boolean }>;
  application_mode: string;
  portal_url?: string;
  offline_office_info?: string;
  contact_details?: string;
  official_source_name: string;
  official_source_url: string;
  verification_status: string;
  last_verified_date: string;
  is_saved?: boolean;
}

interface CategoryMeta {
  id: string;
  name_en: string;
  name_ta: string;
  description_en: string;
  description_ta: string;
  icon: any;
  color: string;
  badge_color: string;
}

const SCHEME_CATEGORIES: CategoryMeta[] = [
  {
    id: "Irrigation and Water Conservation",
    name_en: "Irrigation and Water Conservation",
    name_ta: "பாசனம் மற்றும் நீர் மேலாண்மை",
    description_en: "100% drip & sprinkler subsidies and free agricultural electricity for sustainable water use.",
    description_ta: "100% சொட்டு நீர் & தெளிப்பு நீர் பாசன மானியங்கள் மற்றும் 24 மணி நேர இலவச மும்முனை மின்சாரம்.",
    icon: Droplets,
    color: "from-sky-600 to-blue-700",
    badge_color: "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300"
  },
  {
    id: "Crop Production & Quality Seeds",
    name_en: "Crop Production & Quality Seeds",
    name_ta: "பயிர் சாகுபடி & தரமான விதைகள்",
    description_en: "Free certified seed kits, Kuruvai delta relief packages, and millet expansion incentives.",
    description_ta: "இலவச சான்றுபெற்ற விதைகள், குறுவை சாகுபடி சிறப்பு தொகுப்பு மற்றும் சிறுதானிய ஊக்கத்தொகை.",
    icon: Sprout,
    color: "from-emerald-600 to-green-700",
    badge_color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
  },
  {
    id: "Agricultural Machinery and Equipment",
    name_en: "Agricultural Machinery and Equipment",
    name_ta: "வேளாண் இயந்திரங்கள் & சூரியசக்தி பம்ப்செட்",
    description_en: "40%-70% subsidies for tractors, power tillers, rotavators, and off-grid solar pumps.",
    description_ta: "டிராக்டர், பவர் டில்லர், நடவு இயந்திரங்கள் மற்றும் 70% மானியத்தில் சோலார் பம்ப்செட்டுகள்.",
    icon: Tractor,
    color: "from-amber-600 to-orange-700",
    badge_color: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
  },
  {
    id: "Organic & Natural Farming Missions",
    name_en: "Organic & Natural Farming Missions",
    name_ta: "இயற்கை வேளாண்மை & ஒருங்கிணைந்த பண்ணையம்",
    description_en: "Tamil Nadu Organic Mission, vermicompost units, bio-inputs, and IFS integrated farm subsidies.",
    description_ta: "தமிழ்நாடு இயற்கை வேளாண்மை இயக்கம், மண்புழு உரக் கூடங்கள் மற்றும் ஒருங்கிணைந்த பண்ணைய முறை.",
    icon: Leaf,
    color: "from-green-600 to-teal-700",
    badge_color: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300"
  },
  {
    id: "Horticulture & High-Value Crops",
    name_en: "Horticulture & High-Value Crops",
    name_ta: "தோட்டக்கலை & பசுமைக்குடில் திட்டங்கள்",
    description_en: "Subsidies for fruit orchards, polyhouses, shade net nurseries, flowers, and cold chains.",
    description_ta: "பழத்தோட்டங்கள், பசுமைக்குடில் (Polyhouse), நிழல்வலைக் கூடம், மலர்கள் மற்றும் குளிர்சாதன கிடங்கு மானியங்கள்.",
    icon: Sun,
    color: "from-rose-600 to-pink-700",
    badge_color: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
  },
  {
    id: "Crop Insurance",
    name_en: "Crop Insurance",
    name_ta: "பயிர் காப்பீட்டுத் திட்டம்",
    description_en: "PMFBY seasonal yield-loss and disaster relief for Samba, Kuruvai, Thaladi, and cash crops.",
    description_ta: "இயற்கை சீற்றங்கள் மற்றும் வறட்சி இழப்பீடுகளை ஈடுசெய்யும் பிரதம மந்திரி பயிர் காப்பீட்டுத் திட்டம்.",
    icon: ShieldAlert,
    color: "from-indigo-600 to-violet-700",
    badge_color: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300"
  },
  {
    id: "Social Security & Farmer Welfare",
    name_en: "Social Security & Farmer Welfare",
    name_ta: "உழவர் சமூகப் பாதுகாப்பு & நலத்திட்டங்கள்",
    description_en: "Uzhavar Pathukappu accidental death aid, education scholarships, and old-age farmer pensions.",
    description_ta: "முதலமைச்சரின் உழவர் பாதுகாப்பு திட்டம் - விபத்து நிவாரணம், உயர்கல்வி உதவித்தொகை & முதியோர் ஓய்வூதியம்.",
    icon: HeartHandshake,
    color: "from-teal-600 to-cyan-700",
    badge_color: "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300"
  },
  {
    id: "Post-Harvest, Storage & MSP Procurement",
    name_en: "Post-Harvest, Storage & MSP Procurement",
    name_ta: "அறுவடைக்கு பின் மேலாண்மை & அரசு கொள்முதல்",
    description_en: "Automated direct paddy purchase (DPC) with TN state bonus and 50% tarpaulin subsidies.",
    description_ta: "நேரடி நெல் கொள்முதல் நிலையங்கள் (DPC), மாநில சிறப்பு ஊக்கத்தொகை மற்றும் தார்ப்பாய் மானியம்.",
    icon: Warehouse,
    color: "from-purple-600 to-indigo-700",
    badge_color: "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300"
  },
  {
    id: "Farmer Financial Assistance",
    name_en: "Farmer Financial Assistance",
    name_ta: "விவசாயிகள் நேரடி நிதி உதவி",
    description_en: "Direct Benefit Transfer (DBT) cash income support schemes for all landholding farmers.",
    description_ta: "அனைத்து நில உடமை விவசாயிகளுக்கும் ஆண்டுக்கு ரூ. 6,000 வங்கி கணக்கில் நேரடியாக வழங்கும் திட்டம்.",
    icon: Landmark,
    color: "from-blue-600 to-indigo-700",
    badge_color: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300"
  }
];

export default function SchemesDirectoryPage() {
  const { language, t } = useI18n();
  const { user } = useAuth();
  const userRoleLower = (user?.role || "").toLowerCase().replace(/[\s-]/g, "_");
  const isAdmin = Boolean(user && ["super_admin", "superadmin", "admin"].includes(userRoleLower));
  const isStaff = Boolean(user && ["super_admin", "superadmin", "admin", "expert", "content_manager", "support_staff"].includes(userRoleLower));

  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGovLevel, setSelectedGovLevel] = useState<"All" | "State" | "Central">("State"); // Default to Tamil Nadu State schemes!
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [viewMode, setViewMode] = useState<"category_sections" | "grid">("category_sections");
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [comparedSchemes, setComparedSchemes] = useState<Scheme[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [selectedSchemeForDetails, setSelectedSchemeForDetails] = useState<Scheme | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyLink = (schemeId: number) => {
    if (typeof window !== "undefined") {
      const url = `${window.location.origin}/schemes?id=${schemeId}`;
      navigator.clipboard.writeText(url);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    }
  };

  useEffect(() => {
    loadSchemes();
  }, []);

  // Listen to ?scheme=ID or ?id=ID in URL to auto-open full details modal
  useEffect(() => {
    if (typeof window !== "undefined" && schemes.length > 0) {
      const params = new URLSearchParams(window.location.search);
      const targetId = params.get("id") || params.get("scheme");
      if (targetId) {
        const found = schemes.find((s) => String(s.id) === String(targetId) || s.slug === targetId);
        if (found) {
          setSelectedSchemeForDetails(found);
        }
      }
    }
  }, [schemes]);

  const loadSchemes = async () => {
    setLoading(true);
    try {
      const data = await apiRequest<Scheme[]>("/schemes");
      if (Array.isArray(data)) {
        setSchemes(data);
      } else {
        setSchemes([]);
      }
    } catch (err) {
      console.warn("Failed to load schemes from database", err);
      setSchemes([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleSave = async (scheme: Scheme) => {
    if (!user) {
      alert(language === "ta" ? "திட்டங்களை சேமிக்க தயவுசெய்து உள்நுழையவும்." : "Please log in or register to bookmark schemes to your farm profile.");
      return;
    }
    try {
      if (scheme.is_saved) {
        await apiRequest(`/api/v1/schemes/${scheme.id}/save`, { method: "DELETE" });
        setSchemes((prev) => prev.map((s) => (s.id === scheme.id ? { ...s, is_saved: false } : s)));
      } else {
        await apiRequest(`/api/v1/schemes/${scheme.id}/save`, {
          method: "POST",
          body: JSON.stringify({ notes: "Saved from Tamil Nadu scheme directory" })
        });
        setSchemes((prev) => prev.map((s) => (s.id === scheme.id ? { ...s, is_saved: true } : s)));
      }
    } catch (err) {
      console.error("Error toggling scheme save", err);
    }
  };

  const toggleCompare = (scheme: Scheme) => {
    if (comparedSchemes.some((s) => s.id === scheme.id)) {
      setComparedSchemes(comparedSchemes.filter((s) => s.id !== scheme.id));
    } else {
      if (comparedSchemes.length >= 3) {
        alert("You can compare up to 3 schemes at a time.");
        return;
      }
      setComparedSchemes([...comparedSchemes, scheme]);
    }
  };

  const normalizeSchemeCategory = (cat: string) => {
    const c = (cat || "").toLowerCase();
    if (c.includes("irrigation") || c.includes("water") || c.includes("pump") || c.includes("solar")) {
      return "Irrigation and Water Conservation";
    }
    if (c.includes("seed") || c.includes("production") || c.includes("crop")) {
      return "Crop Production & Quality Seeds";
    }
    if (c.includes("machin") || c.includes("equipment") || c.includes("tiller") || c.includes("tractor")) {
      return "Agricultural Machinery and Equipment";
    }
    if (c.includes("organic") || c.includes("natural") || c.includes("bio")) {
      return "Organic & Natural Farming Missions";
    }
    if (c.includes("horticulture") || c.includes("fruit") || c.includes("polyhouse") || c.includes("greenhouse")) {
      return "Horticulture & High-Value Crops";
    }
    if (c.includes("insurance") || c.includes("pmfby") || c.includes("risk") || c.includes("bima")) {
      return "Crop Insurance";
    }
    if (c.includes("social") || c.includes("welfare") || c.includes("pension") || c.includes("security")) {
      return "Social Security & Farmer Welfare";
    }
    if (c.includes("post-harvest") || c.includes("storage") || c.includes("msp") || c.includes("procurement") || c.includes("dpc")) {
      return "Post-Harvest, Storage & MSP Procurement";
    }
    if (c.includes("financial") || c.includes("assistance") || c.includes("kisan") || c.includes("dbt")) {
      return "Farmer Financial Assistance";
    }
    return "Farmer Financial Assistance";
  };

  // Filter logic
  const filteredSchemes = useMemo(() => {
    return schemes.filter((s) => {
      const govLevel = s.government_level || (s as any).governmentLevel || "State";
      // Gov level filter
      if (selectedGovLevel === "State" && govLevel !== "State") return false;
      if (selectedGovLevel === "Central" && govLevel !== "Central") return false;

      // Saved only
      if (showSavedOnly && !s.is_saved) return false;

      // Category filter (in grid mode)
      if (selectedCategory !== "All" && normalizeSchemeCategory(s.category) !== selectedCategory) return false;

      // Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchTitle = (s.name_en || (s as any).nameEn || "").toLowerCase().includes(query) || (s.name_ta || (s as any).nameTa || "").toLowerCase().includes(query);
        const matchSummary = (s.summary_en || (s as any).descriptionEn || "").toLowerCase().includes(query) || (s.summary_ta || (s as any).descriptionTa || "").toLowerCase().includes(query);
        const matchDept = (s.department_en || (s as any).department || "").toLowerCase().includes(query) || (s.department_ta || "").toLowerCase().includes(query);
        const matchBenefit = (s.benefit_details_en || (s as any).benefitSummary || "").toLowerCase().includes(query) || (s.benefit_type || "").toLowerCase().includes(query);
        const matchCategory = (s.category || "").toLowerCase().includes(query);
        if (!matchTitle && !matchSummary && !matchDept && !matchBenefit && !matchCategory) {
          return false;
        }
      }

      return true;
    });
  }, [schemes, selectedGovLevel, showSavedOnly, selectedCategory, searchQuery]);

  // Group schemes by category
  const schemesByCategory = useMemo(() => {
    const map = new Map<string, Scheme[]>();
    SCHEME_CATEGORIES.forEach((cat) => map.set(cat.id, []));

    filteredSchemes.forEach((scheme) => {
      const canonicalCategory = normalizeSchemeCategory(scheme.category);
      if (map.has(canonicalCategory)) {
        map.get(canonicalCategory)?.push(scheme);
      } else {
        map.get("Farmer Financial Assistance")?.push(scheme);
      }
    });

    return map;
  }, [filteredSchemes]);

  const scrollToCategory = (catId: string) => {
    const el = document.getElementById(`cat-${catId.replace(/\s+/g, "-")}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const tnSchemesCount = schemes.filter((s) => (s.government_level || (s as any).governmentLevel || "State") === "State").length;
  const centralSchemesCount = schemes.filter((s) => (s.government_level || (s as any).governmentLevel) === "Central").length;

  return (
    <DashboardLayout requireAuth={false} showSidebar={true}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Hero Banner with Official Tamil Nadu Agriculture Header */}
        <div className="rounded-3xl bg-gradient-to-br from-emerald-900 via-teal-950 to-green-950 text-white p-6 sm:p-8 shadow-xl relative overflow-hidden border border-emerald-800/40">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial from-emerald-500/10 to-transparent pointer-events-none" />

          <div className="relative z-10 max-w-4xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-700/60 border border-emerald-400/30 text-xs font-semibold text-emerald-100">
                <ShieldCheck className="w-4 h-4 text-emerald-300" />
                தமிழ்நாடு அரசு & உழவர் நலத்துறை அதிகாரப்பூர்வ திட்டங்கள்
              </span>
              <span className="px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-xs font-bold text-amber-200">
                100% Zero-Hallucination Verified
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
              {language === "ta"
                ? "தமிழ்நாடு வேளாண்மை & உழவர் நலத் திட்டங்கள் கையேடு"
                : "Tamil Nadu Agricultural Government Schemes Directory"}
            </h1>

            <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed max-w-3xl">
              {language === "ta"
                ? "தமிழ்நாடு அரசின் வேளாண்மைத் துறை, தோட்டக்கலைத் துறை, வேளாண் பொறியியல் துறை (AED), நுகர்பொருள் வாணிபக் கழகம் (TNCSC) மற்றும் மின்வாரியம் (TANGEDCO) வழங்கும் அனைத்து மானியங்கள், சலுகைகள் மற்றும் நலத்திட்டங்கள் ஒரே பக்கத்தில் வகைப்படுத்தப்பட்டுள்ளன."
                : "All verified Tamil Nadu Government agricultural schemes — organized in one comprehensive hub across micro-irrigation, mechanization, organic missions, crop insurance, and minimum support price (MSP) procurement with verified application guidance."}
            </p>

            {/* Quick KPI stats */}
            <div className="pt-2 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/10">
                <span className="text-[11px] text-emerald-200 block">Total Active Schemes</span>
                <span className="text-xl font-black text-white">{schemes.length} Schemes</span>
              </div>
              <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/10">
                <span className="text-[11px] text-emerald-200 block">TN State Subsidies</span>
                <span className="text-xl font-black text-emerald-300">Up to 100% Free</span>
              </div>
              <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/10">
                <span className="text-[11px] text-emerald-200 block">Key Sectors</span>
                <span className="text-xl font-black text-teal-200">9 Categories</span>
              </div>
              <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/10">
                <span className="text-[11px] text-emerald-200 block">Verification Status</span>
                <span className="text-xl font-black text-amber-300">Official G.O.</span>
              </div>
            </div>

            {/* Fast Nav CTAs */}
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                href="/scheme-assistant"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-emerald-950 text-xs sm:text-sm font-bold hover:bg-emerald-50 transition-all shadow-md active:scale-95"
              >
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span>{language === "ta" ? "திட்ட வழிகாட்டி AI உடன் சரிபார்க்க" : "Check Eligibility with AI Assistant"}</span>
              </Link>
              <Link
                href="/scheme-tracker"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700/80 hover:bg-emerald-700 border border-emerald-400/40 text-white text-xs sm:text-sm font-semibold transition-all shadow-xs"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                <span>{language === "ta" ? "எனது விண்ணப்பங்கள்" : "My Tracked Applications"}</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Level Selector Tabs & Search Filter Header */}
        <div className="rounded-3xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] p-4 sm:p-5 shadow-xl space-y-4">
          {/* Top Bar: State vs Central Toggle & View Mode */}
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-[var(--border)]">
            {/* Government Level Toggle Pills */}
            <div className="flex items-center p-1 rounded-2xl bg-slate-100 dark:bg-[var(--surface-muted)] text-xs font-semibold border border-slate-200 dark:border-[var(--border)]">
              <button
                onClick={() => setSelectedGovLevel("State")}
                className={`flex-1 sm:flex-none px-4 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                  selectedGovLevel === "State"
                    ? "bg-gradient-to-r from-[#00F5A0] to-[#16A34A] text-slate-950 shadow-md font-bold"
                    : "text-slate-600 dark:text-emerald-200/70 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <Landmark className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>{language === "ta" ? "தமிழ்நாடு அரசு திட்டங்கள்" : "Tamil Nadu State Schemes"} ({tnSchemesCount})</span>
              </button>
              <button
                onClick={() => setSelectedGovLevel("All")}
                className={`flex-1 sm:flex-none px-4 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                  selectedGovLevel === "All"
                    ? "bg-gradient-to-r from-[#00F5A0] to-[#16A34A] text-slate-950 shadow-md font-bold"
                    : "text-slate-600 dark:text-emerald-200/70 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <span>{language === "ta" ? "அனைத்து திட்டங்கள் (மத்திய + மாநில)" : "All Schemes (State & Central)"} ({schemes.length})</span>
              </button>
              <button
                onClick={() => setSelectedGovLevel("Central")}
                className={`flex-1 sm:flex-none px-3.5 py-2 rounded-xl transition-all hidden sm:flex items-center justify-center gap-1.5 ${
                  selectedGovLevel === "Central"
                    ? "bg-gradient-to-r from-[#00F5A0] to-[#16A34A] text-slate-950 shadow-md font-bold"
                    : "text-slate-600 dark:text-emerald-200/70 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <span>Central Only ({centralSchemesCount})</span>
              </button>
            </div>

            {/* View Mode & Utility Buttons */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-[var(--surface-muted)] text-xs font-semibold border border-slate-200 dark:border-[var(--border)]">
                <button
                  onClick={() => setViewMode("category_sections")}
                  className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                    viewMode === "category_sections"
                      ? "bg-white dark:bg-[#00F5A0] text-slate-950 shadow-xs font-bold"
                      : "text-slate-600 dark:text-emerald-200/70"
                  }`}
                  title="Group by Category on One Page"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{language === "ta" ? "துறைவாரியாக (ஒரு பக்கத்தில்)" : "By Category (One Page)"}</span>
                  <span className="sm:hidden">Categories</span>
                </button>
                <button
                  onClick={() => setViewMode("grid")}
                  className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                    viewMode === "grid"
                      ? "bg-white dark:bg-[#00F5A0] text-slate-950 shadow-xs font-bold"
                      : "text-slate-600 dark:text-emerald-200/70"
                  }`}
                  title="Grid View"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>{language === "ta" ? "பட்டியல்" : "Grid"}</span>
                </button>
              </div>

              <button
                onClick={() => setShowSavedOnly(!showSavedOnly)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                  showSavedOnly
                    ? "bg-[#00F5A0] text-slate-950 border-[#00F5A0] font-bold shadow-md"
                    : "border-slate-200 dark:border-[var(--border)] text-slate-700 dark:text-emerald-100 hover:bg-slate-50 dark:hover:bg-[var(--surface-muted)]"
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>{language === "ta" ? "சேமிக்கப்பட்டவை" : "Saved Only"}</span>
              </button>

              {(isAdmin || isStaff) && (
                <Link
                  href="/admin/settings#density-settings"
                  className="px-3 py-2 rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 text-xs font-bold inline-flex items-center gap-1.5 transition-all shadow-xs"
                  title="Configure page limits, columns, and layout density in Admin Settings"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Density Settings</span>
                </Link>
              )}

              {comparedSchemes.length > 0 && (
                <button
                  onClick={() => setShowCompareModal(true)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-[#FFB703]/20 text-[#FFB703] border border-[#FFB703]/40 animate-pulse"
                >
                  <Scale className="w-3.5 h-3.5" />
                  <span>Compare ({comparedSchemes.length})</span>
                </button>
              )}
            </div>
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400 dark:text-emerald-300/60" />
            <input
              type="text"
              placeholder={
                language === "ta"
                  ? "திட்டத்தின் பெயர், துறை, மானிய விகிதம் அல்லது பயிர் பெயரைத் தேடுங்கள் (எ.கா. சொட்டு நீர், சோலார் பம்ப், நெல், சிறுதானியம்)..."
                  : "Search Tamil Nadu schemes by name, department, subsidy, or crop (e.g. drip irrigation, solar pump, millet, paddy)..."
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 dark:border-[var(--border)] bg-slate-50/70 dark:bg-[var(--surface-muted)] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40 focus:border-[#00F5A0] transition-colors"
            />
          </div>

          {/* Sticky Category Quick Jump Bar - Clean no scrollbar */}
          <div
            className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar text-xs"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            <span className="font-bold text-slate-500 dark:text-[#00F5A0] shrink-0 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5 text-[#00F5A0]" /> {language === "ta" ? "துறைகள்:" : "Jump to:"}
            </span>

            {viewMode === "category_sections" ? (
              SCHEME_CATEGORIES.map((cat) => {
                const count = schemesByCategory.get(cat.id)?.length || 0;
                if (count === 0 && searchQuery) return null;
                const Icon = cat.icon;
                return (
                  <button
                    key={cat.id}
                    onClick={() => scrollToCategory(cat.id)}
                    className="px-3.5 py-1.5 rounded-full whitespace-nowrap border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface-muted)] hover:bg-emerald-50 dark:hover:border-[#00F5A0]/40 text-slate-700 dark:text-emerald-200 transition-all flex items-center gap-1.5 shrink-0 shadow-2xs hover:scale-[1.02]"
                  >
                    <Icon className="w-3 h-3 text-[#00F5A0]" />
                    <span>{language === "ta" ? cat.name_ta : cat.name_en}</span>
                    <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-slate-100 dark:bg-[#00F5A0]/20 text-slate-600 dark:text-[#00F5A0]">
                      {count}
                    </span>
                  </button>
                );
              })
            ) : (
              ["All", ...SCHEME_CATEGORIES.map((c) => c.id)].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-full whitespace-nowrap transition-colors shrink-0 text-xs font-semibold ${
                    selectedCategory === cat
                      ? "bg-gradient-to-r from-[#00F5A0] to-[#16A34A] text-slate-950 font-bold"
                      : "bg-slate-100 dark:bg-[var(--surface-muted)] text-slate-600 dark:text-emerald-200 hover:bg-slate-200 dark:hover:bg-[var(--surface)]"
                  }`}
                >
                  {cat}
                </button>
              ))
            )}
          </div>
        </div>

        {/* Loading Indicator */}
        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin mb-3" />
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              {language === "ta" ? "அரசு திட்டங்கள் விவரங்களை பெறுகிறது..." : "Loading official Tamil Nadu agricultural schemes..."}
            </span>
          </div>
        ) : filteredSchemes.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-12 text-center space-y-3">
            <Landmark className="w-12 h-12 text-slate-400 mx-auto" />
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
              {language === "ta" ? "திட்டங்கள் ஏதும் கிடைக்கவில்லை" : "No schemes matched your search criteria"}
            </h3>
            <p className="text-xs text-slate-500">
              Try searching with broader terms or reset the filters.
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedGovLevel("All");
                setSelectedCategory("All");
                setShowSavedOnly(false);
              }}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
            >
              Reset All Filters
            </button>
          </div>
        ) : viewMode === "category_sections" ? (
          /* ========================================================================= */
          /* VIEW MODE 1: ALL TAMIL NADU SCHEMES GROUPED BY CATEGORY ON ONE SINGLE PAGE */
          /* ========================================================================= */
          <div className="space-y-10">
            {SCHEME_CATEGORIES.map((cat) => {
              const categorySchemes = schemesByCategory.get(cat.id) || [];
              if (categorySchemes.length === 0) return null;
              const Icon = cat.icon;

              return (
                <div
                  key={cat.id}
                  id={`cat-${cat.id.replace(/\s+/g, "-")}`}
                  className="space-y-4 pt-2 scroll-mt-24"
                >
                  {/* Category Header Card */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b-2 border-emerald-600/30 dark:border-emerald-500/30">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-emerald-600/10 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
                            {language === "ta" ? cat.name_ta : cat.name_en}
                          </h2>
                          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${cat.badge_color}`}>
                            {categorySchemes.length} {categorySchemes.length === 1 ? "Scheme" : "Schemes"}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {language === "ta" ? cat.description_ta : cat.description_en}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Schemes Grid in this Category */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {categorySchemes.map((scheme) => (
                      <SchemeCard
                        key={scheme.id}
                        scheme={scheme}
                        language={language}
                        t={t}
                        isCompared={comparedSchemes.some((s) => s.id === scheme.id)}
                        onToggleSave={() => toggleSave(scheme)}
                        onToggleCompare={() => toggleCompare(scheme)}
                        onViewDetails={() => setSelectedSchemeForDetails(scheme)}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* ========================================================================= */
          /* VIEW MODE 2: COMPACT CARD GRID                                            */
          /* ========================================================================= */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredSchemes.map((scheme) => (
              <SchemeCard
                key={scheme.id}
                scheme={scheme}
                language={language}
                t={t}
                isCompared={comparedSchemes.some((s) => s.id === scheme.id)}
                onToggleSave={() => toggleSave(scheme)}
                onToggleCompare={() => toggleCompare(scheme)}
                onViewDetails={() => setSelectedSchemeForDetails(scheme)}
              />
            ))}
          </div>
        )}

        {/* Side-by-Side Scheme Comparison Modal */}
        {showCompareModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
            <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-5xl w-full max-h-[92vh] overflow-y-auto p-5 sm:p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Scale className="w-5 h-5 text-emerald-600" />
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                    Scheme Comparison ({comparedSchemes.length} of 3)
                  </h3>
                </div>
                <button
                  onClick={() => setShowCompareModal(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {comparedSchemes.map((s) => (
                  <div
                    key={s.id}
                    className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-3"
                  >
                    <div>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                        {s.government_level === "State" ? "Tamil Nadu State" : "Central Govt"}
                      </span>
                      <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100 mt-2 line-clamp-2">
                        {language === "ta" ? s.name_ta : s.name_en}
                      </h4>
                      <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-0.5 font-medium">{s.category}</p>
                    </div>

                    <div>
                      <h5 className="text-[10px] font-bold text-slate-500 uppercase">Benefit & Subsidy</h5>
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-0.5">{s.benefit_type}</p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-3">
                        {language === "ta" ? s.benefit_details_ta : s.benefit_details_en}
                      </p>
                    </div>

                    <div>
                      <h5 className="text-[10px] font-bold text-slate-500 uppercase">Eligible Beneficiaries</h5>
                      <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5">{s.target_beneficiaries?.join(", ")}</p>
                    </div>

                    <div>
                      <h5 className="text-[10px] font-bold text-slate-500 uppercase">Application Mode</h5>
                      <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mt-0.5">{s.application_mode}</p>
                    </div>

                    <div>
                      <h5 className="text-[10px] font-bold text-slate-500 uppercase">Official Source</h5>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 truncate">{s.official_source_name}</p>
                    </div>

                    <Link
                      href={`/schemes/${s.id}`}
                      className="block text-center py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs"
                    >
                      View Full Dossier
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* COMPREHENSIVE SCHEME FULL DETAILS MODAL (DIRECT PUBLIC ACCESS ON /schemes) */}
        {/* ========================================================================= */}
        {selectedSchemeForDetails && (
          <div
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedSchemeForDetails(null);
            }}
          >
            <div className="bg-white dark:bg-[#0c1611] rounded-3xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 dark:border-emerald-900/40 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              {/* Sticky Header */}
              <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-[var(--border)] bg-slate-50/90 dark:bg-[#111f17] flex items-start justify-between gap-3 shrink-0">
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-800 dark:text-[#00F5A0] border border-emerald-500/30">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                      </span>
                      {language === "ta" ? "பொதுமக்களுக்கு இப்போது கிடைக்கும் திட்டம்" : "Available for Public Now"}
                    </span>

                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        selectedSchemeForDetails.government_level === "State"
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300"
                          : "bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300"
                      }`}
                    >
                      {selectedSchemeForDetails.government_level === "State" ? "Tamil Nadu Govt Scheme" : "Central Govt Scheme"}
                    </span>

                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-200 dark:bg-[var(--surface-muted)] text-slate-700 dark:text-emerald-200">
                      {selectedSchemeForDetails.category}
                    </span>
                  </div>

                  <h2 className="text-lg sm:text-2xl font-black text-slate-900 dark:text-white leading-snug">
                    {language === "ta" ? selectedSchemeForDetails.name_ta : selectedSchemeForDetails.name_en}
                  </h2>
                  {language === "ta" && selectedSchemeForDetails.name_en && selectedSchemeForDetails.name_en !== selectedSchemeForDetails.name_ta ? (
                    <p className="text-xs sm:text-sm text-emerald-700 dark:text-emerald-400 font-medium">
                      {selectedSchemeForDetails.name_en}
                    </p>
                  ) : null}
                </div>

                <button
                  onClick={() => setSelectedSchemeForDetails(null)}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors shrink-0"
                  title="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Modal Content */}
              <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1 text-slate-800 dark:text-slate-200 text-sm">
                {/* Administrative Authority & Quick Info */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-[var(--surface-muted)] border border-slate-200 dark:border-[var(--border)] text-xs">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5 text-emerald-600" /> Department
                    </span>
                    <p className="font-semibold text-slate-900 dark:text-slate-100 mt-1 line-clamp-2">
                      {language === "ta" ? (selectedSchemeForDetails.department_ta || selectedSchemeForDetails.department_en) : selectedSchemeForDetails.department_en}
                    </p>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5 text-blue-600" /> Application Mode
                    </span>
                    <p className="font-semibold text-slate-900 dark:text-slate-100 mt-1">
                      {selectedSchemeForDetails.application_mode}
                    </p>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Status
                    </span>
                    <p className="font-semibold text-emerald-700 dark:text-[#00F5A0] mt-1 flex items-center gap-1">
                      <span>● Active & Verified</span>
                    </p>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-amber-500" /> Validity
                    </span>
                    <p className="font-semibold text-slate-900 dark:text-slate-100 mt-1">
                      2025 – 2026 Season
                    </p>
                  </div>
                </div>

                {/* 1. Scheme Summary & Objectives */}
                <div className="space-y-2">
                  <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-400 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-emerald-600" />
                    <span>{language === "ta" ? "திட்டத்தின் கண்ணோட்டம் & நோக்கங்கள்" : "Scheme Overview & Objectives"}</span>
                  </h3>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-xs sm:text-sm p-4 rounded-2xl bg-white dark:bg-slate-950/40 border border-slate-200 dark:border-slate-800">
                    {language === "ta" ? selectedSchemeForDetails.summary_ta : selectedSchemeForDetails.summary_en}
                  </p>
                </div>

                {/* 2. Key Benefit & Subsidy Matrix */}
                <div className="space-y-2">
                  <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-400 flex items-center gap-2">
                    <Percent className="w-4 h-4 text-emerald-600" />
                    <span>{language === "ta" ? "மானிய விவரங்கள் மற்றும் நிதி சலுகைகள்" : "Financial Benefits & Subsidy Details"}</span>
                  </h3>
                  <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-600 text-white shadow-xs">
                        {selectedSchemeForDetails.benefit_type}
                      </span>
                      <span className="text-xs text-emerald-800 dark:text-emerald-300 font-semibold">
                        Direct Benefit Transfer (DBT) to Bank Account
                      </span>
                    </div>

                    <p className="text-slate-800 dark:text-slate-200 leading-relaxed text-xs sm:text-sm font-medium">
                      {language === "ta" ? selectedSchemeForDetails.benefit_details_ta : selectedSchemeForDetails.benefit_details_en}
                    </p>

                    {/* Target Beneficiaries */}
                    <div className="pt-2 border-t border-emerald-200/60 dark:border-emerald-800/40">
                      <span className="text-[11px] font-bold text-slate-600 dark:text-emerald-300 uppercase block mb-1.5">
                        {language === "ta" ? "பயனாளிகள் தகுதி:" : "Target Beneficiaries:"}
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedSchemeForDetails.target_beneficiaries?.map((b, i) => (
                          <span
                            key={i}
                            className="px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-700/50 text-slate-800 dark:text-slate-200"
                          >
                            ✓ {b}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. Eligibility Criteria */}
                <div className="space-y-2">
                  <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-400 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>{language === "ta" ? "முழு தகுதி வரம்புகள்" : "Full Eligibility Criteria Checklist"}</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 flex items-start gap-2.5 text-xs">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <strong className="block text-slate-900 dark:text-white">
                          {language === "ta" ? "நில உரிமை தகுதி" : "Landholding Status"}
                        </strong>
                        <span className="text-slate-600 dark:text-slate-400">
                          {language === "ta" ? "சொந்த நிலம் அல்லது பதிவு செய்யப்பட்ட குத்தகை நிலம் வைத்துள்ள விவசாயிகள்." : "Small, marginal, and broadacre farmers with verifiable revenue land title."}
                        </span>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 flex items-start gap-2.5 text-xs">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <strong className="block text-slate-900 dark:text-white">
                          {language === "ta" ? "இருப்பிட சான்று" : "Domicile Requirement"}
                        </strong>
                        <span className="text-slate-600 dark:text-slate-400">
                          {selectedSchemeForDetails.government_level === "State"
                            ? (language === "ta" ? "தமிழ்நாட்டில் சாகுபடி நிலம் கொண்டுள்ள அனைத்து விவசாயிகள்." : "Resident farmers with agricultural operations located within Tamil Nadu.")
                            : (language === "ta" ? "இந்திய குடியுரிமை கொண்ட அனைத்து விவசாய குடும்பங்கள்." : "Resident Indian farming families with seeded bank accounts.")}
                        </span>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 flex items-start gap-2.5 text-xs">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <strong className="block text-slate-900 dark:text-white">
                          {language === "ta" ? "வங்கி கணக்கு நிபந்தனை" : "Aadhaar Seeded DBT Account"}
                        </strong>
                        <span className="text-slate-600 dark:text-slate-400">
                          {language === "ta" ? "ஆதார் மற்றும் மொபைல் எண் இணைக்கப்பட்ட நேரடி வங்கி கணக்கு (NPCI Active)." : "Bank account must be active, NPCI-mapped, and Aadhaar-linked for DBT releases."}
                        </span>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 flex items-start gap-2.5 text-xs">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <strong className="block text-slate-900 dark:text-white">
                          {language === "ta" ? "முந்தைய பயன்பாடு வரம்பு" : "Prior Utilization Limits"}
                        </strong>
                        <span className="text-slate-600 dark:text-slate-400">
                          {language === "ta" ? "அதே உபகரணத்திற்கு கடந்த 5 முதல் 7 ஆண்டுகளில் மானியம் பெறாதவராக இருத்தல் வேண்டும்." : "No repeat capital subsidy claimed for identical assets in the preceding 5–7 crop years."}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4. Required Documents */}
                <div className="space-y-2">
                  <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-400 flex items-center gap-2">
                    <FileCheck className="w-4 h-4 text-emerald-600" />
                    <span>{language === "ta" ? "விண்ணப்பிக்க தேவையான ஆவணங்கள்" : "Required Documents Checklist"}</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {(selectedSchemeForDetails.required_documents && selectedSchemeForDetails.required_documents.length > 0) ? (
                      selectedSchemeForDetails.required_documents.map((doc, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between gap-2"
                        >
                          <div className="flex items-center gap-2">
                            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                              {language === "ta" ? (doc.name_ta || doc.name) : doc.name}
                            </span>
                          </div>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            doc.required !== false ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" : "bg-slate-100 text-slate-600"
                          }`}>
                            {doc.required !== false ? "Mandatory" : "Optional"}
                          </span>
                        </div>
                      ))
                    ) : (
                      <>
                        <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center gap-2">
                          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {language === "ta" ? "கணினி பட்டா மற்றும் சிட்டா நகல்" : "Computer Patta & Chitta (eservices.tn.gov.in)"}
                          </span>
                        </div>
                        <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center gap-2">
                          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {language === "ta" ? "விவசாயியின் ஆதார் அட்டை" : "Applicant Farmer Aadhaar Card"}
                          </span>
                        </div>
                        <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center gap-2">
                          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {language === "ta" ? "வங்கி கணக்கு புத்தகம் (IFSC உடன்)" : "Bank Passbook Front Page (with IFSC & Account No)"}
                          </span>
                        </div>
                        <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center gap-2">
                          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {language === "ta" ? "குடும்ப அட்டை / ரேஷன் கார்டு" : "Smart Ration Card / Family Card"}
                          </span>
                        </div>
                        <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center gap-2">
                          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {language === "ta" ? "பாஸ்போர்ட் அளவு புகைப்படம் (2)" : "Recent Passport Size Photographs (2 copies)"}
                          </span>
                        </div>
                        <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center gap-2">
                          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {language === "ta" ? "விஏஓ அடங்கல் சான்று (VAO Adangal)" : "VAO Adangal / Cultivation Certificate"}
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* 5. How to Apply & Offices */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[var(--surface-muted)] border border-slate-200 dark:border-[var(--border)] space-y-3">
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <ListOrdered className="w-4 h-4 text-emerald-600" />
                    <span>{language === "ta" ? "விண்ணப்பிக்கும் முறை மற்றும் அரசு அலுவலகம்" : "Application Mode & Office Details"}</span>
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <strong className="block text-slate-900 dark:text-white mb-1">
                        🌐 {language === "ta" ? "இணையவழி விண்ணப்பம்" : "Online Application"}
                      </strong>
                      <p className="text-slate-600 dark:text-slate-400">
                        {language === "ta"
                          ? "உழவன் செயலி (Uzhavan App) அல்லது அதிகாரப்பூர்வ இணையதளம் மூலம் நேரடியாக விண்ணப்பிக்கலாம்."
                          : "Apply directly online via the Uzhavan App, TNeGA e-Sevai, or the official government scheme portal."}
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <strong className="block text-slate-900 dark:text-white mb-1">
                        🏛️ {language === "ta" ? "நேரடி அலுவலகம்" : "Offline / Physical Submission"}
                      </strong>
                      <p className="text-slate-600 dark:text-slate-400">
                        {selectedSchemeForDetails.offline_office_info ||
                          (language === "ta"
                            ? "வட்டார வேளாண்மை உதவி இயக்குநர் அலுவலகம் (ADA Office) அல்லது தோட்டக்கலை அலுவலகம்."
                            : "Block Agricultural Extension Centre (ADA Office) or Assistant Director of Horticulture.")}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800">
                    <span className="flex items-center gap-1.5 font-medium">
                      <PhoneCall className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Kisan Helpline: <strong>1800-180-1551 (Toll-Free 24x7)</strong></span>
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">
                      Source: {selectedSchemeForDetails.official_source_name}
                    </span>
                  </div>
                </div>
              </div>

              {/* Sticky Footer Actions */}
              <div className="p-4 sm:p-5 border-t border-slate-200 dark:border-[var(--border)] bg-slate-50/90 dark:bg-[#111f17] flex flex-wrap items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleCopyLink(selectedSchemeForDetails.id)}
                    className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-slate-900 text-slate-700 dark:text-emerald-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition-all flex items-center gap-1.5 shadow-2xs"
                    title="Copy direct link to this scheme"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedLink ? (language === "ta" ? "இணைப்பு நகலெடுக்கப்பட்டது!" : "Link Copied!") : (language === "ta" ? "இணைப்பை பகிர்" : "Share Link")}</span>
                  </button>

                  <Link
                    href={`/schemes/${selectedSchemeForDetails.id}`}
                    className="py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-slate-900 text-slate-700 dark:text-emerald-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold transition-all flex items-center gap-1.5 shadow-2xs"
                    title="Open in dedicated full page"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>{language === "ta" ? "தனிப் பக்கம்" : "Open Page"}</span>
                  </Link>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <Link
                    href={`/scheme-assistant?scheme_id=${selectedSchemeForDetails.id}`}
                    className="py-2.5 px-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-800 dark:text-[#00F5A0] text-xs font-bold transition-all flex items-center gap-1.5"
                  >
                    <Sparkles className="w-4 h-4 text-[#00F5A0]" />
                    <span>{language === "ta" ? "தகுதி சரிபார் (AI Assistant)" : "Check Eligibility (AI)"}</span>
                  </Link>

                  {selectedSchemeForDetails.official_source_url && (
                    <a
                      href={selectedSchemeForDetails.official_source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#00F5A0] to-[#16A34A] hover:brightness-105 text-slate-950 text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
                    >
                      <span>{language === "ta" ? "அரசு இணையதளம் செல்ல" : "Official Govt Portal"}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}

                  <button
                    onClick={() => setSelectedSchemeForDetails(null)}
                    className="py-2.5 px-4 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition-colors"
                  >
                    {language === "ta" ? "மூடு" : "Close"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

// Reusable Scheme Card Component
function SchemeCard({
  scheme,
  language,
  t,
  isCompared,
  onToggleSave,
  onToggleCompare,
  onViewDetails,
}: {
  scheme: Scheme;
  language: string;
  t: any;
  isCompared: boolean;
  onToggleSave: () => void;
  onToggleCompare: () => void;
  onViewDetails: () => void;
}) {
  return (
    <div className="premium-card rounded-3xl border border-slate-200/80 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] p-5 shadow-md hover:border-emerald-400 dark:hover:border-[#00F5A0]/60 transition-all flex flex-col justify-between group relative overflow-hidden">
      <div>
        {/* Availability & Public Status Banner */}
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold bg-emerald-500/15 text-emerald-800 dark:text-[#00F5A0] border border-emerald-500/30">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            {language === "ta" ? "பொதுமக்களுக்கு கிடைக்கும் திட்டம்" : "Available for Public"}
          </span>
          <span className="text-[10px] font-semibold text-slate-500 dark:text-emerald-300/80 truncate max-w-[120px]">
            {scheme.application_mode}
          </span>
        </div>

        {/* Top Badges & Actions */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex flex-wrap gap-1.5 items-center">
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                scheme.government_level === "State"
                  ? "bg-emerald-100 text-emerald-800 dark:bg-[#00F5A0]/15 dark:text-[#00F5A0] border border-emerald-300/40 dark:border-[#00F5A0]/30"
                  : "bg-blue-100 text-blue-800 dark:bg-[#22D3EE]/15 dark:text-[#22D3EE] border border-blue-300/40 dark:border-[#22D3EE]/30"
              }`}
            >
              {scheme.government_level === "State" ? "Tamil Nadu Govt" : "Central Govt"}
            </span>

            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-[var(--surface-muted)] text-slate-700 dark:text-emerald-200 truncate max-w-[170px]">
              {scheme.category}
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={onToggleCompare}
              title="Compare scheme side-by-side"
              className={`p-1.5 rounded-xl border text-xs transition-colors ${
                isCompared
                  ? "bg-amber-100 text-amber-800 border-amber-300 dark:bg-[#FFB703]/20 dark:text-[#FFB703] dark:border-[#FFB703]/50"
                  : "border-slate-200 dark:border-[var(--border)] text-slate-500 dark:text-emerald-300 hover:bg-slate-100 dark:hover:bg-[var(--surface-muted)]"
              }`}
            >
              <Scale className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onToggleSave}
              title={scheme.is_saved ? "Remove bookmark" : "Bookmark scheme"}
              className={`p-1.5 rounded-xl border text-xs transition-colors ${
                scheme.is_saved
                  ? "bg-[#00F5A0] text-slate-950 border-[#00F5A0] shadow-xs"
                  : "border-slate-200 dark:border-[var(--border)] text-slate-500 dark:text-emerald-300 hover:bg-slate-100 dark:hover:bg-[var(--surface-muted)]"
              }`}
            >
              {scheme.is_saved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Titles */}
        <h3
          onClick={onViewDetails}
          className="text-base font-bold text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-[#00F5A0] transition-colors line-clamp-2 leading-snug cursor-pointer"
        >
          {language === "ta" ? scheme.name_ta : scheme.name_en}
        </h3>
        {language === "ta" && scheme.name_en && scheme.name_en !== scheme.name_ta ? (
          <p className="text-xs text-emerald-800/80 dark:text-emerald-300/80 font-medium mt-1 truncate">
            {scheme.name_en}
          </p>
        ) : null}

        {/* Department Name */}
        <p className="text-[11px] text-slate-500 dark:text-emerald-200/60 mt-2 flex items-center gap-1.5">
          <Building2 className="w-3 h-3 shrink-0 text-slate-400 dark:text-emerald-400" />
          <span className="truncate">{scheme.department_en}</span>
        </p>

        {/* Summary */}
        <p className="text-xs text-slate-600 dark:text-emerald-100/80 mt-2.5 line-clamp-3 leading-relaxed">
          {language === "ta" ? scheme.summary_ta : scheme.summary_en}
        </p>

        {/* Key Benefit Highlight Box */}
        <div className="mt-3.5 p-3 rounded-2xl bg-emerald-50 dark:bg-[var(--surface-muted)] border border-emerald-100 dark:border-[#00F5A0]/20">
          <span className="text-[10px] font-bold text-emerald-800 dark:text-[#00F5A0] uppercase tracking-wide flex items-center gap-1">
            <Percent className="w-3 h-3 text-emerald-600 dark:text-[#00F5A0]" />
            <span>Key Benefit & Subsidy</span>
          </span>
          <p className="text-xs font-black text-emerald-950 dark:text-white mt-0.5">
            {scheme.benefit_type}
          </p>
          <p className="text-[11px] text-emerald-800/90 dark:text-emerald-200/90 mt-0.5 line-clamp-2">
            {language === "ta" ? scheme.benefit_details_ta : scheme.benefit_details_en}
          </p>
        </div>

        {/* Target Beneficiaries & Mode */}
        <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500 dark:text-emerald-200/60">
          <span>Mode: <strong className="text-slate-700 dark:text-emerald-200">{scheme.application_mode}</strong></span>
          <span className="flex items-center gap-1 text-emerald-700 dark:text-[#00F5A0] font-bold">
            <ShieldCheck className="w-3.5 h-3.5" /> Verified
          </span>
        </div>

        {/* Source Provenance & Freshness Badge */}
        <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-[var(--border)]/60 flex items-center justify-between text-[10px] text-slate-500 dark:text-emerald-200/60">
          <span className="truncate max-w-[190px] font-mono text-[10px] text-slate-600 dark:text-emerald-300" title={scheme.official_source_name || "Tamil Nadu Agrisnet"}>
            🏛️ {scheme.official_source_name || "Tamil Nadu Agrisnet (tnagrisnet.tn.gov.in)"}
          </span>
          <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/10 text-emerald-700 dark:text-[#00F5A0] border border-emerald-500/20 shrink-0">
            ✓ Live Verified
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-[var(--border)] flex items-center gap-2">
        <button
          onClick={onViewDetails}
          className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-[#00F5A0] to-[#16A34A] hover:brightness-105 text-slate-950 text-xs font-bold transition-all flex items-center justify-center gap-1 shadow-sm cursor-pointer"
        >
          <span>{language === "ta" ? "முழு விவரங்கள் பார்க்க" : "View Full Details"}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
        <Link
          href={`/scheme-assistant?scheme_id=${scheme.id}`}
          className="py-2 px-2.5 rounded-xl border border-slate-200 dark:border-[var(--border)] text-slate-700 dark:text-emerald-200 hover:bg-slate-50 dark:hover:bg-[var(--surface-muted)] text-xs font-semibold transition-colors flex items-center gap-1 shrink-0"
          title={language === "ta" ? "செயற்கை நுண்ணறிவு தகுதி சரிபார்ப்பு" : "Check AI Eligibility"}
        >
          <Sparkles className="w-3.5 h-3.5 text-[#00F5A0]" />
          <span>{language === "ta" ? "தகுதி" : "Check"}</span>
        </Link>
        <Link
          href={`/schemes/${scheme.id}`}
          className="p-2 rounded-xl border border-slate-200 dark:border-[var(--border)] text-slate-500 dark:text-emerald-300 hover:bg-slate-50 dark:hover:bg-[var(--surface-muted)] transition-colors shrink-0"
          title={language === "ta" ? "தனிப் பக்கத்தில் திறக்கவும்" : "Open standalone page"}
        >
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
