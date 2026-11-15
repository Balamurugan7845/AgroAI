"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { apiRequest } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth-context";
import {
  Landmark,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileText,
  ExternalLink,
  Sparkles,
  Building2,
  Calendar,
  Phone,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  HelpCircle,
  ListOrdered,
  Layers,
  Info
} from "lucide-react";

interface SchemeDetail {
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
  ineligibility_en?: string;
  ineligibility_ta?: string;
  required_documents: Array<{ id: string; name: string; name_ta?: string; required: boolean }>;
  application_mode: string;
  portal_url?: string;
  offline_office_info?: string;
  contact_details?: string;
  deadline?: string;
  official_source_name: string;
  official_source_url: string;
  verification_status: string;
  last_verified_date: string;
  version: number;
  is_saved?: boolean;
}

interface ApplicationGuide {
  scheme_id: number;
  scheme_name: string;
  steps: Array<{
    step_number: number;
    title: string;
    title_ta: string;
    instructions: string;
    instructions_ta: string;
    required_documents: string[];
    official_portal_or_office: string;
    common_mistakes: string;
  }>;
}

function getFallbackGuide(schemeId: string, schemeName: string): ApplicationGuide {
  return {
    scheme_id: Number(schemeId) || 1,
    scheme_name: schemeName,
    steps: [
      {
        step_number: 1,
        title: "Document Collation & Revenue Record Verification",
        title_ta: "வருவாய் ஆவணங்கள் மற்றும் சான்றுகள் சரிபார்த்தல்",
        instructions: "Download and verify the latest computer-generated Patta / Chitta from TN e-Services (eservices.tn.gov.in). Ensure applicant name exactly matches Aadhaar Card and Bank Passbook.",
        instructions_ta: "eservices.tn.gov.in இணையதளத்தில் இருந்து கணினி சிட்டா மற்றும் பட்டா நகலை பதிவிறக்கவும். பட்டாவில் உள்ள பெயர் மற்றும் ஆதார் அட்டை பெயர் ஒன்றாக இருக்க வேண்டும்.",
        required_documents: ["Patta / Chitta", "Aadhaar Card", "Bank Passbook"],
        official_portal_or_office: "Any e-Sevai Centre or eservices.tn.gov.in",
        common_mistakes: "Using outdated handwritten patta without survey sub-division verification.",
      },
      {
        step_number: 2,
        title: "Online Portal Registration or Uzhavan App Filing",
        title_ta: "உழவன் செயலி அல்லது அரசு போர்ட்டல் மூலம் விண்ணப்பித்தல்",
        instructions: "Log in using your Aadhaar registered mobile OTP or Uzhavan App. Fill in field plot survey numbers, crop name, and bank details.",
        instructions_ta: "அரசு இணையதளத்தில் அல்லது உழவன் செயலியில் உள்நுழைந்து சர்வே எண், சாகுபடி பரப்பளவு மற்றும் வங்கி விவரங்களை உள்ளிடவும்.",
        required_documents: ["Active Mobile OTP", "Survey Number & Sub-division"],
        official_portal_or_office: "Uzhavan App or Official Portal",
        common_mistakes: "Entering incorrect IFSC code or non-Aadhaar seeded bank account number.",
      },
      {
        step_number: 3,
        title: "Field Verification by Village Administrative Officer (VAO) & Agronomist",
        title_ta: "கிராம நிர்வாக அலுவலர் (VAO) மற்றும் வேளாண் அலுவலர் நேரடி கள ஆய்வு",
        instructions: "The Assistant Agricultural Officer (AAO) or Assistant Director of Horticulture conducts GPS geo-tagged inspection of your farm to verify active cultivation and water source feasibility.",
        instructions_ta: "உதவி வேளாண்மை அலுவலர் அல்லது தோட்டக்கலை அலுவலர் வயலுக்கு நேரடியாக வந்து ஜி.பி.எஸ் புகைப்படம் மற்றும் நீர் ஆதாரங்களை ஆய்வு செய்வார்.",
        required_documents: ["FMB Sketch", "Field Water Source Inspection"],
        official_portal_or_office: "Block Agricultural Extension Centre (ADA Office)",
        common_mistakes: "Delaying physical inspection scheduling or failing to mark field boundary stones.",
      },
      {
        step_number: 4,
        title: "Administrative Sanction & Direct Benefit Subsidy Credit",
        title_ta: "அரசு நிர்வாக அனுமதி ஆணை மற்றும் நேரடி மானியம் விடுவிப்பு",
        instructions: "Upon approval, the formal Sanction Order is generated. Capital subsidies are paid directly to verified suppliers or cash incentives are credited via DBT directly into your bank account.",
        instructions_ta: "ஒப்புதல் கிடைத்தவுடன் பணி ஆணை அல்லது மானியத் தொகை நேரடியாக உங்கள் ஆதார் இணைக்கப்பட்ட வங்கிக் கணக்கில் வரவு வைக்கப்படும்.",
        required_documents: ["Sanction Order Copy", "Installation Certificate"],
        official_portal_or_office: "District Joint Director of Agriculture (JDA Office)",
        common_mistakes: "Not checking SMS notifications or maintaining inactive bank accounts.",
      },
    ],
  };
}

function SchemeDetailContent() {
  const params = useParams();
  const router = useRouter();
  const { language, t } = useI18n();
  const { user } = useAuth();
  const schemeId = params.id as string;

  const [scheme, setScheme] = useState<SchemeDetail | null>(null);
  const [guide, setGuide] = useState<ApplicationGuide | null>(null);
  const [loading, setLoading] = useState(true);
  const [trackingAdded, setTrackingAdded] = useState(false);

  useEffect(() => {
    if (schemeId) {
      loadSchemeData();
    }
  }, [schemeId]);

  const loadSchemeData = async () => {
    setLoading(true);
    let loadedScheme: SchemeDetail | null = null;
    let loadedGuide: ApplicationGuide | null = null;

    try {
      loadedScheme = await apiRequest(`/api/v1/schemes/${schemeId}`);
    } catch (err) {
      console.warn("Direct scheme fetch failed, using fallback", err);
    }

    try {
      loadedGuide = await apiRequest(`/api/v1/schemes/${schemeId}/application-guide`);
    } catch (err) {
      console.warn("Application guide fetch failed, generating fallback guide", err);
    }

    // Assign scheme
    if (loadedScheme && (loadedScheme.name_en || (loadedScheme as any).nameEn)) {
      setScheme(loadedScheme);
      if (loadedGuide && loadedGuide.steps && loadedGuide.steps.length > 0) {
        setGuide(loadedGuide);
      } else {
        const schemeTitle = loadedScheme?.name_en || "Tamil Nadu Agricultural Scheme";
        setGuide(getFallbackGuide(schemeId, schemeTitle));
      }
    } else {
      setScheme(null);
    }

    setLoading(false);
  };

  const handleToggleSave = async () => {
    if (!user) {
      alert(language === "ta" ? "திட்டத்தை சேமிக்க தயவுசெய்து உள்நுழையவும்." : "Please sign in or register to bookmark schemes to your profile.");
      return;
    }
    if (!scheme) return;
    try {
      if (scheme.is_saved) {
        await apiRequest(`/api/v1/schemes/${scheme.id}/save`, { method: "DELETE" });
        setScheme({ ...scheme, is_saved: false });
      } else {
        await apiRequest(`/api/v1/schemes/${scheme.id}/save`, {
          method: "POST",
          body: JSON.stringify({ notes: "Saved from detail view" })
        });
        setScheme({ ...scheme, is_saved: true });
      }
    } catch (err) {
      console.error("Error saving scheme", err);
    }
  };

  const handleAddToTracker = async () => {
    if (!user) {
      alert(language === "ta" ? "விண்ணப்ப நிலையை கண்காணிக்க தயவுசெய்து உள்நுழையவும்." : "Please sign in or register to track this scheme application.");
      return;
    }
    if (!scheme) return;
    try {
      await apiRequest("/api/v1/schemes/tracker", {
        method: "POST",
        body: JSON.stringify({
          scheme_id: scheme.id,
          status: "interested",
          farmer_notes: "Added to tracker from official dossier."
        })
      });
      setTrackingAdded(true);
      setTimeout(() => router.push("/scheme-tracker"), 800);
    } catch (err) {
      console.error("Failed to add scheme to tracker", err);
    }
  };

  if (loading) {
    return (
      <div className="py-24 flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin mb-3" />
        <span className="text-xs font-semibold text-slate-600">Loading verified scheme dossier...</span>
      </div>
    );
  }

  if (!scheme) {
    return (
      <div className="p-8 text-center bg-white dark:bg-[var(--surface)] rounded-3xl border border-slate-200 dark:border-[var(--border)] shadow-xl">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">Scheme not found</h2>
        <Link href="/schemes" className="mt-4 inline-block text-xs font-semibold text-[#00F5A0] hover:underline">
          &larr; Back to Scheme Directory
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
        {/* Navigation Breadcrumb & Back */}
        <div className="flex items-center justify-between">
          <Link
            href="/schemes"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-emerald-300 hover:text-emerald-700 dark:hover:text-[#00F5A0] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Schemes Directory</span>
          </Link>
          <div className="flex items-center gap-2">
            <button
              onClick={handleToggleSave}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                scheme.is_saved
                  ? "bg-[#00F5A0] text-slate-950 border-[#00F5A0] font-bold shadow-md"
                  : "border-slate-200 dark:border-[var(--border)] text-slate-700 dark:text-emerald-200 hover:bg-slate-50 dark:hover:bg-[var(--surface-muted)]"
              }`}
            >
              {scheme.is_saved ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
              <span>{scheme.is_saved ? "Saved" : "Save Scheme"}</span>
            </button>
            <Link
              href={`/scheme-assistant?scheme_id=${scheme.id}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#00F5A0] to-[#16A34A] text-slate-950 text-xs font-bold shadow-md shadow-[#00F5A0]/20 transition-all hover:opacity-95"
            >
              <Sparkles className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Check Eligibility</span>
            </Link>
          </div>
        </div>

        {/* Hero Card */}
        <div className="rounded-3xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] p-6 sm:p-8 shadow-xl">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
              scheme.government_level === "Central"
                ? "bg-blue-100 text-blue-800 dark:bg-[#22D3EE]/20 dark:text-[#22D3EE] border border-blue-200 dark:border-[#22D3EE]/40"
                : "bg-emerald-100 text-emerald-800 dark:bg-[#00F5A0]/20 dark:text-[#00F5A0] border border-emerald-200 dark:border-[#00F5A0]/40"
            }`}>
              {scheme.government_level === "Central" ? "Central Sector Scheme" : "Government of Tamil Nadu"}
            </span>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-[var(--surface-muted)] text-slate-700 dark:text-emerald-200 border border-slate-200 dark:border-[var(--border)]">
              {scheme.category}
            </span>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-[#00F5A0]/10 text-emerald-700 dark:text-[#00F5A0] flex items-center gap-1 border border-emerald-200 dark:border-[#00F5A0]/30 shadow-2xs">
              <ShieldCheck className="w-3.5 h-3.5 text-[#00F5A0]" /> Verified Official (v{scheme.version || 2})
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-snug tracking-tight">
            {language === "ta" ? scheme.name_ta : scheme.name_en}
          </h1>
          {language === "ta" && scheme.name_en && scheme.name_en !== scheme.name_ta ? (
            <p className="text-sm font-semibold text-emerald-700 dark:text-[#00F5A0] mt-1">
              {scheme.name_en}
            </p>
          ) : null}

          <p className="text-xs text-slate-500 dark:text-emerald-200/70 mt-3 flex items-center gap-1.5">
            <Building2 className="w-4 h-4 shrink-0 text-slate-400 dark:text-[#00F5A0]" />
            <span>{scheme.department_en}</span>
          </p>

          <p className="text-sm text-slate-700 dark:text-emerald-100/90 mt-4 leading-relaxed">
            {language === "ta" ? scheme.summary_ta : scheme.summary_en}
          </p>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-100 dark:border-[var(--border)] text-xs">
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[var(--surface-muted)] border border-slate-100 dark:border-[var(--border)]">
              <span className="text-slate-400 dark:text-emerald-300/60 font-medium block">Benefit Type</span>
              <strong className="text-slate-900 dark:text-white mt-0.5 block font-bold">{scheme.benefit_type}</strong>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[var(--surface-muted)] border border-slate-100 dark:border-[var(--border)]">
              <span className="text-slate-400 dark:text-emerald-300/60 font-medium block">Application Mode</span>
              <strong className="text-slate-900 dark:text-white mt-0.5 block font-bold">{scheme.application_mode}</strong>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[var(--surface-muted)] border border-slate-100 dark:border-[var(--border)]">
              <span className="text-slate-400 dark:text-emerald-300/60 font-medium block">Jurisdiction</span>
              <strong className="text-slate-900 dark:text-white mt-0.5 block font-bold">{scheme.state} ({scheme.district})</strong>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[var(--surface-muted)] border border-slate-100 dark:border-[var(--border)]">
              <span className="text-slate-400 dark:text-emerald-300/60 font-medium block">Last Verified</span>
              <strong className="text-emerald-700 dark:text-[#00F5A0] mt-0.5 block font-bold">
                {new Date(scheme.last_verified_date || Date.now()).toLocaleDateString()}
              </strong>
            </div>
          </div>
        </div>

        {/* Section 2: Benefits and Assistance */}
        <div className="rounded-3xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] p-6 shadow-xl">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
            <CheckCircle2 className="w-4 h-4 text-[#00F5A0]" />
            <span>Benefits and Financial Assistance</span>
          </h2>
          <div className="p-4.5 rounded-2xl bg-emerald-50 dark:bg-[var(--surface-muted)] border border-emerald-100 dark:border-[#00F5A0]/20 text-xs sm:text-sm text-emerald-950 dark:text-emerald-100 leading-relaxed font-medium">
            {language === "ta" ? scheme.benefit_details_ta : scheme.benefit_details_en}
          </div>
          <div className="mt-4">
            <h4 className="text-xs font-bold text-slate-500 dark:text-emerald-300/70 uppercase tracking-wider mb-2">Target Beneficiaries</h4>
            <div className="flex flex-wrap gap-2">
              {scheme.target_beneficiaries?.map((ben, i) => (
                <span key={i} className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-[var(--surface-muted)] text-slate-700 dark:text-emerald-200 border border-slate-200 dark:border-[var(--border)]">
                  {ben}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Section 3 & 4: Structured Eligibility & Ineligibility */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Eligibility Criteria */}
          <div className="rounded-3xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] p-6 shadow-xl">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-3">
              <CheckCircle2 className="w-4 h-4 text-[#00F5A0]" />
              <span>Who Can Apply (Eligibility)</span>
            </h2>
            <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-emerald-100/90">
              {scheme.eligibility_criteria?.min_land_acres !== undefined && (
                <li className="flex items-start gap-2">
                  <span className="text-[#00F5A0] font-bold">•</span>
                  <span>
                    Landholding Size: <strong className="text-slate-900 dark:text-white">{scheme.eligibility_criteria.min_land_acres} to {scheme.eligibility_criteria.max_land_acres} acres</strong>
                  </span>
                </li>
              )}
              {scheme.eligibility_criteria?.requires_land_ownership && (
                <li className="flex items-start gap-2">
                  <span className="text-[#00F5A0] font-bold">•</span>
                  <span>Must possess legal land ownership (Patta / Chitta in applicant's name).</span>
                </li>
              )}
              {scheme.eligibility_criteria?.requires_aadhaar_linked_bank && (
                <li className="flex items-start gap-2">
                  <span className="text-[#00F5A0] font-bold">•</span>
                  <span>Bank account must be Aadhaar-seeded with active NPCI DBT status.</span>
                </li>
              )}
              {scheme.eligibility_criteria?.requires_water_source && (
                <li className="flex items-start gap-2">
                  <span className="text-[#00F5A0] font-bold">•</span>
                  <span>Confirmed irrigation water source (open well or borewell with electricity/diesel pump).</span>
                </li>
              )}
              {scheme.eligibility_criteria?.allowed_crops && (
                <li className="flex items-start gap-2">
                  <span className="text-[#00F5A0] font-bold">•</span>
                  <span>
                    Supported Crops: {scheme.eligibility_criteria.allowed_crops.join(", ")}
                  </span>
                </li>
              )}
            </ul>
          </div>

          {/* Who Cannot Apply (Ineligibility) */}
          <div className="rounded-3xl border border-red-200 dark:border-rose-900/40 bg-red-50/30 dark:bg-[#2A1118]/60 p-6 shadow-xl">
            <h2 className="text-base font-bold text-red-900 dark:text-rose-300 flex items-center gap-2 mb-3">
              <XCircle className="w-4 h-4 text-rose-500" />
              <span>Who Cannot Apply (Ineligibility)</span>
            </h2>
            <p className="text-xs sm:text-sm text-red-900/90 dark:text-rose-200 leading-relaxed">
              {language === "ta"
                ? (scheme.ineligibility_ta || "குறிப்பிட்ட விதிமுறைகளை பூர்த்தி செய்யாதவர்கள் விண்ணப்பிக்க இயலாது.")
                : (scheme.ineligibility_en || "Institutional landholders or individuals not meeting the specified land and water conditions are ineligible.")}
            </p>
          </div>
        </div>

        {/* Section 5: Required Documents */}
        <div className="rounded-3xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] p-6 shadow-xl">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
            <FileText className="w-4 h-4 text-[#00F5A0]" />
            <span>Required Documents Checklist</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {scheme.required_documents?.map((doc, idx) => (
              <div key={idx} className="flex items-center gap-3 p-3.5 rounded-2xl border border-slate-200 dark:border-[var(--border)] bg-slate-50 dark:bg-[var(--surface-muted)]">
                <div className="w-7 h-7 rounded-xl bg-emerald-100 dark:bg-[#00F5A0]/20 text-emerald-800 dark:text-[#00F5A0] flex items-center justify-center font-bold text-xs shrink-0">
                  {idx + 1}
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-900 dark:text-white block">
                    {language === "ta" && doc.name_ta ? doc.name_ta : doc.name}
                  </span>
                  <span className="text-[10px] text-emerald-700 dark:text-[#00F5A0] font-semibold">
                    {doc.required ? "Mandatory Verification" : "Optional"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 6: Step-by-Step Application Guide */}
        {guide && guide.steps?.length > 0 && (
          <div className="rounded-3xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] p-6 shadow-xl">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
              <ListOrdered className="w-4 h-4 text-[#00F5A0]" />
              <span>Step-by-Step Application Procedure</span>
            </h2>
            <div className="space-y-4">
              {guide.steps.map((st) => (
                <div key={st.step_number} className="flex gap-4 p-4 rounded-2xl border border-slate-100 dark:border-[var(--border)] bg-slate-50/50 dark:bg-[var(--surface-muted)]">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#00F5A0] to-[#16A34A] text-slate-950 flex items-center justify-center font-black text-sm shrink-0 shadow-xs">
                    {st.step_number}
                  </div>
                  <div className="space-y-1.5 flex-1">
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                      {language === "ta" ? st.title_ta : st.title}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-emerald-100/80 leading-relaxed">
                      {language === "ta" ? st.instructions_ta : st.instructions}
                    </p>
                    <div className="text-[11px] text-slate-500 dark:text-emerald-300/70 pt-1 flex flex-wrap gap-x-4 gap-y-1">
                      <span><strong className="text-slate-700 dark:text-white">Portal/Office:</strong> {st.official_portal_or_office}</span>
                      {st.common_mistakes && (
                        <span className="text-amber-700 dark:text-[#FFB703] font-medium">
                          <strong>Avoid:</strong> {st.common_mistakes}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section 7, 8, 9, 10: Official Portals, Offline Offices, and Contacts */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-3xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] shadow-lg">
            <h3 className="text-xs font-bold text-slate-500 dark:text-[#00F5A0] uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <ExternalLink className="w-3.5 h-3.5 text-[#00F5A0]" /> Official Portal
            </h3>
            {scheme.portal_url ? (
              <a
                href={scheme.portal_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-emerald-700 dark:text-[#22D3EE] hover:underline break-all block"
              >
                {scheme.portal_url}
              </a>
            ) : (
              <span className="text-xs text-slate-500 dark:text-emerald-300/60">Offline direct submission</span>
            )}
          </div>

          <div className="p-5 rounded-3xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] shadow-lg">
            <h3 className="text-xs font-bold text-slate-500 dark:text-[#00F5A0] uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-[#00F5A0]" /> Offline Office Info
            </h3>
            <p className="text-xs text-slate-700 dark:text-emerald-100/90 leading-relaxed">
              {scheme.offline_office_info || "Local Block Agriculture Extension Centre (ADA Office)"}
            </p>
          </div>

          <div className="p-5 rounded-3xl border border-slate-200 dark:border-[var(--border)] bg-white dark:bg-[var(--surface)] shadow-lg">
            <h3 className="text-xs font-bold text-slate-500 dark:text-[#00F5A0] uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#00F5A0]" /> Helplines & Support
            </h3>
            <p className="text-xs text-slate-700 dark:text-emerald-100/90 leading-relaxed">
              {scheme.contact_details || "Kisan Call Centre: 1800-180-1551"}
            </p>
          </div>
        </div>

        {/* Section 12 & 14: Source Verification & Disclaimer */}
        <div className="p-5 rounded-3xl bg-slate-100 dark:bg-[var(--surface-muted)] border border-slate-200 dark:border-[var(--border)] text-xs space-y-2">
          <div className="flex items-center justify-between text-slate-600 dark:text-emerald-300">
            <span>
              <strong className="text-slate-800 dark:text-white">Verified Official Source:</strong> {scheme.official_source_name}
            </span>
            <a
              href={scheme.official_source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-700 dark:text-[#00F5A0] hover:underline font-semibold flex items-center gap-1"
            >
              Verify Source Circular <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-emerald-200/60 leading-relaxed">
            LEGAL DISCLAIMER: AgroAI computes preliminary eligibility and guidance based on officially published departmental circulars. Final sanctioning, inspection approvals, and disbursement of financial subsidies are determined exclusively by the respective government department upon submission.
          </p>
        </div>

        {/* Sticky Action Footer */}
        <div className="sticky bottom-20 md:bottom-4 z-30 p-4 rounded-3xl bg-white/95 dark:bg-[var(--surface)]/95 backdrop-blur border border-slate-200 dark:border-[var(--border)] shadow-xl flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            <span className="text-xs text-slate-500 dark:text-emerald-300/70 block">Ready to start your application?</span>
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              Track this scheme and check off required documents
            </span>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleAddToTracker}
              disabled={trackingAdded}
              className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00F5A0] to-[#16A34A] text-slate-950 text-xs font-bold shadow-md shadow-[#00F5A0]/20 transition-all hover:opacity-95 flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
              <span>{trackingAdded ? "Added to Tracker!" : "Add to My Application Tracker"}</span>
            </button>
            {scheme.portal_url && (
              <a
                href={scheme.portal_url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-[var(--border)] hover:bg-slate-50 dark:hover:bg-[var(--surface-muted)] text-slate-700 dark:text-emerald-200 text-xs font-semibold transition-colors flex items-center gap-1"
              >
                <span>Visit Portal</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>
  );
}

export default function SchemeDetailPage() {
  return (
    <DashboardLayout requireAuth={false} showSidebar={true}>
      <Suspense
        fallback={
          <div className="py-24 flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin mb-3" />
            <span className="text-xs font-semibold text-slate-600">Loading verified scheme dossier...</span>
          </div>
        }
      >
        <SchemeDetailContent />
      </Suspense>
    </DashboardLayout>
  );
}
