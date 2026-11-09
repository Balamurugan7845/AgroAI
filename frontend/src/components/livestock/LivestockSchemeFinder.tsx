"use client";

import React, { useState, useEffect } from "react";
import {
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  ShieldCheck,
  FileText,
  PhoneCall,
  Calendar,
  Sparkles,
  ChevronRight,
  Info,
  DollarSign,
  Building2,
  X,
  Send,
} from "lucide-react";
import { api } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n";

export interface SchemeItem {
  id: string;
  code: string;
  nameEn: string;
  nameTa: string;
  governmentLevel: string;
  department: string;
  category: string;
  assistanceType: string;
  financialBenefitMaxInr: number;
  benefitSummary: string;
  subsidyPercentage: number;
  eligibilityCriteria: {
    districts: string[];
    maxAnnualIncome: number | null;
    genderPriority: string;
    landholding: string;
    socialCategory: string;
    ageRange: string;
  };
  requiredDocuments: string[];
  applicationProcess: string;
  officialPortalUrl: string;
  applicationDates: {
    status: string;
    openingDate: string;
    closingDate: string;
    note: string;
  };
  contactDetails: string;
  officialSource: string;
  lastVerifiedDate: string;
  verificationStatus: string;
}

const TN_DISTRICTS = [
  "All Districts",
  "Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore",
  "Dharmapuri", "Dindigul", "Erode", "Kallakurichi", "Kanchipuram",
  "Kanyakumari", "Karur", "Krishnagiri", "Madurai", "Mayiladuthurai",
  "Nagapattinam", "Namakkal", "Nilgiris", "Perambalur", "Pudukkottai",
  "Ramanathapuram", "Ranipet", "Salem", "Sivaganga", "Tenkasi",
  "Thanjavur", "Theni", "Thoothukudi", "Tiruchirappalli", "Tirunelveli",
  "Tirupathur", "Tiruppur", "Tiruvallur", "Tiruvannamalai", "Tiruvarur",
  "Vellore", "Viluppuram", "Virudhunagar"
];

export default function LivestockSchemeFinder() {
  const { language } = useI18n();
  const isTamil = language === "ta";

  const [schemes, setSchemes] = useState<SchemeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedType, setSelectedType] = useState("all");
  const [selectedDistrict, setSelectedDistrict] = useState("All Districts");
  const [selectedStatus, setSelectedStatus] = useState("all");

  // Eligibility Evaluation Modal State
  const [evalModalOpen, setEvalModalOpen] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [evalResult, setEvalResult] = useState<any>(null);
  const [farmerDistrict, setFarmerDistrict] = useState("Thanjavur");
  const [farmerIncome, setFarmerIncome] = useState("68000");
  const [farmerGender, setFarmerGender] = useState("Female");
  const [farmerCategory, setFarmerCategory] = useState("SC/ST");
  const [farmerLand, setFarmerLand] = useState("0.5");
  const [hasJobCard, setHasJobCard] = useState(true);

  // Application Modal State
  const [appModalOpen, setAppModalOpen] = useState(false);
  const [selectedSchemeForApp, setSelectedSchemeForApp] = useState<SchemeItem | null>(null);
  const [appName, setAppName] = useState("");
  const [appMobile, setAppMobile] = useState("");
  const [appAnimalCount, setAppAnimalCount] = useState("2");
  const [appNotes, setAppNotes] = useState("");
  const [submittingApp, setSubmittingApp] = useState(false);
  const [appSuccessMessage, setAppSuccessMessage] = useState<string | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const fetchSchemes = async () => {
    try {
      setLoading(true);
      setFetchError(null);
      const params = new URLSearchParams();
      if (selectedCategory !== "all") params.append("category", selectedCategory);
      if (selectedType !== "all") params.append("assistanceType", selectedType);
      if (selectedStatus !== "all") params.append("status", selectedStatus);
      if (search) params.append("search", search);

      const res = await api.get(`/livestock/schemes?${params.toString()}`);
      if (res?.schemes) {
        setSchemes(res.schemes);
      }
    } catch (err: any) {
      console.error("Failed to load livestock schemes:", err);
      setFetchError(err.message || "Failed to load livestock schemes. Please ensure the backend API server is running on port 5000.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchemes();
  }, [selectedCategory, selectedType, selectedStatus]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchSchemes();
  };

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setEvaluating(true);
      const res = await api.post("/livestock/schemes/evaluate-eligibility", {
        district: farmerDistrict,
        annualIncome: Number(farmerIncome),
        gender: farmerGender,
        socialCategory: farmerCategory,
        landholdingAcres: Number(farmerLand),
        interestedCategory: selectedCategory === "all" ? "All" : selectedCategory,
        hasJobCard,
      });
      if (res?.evaluations) {
        setEvalResult(res);
      }
    } catch (err: any) {
      alert("Eligibility evaluation failed: " + err.message);
    } finally {
      setEvaluating(false);
    }
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSchemeForApp) return;

    try {
      setSubmittingApp(true);
      const res = await api.post("/livestock/schemes/apply", {
        schemeId: selectedSchemeForApp.id,
        schemeCode: selectedSchemeForApp.code,
        applicantName: appName || "K. Balamurugan",
        mobileNumber: appMobile || "9443187210",
        district: farmerDistrict,
        animalCount: Number(appAnimalCount),
        notes: appNotes,
      });

      if (res?.success) {
        setAppSuccessMessage(
          `Application interest submitted! Tracking ID: ${res.application.trackingNumber}. Local Veterinary Extension officer will contact you.`
        );
        setTimeout(() => {
          setAppModalOpen(false);
          setAppSuccessMessage(null);
        }, 4000);
      }
    } catch (err: any) {
      alert("Application submission failed: " + err.message);
    } finally {
      setSubmittingApp(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner with Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-emerald-800 via-emerald-900 to-teal-950 dark:from-emerald-950/70 dark:via-slate-900 dark:to-[#0F2F1D] border border-emerald-700/40 dark:border-emerald-800/40 shadow-xl">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Building2 className="w-5 h-5 text-emerald-300 dark:text-emerald-400" />
            <span>{isTamil ? "அரசு கால்நடை திட்டங்கள் தகவல் மையம்" : "Official Livestock Schemes Directory"}</span>
          </h2>
          <p className="text-xs text-emerald-100/90 dark:text-slate-300">
            {isTamil
              ? "தமிழ்நாடு கால்நடை பராமரிப்புத்துறை & மத்திய அரசின் இலவச கால்நடைகள், மானியங்கள் மற்றும் கொட்டகை திட்டங்கள்."
              : "Verified subsidies, free animal distribution, shed grants & insurance from Tamil Nadu Animal Husbandry Dept & GoI."}
          </p>
        </div>

        <button
          onClick={() => {
            setEvalModalOpen(true);
            setEvalResult(null);
          }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm shadow-lg shadow-emerald-500/20 transition transform hover:-translate-y-0.5 whitespace-nowrap self-start sm:self-auto"
        >
          <Sparkles className="w-4 h-4" />
          <span>{isTamil ? "என் தகுதியைச் சரிபார்" : "Check My Eligibility"}</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isTamil ? "திட்டத்தின் பெயர் அல்லது துறையைத் தேடுக..." : "Search scheme name, department, or keyword (e.g. Free Cow, NLM, Shed)..."}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">All Animals</option>
              <option value="cow">Cow / Dairy</option>
              <option value="goat">Goat & Sheep</option>
              <option value="poultry">Hen / Poultry</option>
            </select>

            {/* Assistance Type */}
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">All Assistance</option>
              <option value="Free Animal">Free Animal (100%)</option>
              <option value="Subsidy">Capital Subsidy</option>
              <option value="Infrastructure">Shed / Shelter</option>
              <option value="Insurance">Insurance</option>
            </select>

            {/* District */}
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {TN_DISTRICTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>

            {/* Status */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">All Statuses</option>
              <option value="Open">Open</option>
              <option value="Upcoming">Upcoming</option>
              <option value="Closed">Closed</option>
            </select>
          </div>
        </form>
      </div>

      {fetchError && (
        <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-800/60 text-xs flex items-center justify-between text-amber-200">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{fetchError}</span>
          </div>
          <button
            onClick={() => fetchSchemes()}
            className="px-3 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-semibold text-[11px] transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* Schemes Grid */}
      {loading ? (
        <div className="py-12 text-center text-slate-500 dark:text-slate-400 text-xs space-y-2">
          <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p>Loading verified government livestock schemes...</p>
        </div>
      ) : schemes.length === 0 ? (
        <div className="p-8 rounded-2xl bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800 text-center text-slate-600 dark:text-slate-400 text-xs space-y-1">
          <AlertTriangle className="w-6 h-6 text-amber-500 mx-auto mb-1" />
          <p className="font-semibold text-slate-900 dark:text-slate-300">No schemes matched your exact filters</p>
          <p className="text-[11px]">Try resetting filters or searching with a broader keyword.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {schemes.map((scheme) => (
            <div
              key={scheme.id}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200/90 dark:border-slate-800/90 hover:border-emerald-500/50 dark:hover:border-emerald-600/50 transition-all duration-200 flex flex-col justify-between space-y-4 shadow-sm hover:shadow-md group"
            >
              <div className="space-y-3">
                {/* Header Pills */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-500/40 text-emerald-800 dark:text-emerald-300">
                      {scheme.governmentLevel}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                      {scheme.category}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 dark:bg-amber-950/80 border border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-300">
                      {scheme.assistanceType}
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 px-2 py-0.5 rounded-md">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    {scheme.applicationDates.status}
                  </span>
                </div>

                {/* Scheme Title */}
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-base group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition">
                    {scheme.nameEn}
                  </h3>
                  <p className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold mt-0.5">
                    {scheme.nameTa}
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1">
                    {scheme.department}
                  </p>
                </div>

                {/* Financial Benefit Card */}
                <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-slate-950 border border-emerald-100 dark:border-slate-800/80 flex items-start gap-2.5">
                  <DollarSign className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider">
                      Financial Assistance / Subsidy
                    </span>
                    <p className="text-xs font-bold text-emerald-950 dark:text-emerald-300 mt-0.5">
                      {scheme.benefitSummary}
                    </p>
                    <span className="text-[10px] text-slate-600 dark:text-slate-500">
                      Max Benefit: ₹{scheme.financialBenefitMaxInr.toLocaleString("en-IN")} ({scheme.subsidyPercentage}% Subsidy)
                    </span>
                  </div>
                </div>

                {/* Eligibility Summary */}
                <div className="space-y-1 text-xs">
                  <span className="text-[11px] font-bold text-slate-800 dark:text-slate-300 block">
                    Key Eligibility:
                  </span>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                    • <strong>Priority:</strong> {scheme.eligibilityCriteria.genderPriority}<br />
                    • <strong>Income:</strong> {scheme.eligibilityCriteria.maxAnnualIncome ? `Under ₹${scheme.eligibilityCriteria.maxAnnualIncome.toLocaleString("en-IN")}/year` : "Open to all farmer income slabs"}<br />
                    • <strong>Land:</strong> {scheme.eligibilityCriteria.landholding}
                  </p>
                </div>

                {/* Required Documents Badges */}
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider">
                    Required Documents ({scheme.requiredDocuments.length})
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {scheme.requiredDocuments.slice(0, 3).map((doc, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700/60"
                      >
                        {doc}
                      </span>
                    ))}
                    {scheme.requiredDocuments.length > 3 && (
                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700/60">
                        +{scheme.requiredDocuments.length - 3} more
                      </span>
                    )}
                  </div>
                </div>

                {/* Official Source & Verification Tag */}
                <div className="pt-2.5 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1 font-medium">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    Verified: {scheme.lastVerifiedDate}
                  </span>
                  <span className="truncate max-w-[180px]">{scheme.officialSource}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={() => {
                    setSelectedSchemeForApp(scheme);
                    setAppModalOpen(true);
                  }}
                  className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 font-bold text-xs transition flex items-center justify-center gap-1.5 shadow-xs"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Apply / Enquire</span>
                </button>

                <a
                  href={scheme.officialPortalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs transition flex items-center justify-center"
                  title="Visit Official Government Portal"
                >
                  <ExternalLink className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ELIGIBILITY EVALUATOR MODAL */}
      {evalModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-6 shadow-2xl text-slate-900 dark:text-white">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  Instant Livestock Scheme Eligibility Calculator
                </h3>
              </div>
              <button
                onClick={() => setEvalModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEvaluate} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                    Your District (மாவட்டம்)
                  </label>
                  <select
                    value={farmerDistrict}
                    onChange={(e) => setFarmerDistrict(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {TN_DISTRICTS.filter((d) => d !== "All Districts").map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                    Annual Family Income (ஆண்டு வருமானம் ₹)
                  </label>
                  <input
                    type="number"
                    value={farmerIncome}
                    onChange={(e) => setFarmerIncome(e.target.value)}
                    placeholder="e.g. 68000"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                    Applicant Gender (விண்ணப்பதாரர்)
                  </label>
                  <select
                    value={farmerGender}
                    onChange={(e) => setFarmerGender(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="Female">Female / Woman Beneficiary (SHG / Priority)</option>
                    <option value="Male">Male Farmer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                    Social Category (வகைப்பாடு)
                  </label>
                  <select
                    value={farmerCategory}
                    onChange={(e) => setFarmerCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="SC/ST">SC / ST</option>
                    <option value="MBC">MBC / DNC</option>
                    <option value="BC">BC</option>
                    <option value="General">General / Others</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                    Cultivable Landholding (நில உடமை - ஏக்கர்)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={farmerLand}
                    onChange={(e) => setFarmerLand(e.target.value)}
                    placeholder="e.g. 0.5 (Less than 1 acre for free cow)"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="flex items-center gap-2 pt-6">
                  <input
                    type="checkbox"
                    id="jobcard-chk"
                    checked={hasJobCard}
                    onChange={(e) => setHasJobCard(e.target.checked)}
                    className="w-4 h-4 accent-emerald-600 rounded"
                  />
                  <label htmlFor="jobcard-chk" className="text-slate-700 dark:text-slate-300 font-medium">
                    Possess MGNREGS 100-Day Job Card (மகாத்மா காந்தி வேலை அட்டை)
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={evaluating}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 font-bold text-xs transition shadow-md"
              >
                {evaluating ? "Evaluating Official Rules..." : "Calculate My Matched Schemes"}
              </button>
            </form>

            {/* Results Display */}
            {evalResult && (
              <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900 dark:text-white">
                    Matching Results ({evalResult.eligibleCount} Eligible out of {evalResult.totalEvaluated})
                  </span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                    District: {evalResult.farmerProfileSummary.district}
                  </span>
                </div>

                <div className="space-y-2">
                  {evalResult.evaluations.map((item: any) => (
                    <div
                      key={item.schemeId}
                      className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
                        item.eligibilityStatus === "HIGHLY_ELIGIBLE"
                          ? "bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-500/50"
                          : item.eligibilityStatus === "ELIGIBLE_WITH_CONDITIONS"
                          ? "bg-amber-50/80 dark:bg-amber-950/40 border-amber-300 dark:border-amber-500/50"
                          : "bg-slate-50 dark:bg-slate-950/60 border-slate-200 dark:border-slate-800 opacity-70"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900 dark:text-white">{item.schemeName}</span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            item.eligibilityStatus === "HIGHLY_ELIGIBLE"
                              ? "bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950"
                              : item.eligibilityStatus === "ELIGIBLE_WITH_CONDITIONS"
                              ? "bg-amber-600 text-white dark:bg-amber-500 dark:text-slate-950"
                              : "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-400"
                          }`}
                        >
                          {item.matchScorePercent}% Match • {item.eligibilityStatus.replace(/_/g, " ")}
                        </span>
                      </div>

                      <p className="text-[11px] text-slate-700 dark:text-slate-300">
                        {item.benefitSummary}
                      </p>

                      {item.missingCriteria?.length > 0 && (
                        <div className="text-[10px] text-amber-700 dark:text-amber-300/90 pt-1">
                          ⚠️ Attention: {item.missingCriteria.join("; ")}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SCHEME APPLICATION MODAL */}
      {appModalOpen && selectedSchemeForApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-3xl w-full max-w-lg p-6 space-y-4 shadow-2xl text-slate-900 dark:text-white">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white text-base">
                  Apply / Express Interest
                </h3>
                <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                  {selectedSchemeForApp.nameEn}
                </p>
              </div>
              <button
                onClick={() => setAppModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-1 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {appSuccessMessage ? (
              <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-500/40 text-emerald-900 dark:text-emerald-300 text-xs flex items-start gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <p>{appSuccessMessage}</p>
              </div>
            ) : (
              <form onSubmit={handleApply} className="space-y-3 text-xs">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                    Applicant Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={appName}
                    onChange={(e) => setAppName(e.target.value)}
                    placeholder="e.g. K. Balamurugan"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                    Contact Mobile Number (WhatsApp)
                  </label>
                  <input
                    type="tel"
                    required
                    value={appMobile}
                    onChange={(e) => setAppMobile(e.target.value)}
                    placeholder="e.g. 9443187210"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                      Target Animal Count
                    </label>
                    <input
                      type="number"
                      value={appAnimalCount}
                      onChange={(e) => setAppAnimalCount(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                      District / Block
                    </label>
                    <input
                      type="text"
                      value={farmerDistrict}
                      readOnly
                      className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                    Additional Information / SHG Details
                  </label>
                  <textarea
                    rows={2}
                    value={appNotes}
                    onChange={(e) => setAppNotes(e.target.value)}
                    placeholder="Mention if member of Kudumbashree / Mahalir Thittam SHG or MGNREGS card holder..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400">
                  ℹ️ This expression of interest is stored in your AgroAI dossier and routed to the corresponding District Animal Husbandry Extension Office.
                </div>

                <button
                  type="submit"
                  disabled={submittingApp}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 font-bold text-xs transition shadow-md flex items-center justify-center gap-1.5"
                >
                  {submittingApp ? (
                    "Generating Official Tracking ID..."
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Submit Application Interest</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

