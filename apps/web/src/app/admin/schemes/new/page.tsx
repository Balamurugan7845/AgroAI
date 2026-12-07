"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AdminControlCenterHeader } from "@/components/admin/AdminControlCenterHeader";
import { apiRequest } from "@/lib/api-client";
import {
  Landmark,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Save,
  FileCheck2,
  IndianRupee,
  Link as LinkIcon,
  ShieldCheck,
  Building,
  HelpCircle,
  FileText,
  Sparkles,
} from "lucide-react";

const SCHEME_CATEGORIES = [
  { value: "subsidy", label: "Direct Financial Subsidy (மானியம்)" },
  { value: "credit", label: "Kisan Credit / Concessional Loan (கடன் உதவி)" },
  { value: "mechanization", label: "Agricultural Machinery Subsidy (இயந்திரமயமாக்கல்)" },
  { value: "irrigation", label: "Micro Irrigation & Drip (நுண்ணீர்ப் பாசனம்)" },
  { value: "insurance", label: "Crop Insurance / PMFBY (பயிர் காப்பீடு)" },
  { value: "seeds", label: "Certified Seed Distribution (சான்று பெற்ற விதைகள்)" },
  { value: "organic", label: "Organic Farming & Soil Health (இயற்கை வேளாண்மை)" },
];

const STANDARD_DOCUMENTS = [
  "Aadhaar Card",
  "Land Patta / Chitta",
  "Bank Passbook (Aadhaar linked)",
  "Passport Size Photograph",
  "Ration Card / Smart Card",
  "Soil Health Card",
  "Small / Marginal Farmer Certificate",
  "Crop Sowing Certificate (VAO)",
];

export default function AdminNewSchemePage() {
  const router = useRouter();

  // Basic Details
  const [code, setCode] = useState(`TN-AGRI-${Date.now().toString().slice(-4)}`);
  const [nameEn, setNameEn] = useState("");
  const [nameTa, setNameTa] = useState("");
  const [department, setDepartment] = useState("Department of Agriculture, Tamil Nadu");
  const [category, setCategory] = useState("subsidy");

  // Benefits & Eligibility
  const [maxBenefitInr, setMaxBenefitInr] = useState("35000");
  const [benefitSummary, setBenefitSummary] = useState("");
  const [eligibilitySummary, setEligibilitySummary] = useState("Small and marginal farmers holding verified patta land");

  // Descriptions
  const [descriptionEn, setDescriptionEn] = useState("");
  const [descriptionTa, setDescriptionTa] = useState("");

  // Documents & Links
  const [selectedDocs, setSelectedDocs] = useState<string[]>([
    "Aadhaar Card",
    "Land Patta / Chitta",
    "Bank Passbook (Aadhaar linked)",
  ]);
  const [officialPortalUrl, setOfficialPortalUrl] = useState("https://agritech.tnau.ac.in");
  const [publishImmediately, setPublishImmediately] = useState(true);

  // States
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const toggleDocument = (doc: string) => {
    setSelectedDocs((prev) =>
      prev.includes(doc) ? prev.filter((d) => d !== doc) : [...prev, doc]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const trimmedEn = nameEn.trim();
    const trimmedTa = nameTa.trim();

    if (!trimmedEn || !trimmedTa) {
      setError("Please provide both English and Tamil titles for the scheme.");
      return;
    }

    if (!benefitSummary.trim() || !eligibilitySummary.trim()) {
      setError("Please provide both Benefit Summary and Eligibility Summary.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        code: code.trim().toUpperCase(),
        name_en: trimmedEn,
        name_ta: trimmedTa,
        department: department.trim(),
        category,
        financialBenefitMaxInr: parseFloat(maxBenefitInr) || 0,
        benefit_summary: benefitSummary.trim(),
        eligibility_summary: eligibilitySummary.trim(),
        description_en: descriptionEn.trim() || benefitSummary.trim(),
        description_ta: descriptionTa.trim() || trimmedTa,
        required_documents: selectedDocs,
        official_portal_url: officialPortalUrl.trim() || "https://agritech.tnau.ac.in",
        isActive: publishImmediately,
      };

      await apiRequest("/admin/schemes", {
        method: "POST",
        body: payload,
      });

      setSuccess(`Government Scheme "${trimmedEn}" successfully created and saved! Redirecting to CMS...`);
      setTimeout(() => {
        router.push("/admin/schemes");
      }, 1500);
    } catch (err: any) {
      setError(err?.message || "Failed to create government scheme. Verify code and inputs.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-5xl mx-auto pb-20">
        {/* Admin Navigation Hub */}
        <AdminControlCenterHeader activeTab="schemes" />

        {/* Back Link & Header */}
        <div className="pb-4 border-b border-[var(--border)]">
          <Link
            href="/admin/schemes"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#168653] dark:text-[#00F5A0] hover:underline mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Schemes CMS Directory
          </Link>
          <h1 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] tracking-tight flex items-center gap-2.5">
            <span className="p-2.5 rounded-2xl bg-[#168653]/15 text-[#168653] dark:text-[#00F5A0]">
              <Landmark className="w-6 h-6" />
            </span>
            Publish New Government Agricultural Scheme
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Publish verified central and Tamil Nadu welfare schemes, subsidies, and eligibility rules.
          </p>
        </div>

        {/* Feedback Banners */}
        {error && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-[#00F5A0] text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Identification */}
          <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-[var(--border)]">
              <Building className="w-4 h-4 text-[#168653]" />
              1. Scheme Identification & Department
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                  Scheme Code *
                </label>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-mono font-bold text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                  Scheme Title (English) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Tamil Nadu Micro Irrigation Scheme"
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                  Scheme Title (Tamil) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. தமிழ்நாடு நுண்ணீர்ப் பாசனத் திட்டம்"
                  value={nameTa}
                  onChange={(e) => setNameTa(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                  Governing Department
                </label>
                <input
                  type="text"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                  Scheme Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-semibold text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653]"
                >
                  {SCHEME_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1 flex items-center gap-1">
                  <IndianRupee className="w-3.5 h-3.5 text-[#168653]" />
                  Max Financial Benefit (₹ INR)
                </label>
                <input
                  type="number"
                  value={maxBenefitInr}
                  onChange={(e) => setMaxBenefitInr(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-semibold text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653]"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Benefit & Eligibility Specs */}
          <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-[var(--border)]">
              <ShieldCheck className="w-4 h-4 text-[#168653]" />
              2. Subsidy Benefits & Eligibility Criteria
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                  Benefit Summary (English) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 100% subsidy for small/marginal farmers and 75% subsidy for other farmers on micro-irrigation systems"
                  value={benefitSummary}
                  onChange={(e) => setBenefitSummary(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                  Eligibility Criteria Summary *
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="e.g. Cultivating farmers holding active land patta in Tamil Nadu. Water source must be operational."
                  value={eligibilitySummary}
                  onChange={(e) => setEligibilitySummary(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653] resize-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                    Full Description (English)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Provide full operational details, implementing guidelines, and quota criteria..."
                    value={descriptionEn}
                    onChange={(e) => setDescriptionEn(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653] resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                    Full Description (Tamil)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="திட்டத்தின் முழுமையான விவரங்கள் மற்றும் விண்ணப்பிக்கும் நடைமுறைகள்..."
                    value={descriptionTa}
                    onChange={(e) => setDescriptionTa(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653] resize-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Documentation & Verification */}
          <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-[var(--border)]">
              <FileCheck2 className="w-4 h-4 text-[#168653]" />
              3. Required Documentation & Official Portal
            </h2>

            <div>
              <label className="block text-xs font-bold text-[var(--text-primary)] mb-2">
                Mandatory Supporting Documents (Click to toggle)
              </label>
              <div className="flex flex-wrap gap-2">
                {STANDARD_DOCUMENTS.map((doc) => {
                  const isSelected = selectedDocs.includes(doc);
                  return (
                    <button
                      key={doc}
                      type="button"
                      onClick={() => toggleDocument(doc)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                        isSelected
                          ? "bg-[#168653] text-white border-[#00F5A0] shadow-sm"
                          : "bg-white dark:bg-[#101A15] text-[var(--text-secondary)] border-[var(--border)] hover:border-[#168653]"
                      }`}
                    >
                      {isSelected ? "✓ " : "+ "}
                      {doc}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[var(--border)]">
              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1 flex items-center gap-1">
                  <LinkIcon className="w-3.5 h-3.5 text-[#168653]" />
                  Official Application / Portal URL
                </label>
                <input
                  type="url"
                  placeholder="https://www.tnagrisnet.tn.gov.in"
                  value={officialPortalUrl}
                  onChange={(e) => setOfficialPortalUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653]"
                />
              </div>

              <div className="flex items-center gap-3 pt-5">
                <input
                  type="checkbox"
                  id="publishStatus"
                  checked={publishImmediately}
                  onChange={(e) => setPublishImmediately(e.target.checked)}
                  className="w-4 h-4 rounded-sm border-[var(--border)] text-[#168653] focus:ring-[#168653]"
                />
                <label htmlFor="publishStatus" className="text-xs font-bold text-[var(--text-primary)] cursor-pointer">
                  Publish Live Immediately (Active for Farmers)
                </label>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--border)]">
            <Link
              href="/admin/schemes"
              className="px-5 py-2.5 rounded-xl border border-[var(--border)] bg-white dark:bg-[#101A15] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all cursor-pointer"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#168653] to-[#00F5A0] text-slate-950 text-xs font-black shadow-md hover:opacity-95 transition-all flex items-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{submitting ? "Publishing Scheme..." : "Publish Government Scheme"}</span>
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}

