"use client";

import React, { useState } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useI18n } from "@/lib/i18n";
import {
  ShieldCheck,
  Lock,
  FileText,
  Eye,
  Server,
  KeyRound,
  Database,
  UserCheck,
  PhoneCall,
  Mail,
  Sprout,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  Globe,
  Camera,
  Layers,
  MapPin,
  Heart
} from "lucide-react";

export default function PrivacyPolicyPage() {
  const { language } = useI18n();
  const isTa = language === "ta";
  const [activeTab, setActiveTab] = useState<string>("overview");

  const lastUpdated = "November 15, 2026";
  const lastUpdatedTa = "15 நவம்பர் 2026";

  const sections = [
    {
      id: "overview",
      titleEn: "1. Data Sovereignty & Core Philosophy",
      titleTa: "1. உழவர் தரவு இறையாண்மை & கொள்கை",
      icon: ShieldCheck,
      contentEn: (
        <div className="space-y-4 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
          <p>
            At <strong className="text-[var(--text-primary)] font-bold">AgroAI</strong>, we hold an uncompromising commitment to farmer data sovereignty. Agricultural data — including farm plot GPS coordinates, soil fertility analyses, crop yields, and financial records — belongs strictly to the farmer who cultivates the land.
          </p>
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-900 dark:text-emerald-200 space-y-2">
            <div className="flex items-center gap-2 font-black text-xs sm:text-sm text-emerald-700 dark:text-[#00F5A0]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Zero-Commercialization Guarantee (பூஜ்ஜிய வணிக உத்தரவாதம்)</span>
            </div>
            <p className="text-xs leading-relaxed">
              AgroAI never sells, rents, monetizes, or brokers farmer data, soil records, or harvest forecasts to commercial brokers, advertising networks, or predatory financial intermediaries.
            </p>
          </div>
        </div>
      ),
      contentTa: (
        <div className="space-y-4 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
          <p>
            <strong className="text-[var(--text-primary)] font-bold">AgroAI</strong> தளத்தில், உழவர்களின் தரவு இறையாண்மைக்கு (Data Sovereignty) முதலிடம் அளிக்கிறோம். நிலத்தின் எல்லைகள், ஜிபிஎஸ் குறியீடுகள், மண் பரிசோதனை முடிவுகள், மகசூல் மற்றும் வரவு-செலவுத் தரவுகள் அனைத்தும் நிலத்தை உழும் விவசாயிக்கே முழுமையாகச் சொந்தமானது.
          </p>
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-900 dark:text-emerald-200 space-y-2">
            <div className="flex items-center gap-2 font-black text-xs sm:text-sm text-emerald-700 dark:text-[#00F5A0]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>பூஜ்ஜிய வணிக உத்தரவாதம் (Zero Commercialization)</span>
            </div>
            <p className="text-xs leading-relaxed">
              விவசாயிகளின் தனிப்பட்ட தகவல்களையோ அல்லது பண்ணைத் தரவுகளையோ எந்தவொரு விளம்பர நிறுவனங்களுக்கும், மூன்றாம் தரப்பு தரவுத் தரகர்களுக்கும் AgroAI ஒருபோதும் விற்பனை செய்யாது.
            </p>
          </div>
        </div>
      )
    },
    {
      id: "data-collection",
      titleEn: "2. Agricultural Data We Process",
      titleTa: "2. நாங்கள் கையாளும் வேளாண் தரவுகள்",
      icon: Database,
      contentEn: (
        <div className="space-y-4 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
          <p>To deliver precision agronomic advisories, STCR fertilizer doses, and AWD irrigation schedules, AgroAI processes:</p>
          <ul className="space-y-2 list-disc list-inside ml-2">
            <li><strong className="text-[var(--text-primary)]">Farmer Profile Data:</strong> Full name, verified mobile number, email address, preferred language (Tamil/English), and primary district.</li>
            <li><strong className="text-[var(--text-primary)]">Land & Plot Geometry:</strong> Survey numbers, parcel boundaries, estimated acreage, soil classification, and water source telemetry.</li>
            <li><strong className="text-[var(--text-primary)]">Soil Health Diagnostics:</strong> Nitrogen (N), Phosphorus (P), Potassium (K), Soil pH, Electrical Conductivity, and Organic Carbon percentages.</li>
            <li><strong className="text-[var(--text-primary)]">Cultivation & Diary Logs:</strong> Sowing dates, crop variety, irrigation frequency, fertilizer applications, and harvesting outcomes.</li>
          </ul>
        </div>
      ),
      contentTa: (
        <div className="space-y-4 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
          <p>துல்லியமான பயிர் ஆலோசனை, உர அளவு கணக்கீடுகள் மற்றும் பாசன அட்டவணைகளை வழங்க பின்வரும் தரவுகள் செயலாக்கப்படுகின்றன:</p>
          <ul className="space-y-2 list-disc list-inside ml-2">
            <li><strong className="text-[var(--text-primary)]">உழவர் சுயவிவரம்:</strong> பெயர், சரிபார்க்கப்பட்ட கைபேசி எண், மின்னஞ்சல், விருப்ப மொழி (தமிழ்/ஆங்கிலம்) மற்றும் மாவட்டம்.</li>
            <li><strong className="text-[var(--text-primary)]">நிலம் & நில அடுக்குகள்:</strong> புல எண் (Survey No), நிலப்பரப்பு, மண் வகை மற்றும் நீர்ப்பாசன வசதிகள்.</li>
            <li><strong className="text-[var(--text-primary)]">மண் வளப் பரிசோதனை:</strong> தழைச்சத்து (N), மணிச்சத்து (P), சாம்பல்சத்து (K), மண்ணின் கார அமிலத்தன்மை (pH) மற்றும் கரிமக் கரிமம்.</li>
            <li><strong className="text-[var(--text-primary)]">பயிர் நாட்குறிப்பு:</strong> விதைப்புத் தேதி, பயிர் ரகம், உரமிடுதல் மற்றும் அறுவடை விவரங்கள்.</li>
          </ul>
        </div>
      )
    },
    {
      id: "vault-security",
      titleEn: "3. Land Records Vault & Document Encryption",
      titleTa: "3. ஆவணக் காப்பகம் & பட்டா/சிட்டா பாதுகாப்பு",
      icon: Lock,
      contentEn: (
        <div className="space-y-4 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
          <p>
            Farmer land documents — including Patta, Chitta, FMB cadastral sketches, and A-Register extracts — are secured under strict zero-trust parameters:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="p-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] space-y-1">
              <span className="font-bold text-xs text-[var(--text-primary)] block">Private Cloud Storage</span>
              <p className="text-[11px] text-[var(--text-secondary)]">Documents reside in private S3 storage buckets with zero public HTTP read access.</p>
            </div>
            <div className="p-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] space-y-1">
              <span className="font-bold text-xs text-[var(--text-primary)] block">Short-Lived Signed URLs</span>
              <p className="text-[11px] text-[var(--text-secondary)]">Download links automatically expire after 15 minutes to eliminate persistent URL leakage.</p>
            </div>
            <div className="p-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] space-y-1">
              <span className="font-bold text-xs text-[var(--text-primary)] block">Immutable Access Auditing</span>
              <p className="text-[11px] text-[var(--text-secondary)]">Every view, download, or inspection is immutably logged with user identity, timestamp, and IP address in <code>DocumentAccessLog</code>.</p>
            </div>
            <div className="p-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] space-y-1">
              <span className="font-bold text-xs text-[var(--text-primary)] block">Official Verification Workflow</span>
              <p className="text-[11px] text-[var(--text-secondary)]">Uploaded land titles remain tagged as <em>Pending Verification</em> until reviewed by certified agricultural personnel.</p>
            </div>
          </div>
        </div>
      ),
      contentTa: (
        <div className="space-y-4 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
          <p>
            பட்டா, சிட்டா, புல வரைபடம் (FMB) மற்றும் 'அ' பதிவேடு போன்ற நில உரிமை ஆவணங்கள் அதியுயர் பாதுகாப்புடன் பாதுகாக்கப்படுகின்றன:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="p-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] space-y-1">
              <span className="font-bold text-xs text-[var(--text-primary)] block">தனிநபர் கிளவுட் காப்பகம்</span>
              <p className="text-[11px] text-[var(--text-secondary)]">பொதுவெளி இணைப்புகள் ஏதுமின்றி பிரத்யேக தனிப்பட்ட கிளவுட் சேமிப்பகத்தில் வைக்கப்படுகிறது.</p>
            </div>
            <div className="p-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] space-y-1">
              <span className="font-bold text-xs text-[var(--text-primary)] block">15-நிமிட தற்காலிக இணைப்புகள்</span>
              <p className="text-[11px] text-[var(--text-secondary)]">பதிவிறக்க இணைப்புகள் 15 நிமிடங்களில் தானாக காலாவதியாகி பாதுகாப்பை உறுதி செய்கின்றன.</p>
            </div>
            <div className="p-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] space-y-1">
              <span className="font-bold text-xs text-[var(--text-primary)] block">பார்வையிடல் பதிவு (Audit Trail)</span>
              <p className="text-[11px] text-[var(--text-secondary)]">ஆவணங்களை யார் பார்வையிட்டார்கள் என்ற விவரம் நேரம் மற்றும் ஐபியுடன் பதிவு செய்யப்படுகிறது.</p>
            </div>
            <div className="p-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] space-y-1">
              <span className="font-bold text-xs text-[var(--text-primary)] block">அரசு அலுவலர் சரிபார்ப்பு</span>
              <p className="text-[11px] text-[var(--text-secondary)]">அங்கீகரிக்கப்பட்ட வேளாண் அலுவலர்களால் மட்டுமே ஆவணங்கள் சரிபார்க்கப்பட்டு சான்றளிக்கப்படும்.</p>
            </div>
          </div>
        </div>
      )
    },
    {
      id: "cv-pathology",
      titleEn: "4. Leaf Pathology & Camera Processing",
      titleTa: "4. இலை நோய் கண்டறிதல் & கேமரா பாதுகாப்பு",
      icon: Camera,
      contentEn: (
        <div className="space-y-4 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
          <p>
            When utilizing the Plant Disease Detection feature, uploaded leaf photos are analyzed in-process for diagnostic purposes:
          </p>
          <ul className="space-y-2 list-disc list-inside ml-2">
            <li><strong className="text-[var(--text-primary)]">Pre-Flight Quality Check:</strong> OpenCV analyzes blur, contrast, sharpness, and leaf area to protect farmers from incorrect automated diagnostics.</li>
            <li><strong className="text-[var(--text-primary)]">Diagnostic Inference:</strong> Images are matched against validated TNAU fungal/bacterial leaf spot patterns.</li>
            <li><strong className="text-[var(--text-primary)]">Officer Escalation Consent:</strong> Photos are only transmitted to district agricultural extension officers when the farmer triggers the official escalation workflow.</li>
          </ul>
        </div>
      ),
      contentTa: (
        <div className="space-y-4 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
          <p>
            பயிர் நோய் கண்டறியும் கருவியைப் பயன்படுத்தும் போது பதிவேற்றப்படும் இலை புகைப்படங்கள் துல்லியமாகப் பரிசோதிக்கப்படுகின்றன:
          </p>
          <ul className="space-y-2 list-disc list-inside ml-2">
            <li><strong className="text-[var(--text-primary)]">படத் தரப் பரிசோதனை:</strong> புகைப்படம் மங்கலாகவோ அல்லது இருட்டாகவோ உள்ளதா என்பதை OpenCV உறுதிசெய்கிறது.</li>
            <li><strong className="text-[var(--text-primary)]">நோயறிதல்:</strong> தமிழ்நாடு வேளாண்மைப் பல்கலைக்கழக (TNAU) வழிகாட்டுதலின்படி நோயின் அறிகுறி கண்டறியப்படுகிறது.</li>
            <li><strong className="text-[var(--text-primary)]">அலுவலர் உதவிக்கு அனுப்புதல்:</strong> விவசாயியின் அனுமதியுடன் மட்டுமே புகைப்படம் வட்டார வேளாண்மை அலுவலருக்கு மின்னஞ்சல் மூலம் பகிரப்படும்.</li>
          </ul>
        </div>
      )
    },
    {
      id: "security-2fa",
      titleEn: "5. Account Security & Two-Factor Authentication (2FA)",
      titleTa: "5. கணக்கு பாதுகாப்பு & இருகாரணி அங்கீகாரம் (2FA)",
      icon: KeyRound,
      contentEn: (
        <div className="space-y-4 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
          <p>
            AgroAI implements bank-grade multi-factor authentication protocols:
          </p>
          <ul className="space-y-2 list-disc list-inside ml-2">
            <li><strong className="text-[var(--text-primary)]">RFC 6238 TOTP:</strong> Supports Google Authenticator, Microsoft Authenticator, and Authy with live QR code enrollment.</li>
            <li><strong className="text-[var(--text-primary)]">Hashed Single-Use Recovery Codes:</strong> Emergency backup codes are stored as irreversible SHA-256 hashes.</li>
            <li><strong className="text-[var(--text-primary)]">Active Device Monitoring:</strong> Inspect all logged-in browsers and remote-terminate unrecognized sessions with one click.</li>
            <li><strong className="text-[var(--text-primary)]">Security Audit Logging:</strong> Critical events (logins, password resets, MFA status changes) are recorded in <code>SecurityAuditLog</code>.</li>
          </ul>
        </div>
      ),
      contentTa: (
        <div className="space-y-4 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
          <p>
            விவசாயிகளின் கணக்குகளைப் பாதுகாக்க வங்கித் தரம் வாய்ந்த பாதுகாப்பு அம்சங்கள் நடைமுறைப்படுத்தப்பட்டுள்ளன:
          </p>
          <ul className="space-y-2 list-disc list-inside ml-2">
            <li><strong className="text-[var(--text-primary)]">இரு-காரணி அங்கீகாரம் (TOTP 2FA):</strong> Google Authenticator, Microsoft Authenticator செயலிகள் மூலம் கூடுதல் பாதுகாப்பு.</li>
            <li><strong className="text-[var(--text-primary)]">மீட்புக் குறியீடுகள் (Recovery Codes):</strong> அவசர காலங்களில் பயன்படுத்த 10 பாதுகாப்பான மறைகுறியிடப்பட்ட ஒருமுறை குறியீடுகள்.</li>
            <li><strong className="text-[var(--text-primary)]">சாதனக் கட்டுப்பாடு:</strong> உங்கள் கணக்கில் உள்நுழைந்துள்ள சாதனங்களைக் கண்காணித்து, தேவையற்ற அமர்வுகளை உடனடியாக ரத்து செய்யலாம்.</li>
          </ul>
        </div>
      )
    },
    {
      id: "farmer-rights",
      titleEn: "6. Farmer Rights & Data Portability",
      titleTa: "6. உழவர் உரிமைகள் & தரவு நீக்கம்",
      icon: UserCheck,
      contentEn: (
        <div className="space-y-4 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
          <p>Every registered farmer retains full control over their agricultural records:</p>
          <ul className="space-y-2 list-disc list-inside ml-2">
            <li><strong className="text-[var(--text-primary)]">Right to Access:</strong> View all recorded farm data, soil history, and diary entries at any time.</li>
            <li><strong className="text-[var(--text-primary)]">Right to Rectification:</strong> Edit or correct any inaccurate land parcel dimensions or soil test values.</li>
            <li><strong className="text-[var(--text-primary)]">Right to Erasure (Right to be Forgotten):</strong> Request complete account and document deletion from our active systems upon verification.</li>
            <li><strong className="text-[var(--text-primary)]">Data Portability:</strong> Export soil and crop advisory history into structured format for university or bank credit assessments.</li>
          </ul>
        </div>
      ),
      contentTa: (
        <div className="space-y-4 text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
          <p>பதிவுசெய்த ஒவ்வொரு விவசாயிக்கும் தனது தரவுகள் மீது முழு உரிமை உண்டு:</p>
          <ul className="space-y-2 list-disc list-inside ml-2">
            <li><strong className="text-[var(--text-primary)]">பார்வையிடும் உரிமை:</strong> தனது அனைத்து பண்ணைத் தரவுகளையும் எந்நேரமும் முழுமையாகப் பார்வையிடலாம்.</li>
            <li><strong className="text-[var(--text-primary)]">திருத்தம் செய்யும் உரிமை:</strong> பிழையான நில அளவுகள் அல்லது மண் பரிசோதனை முடிவுகளைத் திருத்திக் கொள்ளலாம்.</li>
            <li><strong className="text-[var(--text-primary)]">முழுமையான தரவு நீக்கம்:</strong> விருப்பமில்லாத பட்சத்தில் தனது கணக்கு மற்றும் ஆவணங்களை நிரந்தரமாக நீக்கக் கோரலாம்.</li>
          </ul>
        </div>
      )
    }
  ];

  return (
    <DashboardLayout requireAuth={false} showSidebar={false}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-10">
        {/* Hero Section */}
        <div className="rounded-3xl bg-gradient-to-br from-emerald-950 via-teal-950 to-slate-950 text-white p-6 sm:p-10 relative overflow-hidden border border-emerald-800/40 shadow-xl">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial from-emerald-500/15 to-transparent pointer-events-none" />

          <div className="relative z-10 max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-800/60 border border-emerald-500/30 text-xs font-semibold text-emerald-200">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>{isTa ? "100% பாதுகாக்கப்பட்ட உழவர் தரவுப் பாதுகாப்பு" : "Enterprise Agricultural Data Governance"}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-tight">
              {isTa ? "தனியுரிமைக் கொள்கை & உழவர் தரவுப் பாதுகாப்பு" : "Privacy Policy & Farmer Data Sovereignty"}
            </h1>

            <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
              {isTa
                ? "விவசாயிகளின் உழைப்பும் நிலத் தரவுகளும் புனிதமானவை. உங்கள் பண்ணை விவரங்கள், பட்டா ஆவணங்கள் மற்றும் மண் பரிசோதனைத் தகவல்கள் அதியுயர் குறியாக்கத்துடன் பாதுகாக்கப்படுகின்றன."
                : "Your agricultural landholdings, soil fertility telemetry, and cadastral survey records belong to you. Discover how AgroAI protects farmer privacy, enforces zero-trust encryption, and guarantees zero data commercialization."}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3 text-[11px] text-emerald-300">
              <span>{isTa ? `கடைசியாக புதுப்பிக்கப்பட்டது: ${lastUpdatedTa}` : `Last Updated: ${lastUpdated}`}</span>
              <span>&bull;</span>
              <span>{isTa ? "பதிப்பு 2.4 (அதிகாரப்பூர்வ ஆவணம்)" : "Version 2.4 (Official Protocol)"}</span>
            </div>
          </div>
        </div>

        {/* Quick Anchor Navigation */}
        <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-[var(--border)]">
          {sections.map((sec) => {
            const Icon = sec.icon;
            const isSelected = activeTab === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => setActiveTab(sec.id)}
                className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[#168653] text-white shadow-xs scale-[1.02]"
                    : "bg-[var(--surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border)]"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 shrink-0 ${isSelected ? "text-white" : "text-[#168653] dark:text-[#00F5A0]"}`} />
                <span>{isTa ? sec.titleTa.split(". ")[1] : sec.titleEn.split(". ")[1]}</span>
              </button>
            );
          })}
        </div>

        {/* Selected Policy Section */}
        <div className="space-y-8">
          {sections.map((sec) => {
            const Icon = sec.icon;
            const isVisible = activeTab === sec.id;
            if (!isVisible) return null;

            return (
              <div
                key={sec.id}
                className="p-6 sm:p-8 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-5 animate-fade-in"
              >
                <div className="flex items-center gap-3 pb-4 border-b border-[var(--border)]">
                  <div className="w-10 h-10 rounded-xl bg-[#168653]/15 text-[#168653] dark:text-[#00F5A0] flex items-center justify-center font-bold shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-black text-[var(--text-primary)]">
                      {isTa ? sec.titleTa : sec.titleEn}
                    </h2>
                    <span className="text-[11px] text-[var(--text-secondary)]">AgroAI Data Protection Standard &bull; Section {sec.id}</span>
                  </div>
                </div>

                <div>
                  {isTa ? sec.contentTa : sec.contentEn}
                </div>
              </div>
            );
          })}
        </div>

        {/* Grievance Officer & Contact Card */}
        <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-[var(--surface)] to-[var(--surface-muted)] border border-[var(--border)] shadow-xs space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-[var(--border)]">
            <PhoneCall className="w-5 h-5 text-[#168653] dark:text-[#00F5A0]" />
            <div>
              <h3 className="text-sm sm:text-base font-black text-[var(--text-primary)]">
                {isTa ? "தரவுப் பாதுகாப்பு & குறைதீர்க்கும் அலுவலர் தொடர்பு" : "Data Protection & Grievance Redressal Office"}
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                {isTa ? "தனியுரிமை அல்லது தரவு நீக்கம் தொடர்பான கேள்விகளுக்கு தொடர்பு கொள்ளவும்:" : "For privacy inquiries, rights enforcement, or official audit verifications:"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] space-y-1">
              <span className="text-[10px] uppercase font-bold text-[var(--text-secondary)] block">Toll-Free Kisan Support</span>
              <a href="tel:18001801551" className="font-extrabold text-[#168653] dark:text-[#00F5A0] hover:underline flex items-center gap-1">
                <PhoneCall className="w-3.5 h-3.5" />
                <span>1800-180-1551</span>
              </a>
            </div>

            <div className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] space-y-1">
              <span className="text-[10px] uppercase font-bold text-[var(--text-secondary)] block">Privacy Grievance Email</span>
              <a href="mailto:privacy@agroai.org" className="font-extrabold text-[#168653] dark:text-[#00F5A0] hover:underline flex items-center gap-1">
                <Mail className="w-3.5 h-3.5" />
                <span>privacy@agroai.org</span>
              </a>
            </div>

            <div className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] space-y-1">
              <span className="text-[10px] uppercase font-bold text-[var(--text-secondary)] block">Headquarters</span>
              <span className="font-bold text-[var(--text-primary)] flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-amber-500" />
                <span>Thanjavur, Tamil Nadu</span>
              </span>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs">
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 font-bold text-[#168653] dark:text-[#00F5A0] hover:underline"
            >
              <span>{isTa ? "உழவர் உதவி மையத்திற்குச் செல்ல" : "Go to Farmer Contact Directory"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <Link
              href="/schemes"
              className="inline-flex items-center gap-1.5 font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline"
            >
              <span>{isTa ? "அரசு மானியங்கள் பார்க்க" : "View Verified Government Schemes"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
