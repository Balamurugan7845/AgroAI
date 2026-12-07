"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { apiRequest } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n";
import {
  Stethoscope,
  ArrowLeft,
  Send,
  User,
  Tag,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Sparkles,
  MapPin,
  Sprout,
  FileQuestion,
  ShieldCheck
} from "lucide-react";

interface ExpertOption {
  id: number;
  name: string;
  specialization?: string;
  department?: string;
  institution?: string;
  rating?: number;
}

function NewExpertConsultationForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedExpertId = searchParams.get("expertId") || "";

  const { language } = useI18n();
  const isTamil = language === "ta";

  const [experts, setExperts] = useState<ExpertOption[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form Fields
  const [formExpertId, setFormExpertId] = useState<string>(preselectedExpertId);
  const [formCategory, setFormCategory] = useState("pest_disease");
  const [formSubject, setFormSubject] = useState("");
  const [formCrop, setFormCrop] = useState("");
  const [formPriority, setFormPriority] = useState<"normal" | "high" | "urgent">("normal");
  const [formDistrict, setFormDistrict] = useState("Thanjavur");
  const [formDescription, setFormDescription] = useState("");

  useEffect(() => {
    async function loadExperts() {
      try {
        const data = await apiRequest<any[]>("/api/v1/experts");
        if (Array.isArray(data)) {
          setExperts(data);
        }
      } catch {
        // Fallback demo agronomists
        setExperts([
          { id: 1, name: "Dr. K. Senthil Nathan, Ph.D.", specialization: "Pathology & Integrated Pest Management", institution: "TNAU Coimbatore" },
          { id: 2, name: "Dr. R. Meenakshi, Ph.D.", specialization: "Soil Chemistry & Micro-Nutrients", institution: "ICAR-KVK Tindivanam" },
          { id: 3, name: "Er. V. Murugan, M.Tech.", specialization: "Micro-Irrigation & Water Engineering", institution: "Tamil Nadu Water Dept" },
        ]);
      }
    }
    loadExperts();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formSubject.trim() || !formDescription.trim()) {
      setErrorMsg(
        isTamil
          ? "கேள்வியின் தலைப்பு மற்றும் விளக்கத்தை உள்ளிடவும்."
          : "Please provide both query subject and detailed symptoms."
      );
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const payload = {
      expert_id: formExpertId ? parseInt(formExpertId, 10) : undefined,
      category: formCategory,
      subject: formSubject.trim(),
      title: formSubject.trim(),
      crop_name: formCrop.trim() || undefined,
      priority: formPriority,
      district: formDistrict,
      description: formDescription.trim(),
    };

    try {
      await apiRequest("/api/v1/experts/queries", {
        method: "POST",
        body: payload,
      });

      setSuccessMsg(
        isTamil
          ? "உங்கள் கேள்வி விவசாய நிபுணருக்கு வெற்றிகரமாக அனுப்பப்பட்டது!"
          : "Your consultation query has been dispatched to the agronomy team!"
      );

      setTimeout(() => {
        router.push("/experts");
      }, 900);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to submit consultation query");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16">
      {/* Navigation Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          href="/experts"
          className="inline-flex items-center gap-2 text-xs font-bold text-[var(--text-secondary)] hover:text-[#168653] dark:hover:text-[#00F5A0] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isTamil ? "நிபுணர்கள் பக்கத்திற்கு திரும்பு" : "Back to Certified Agronomists"}</span>
        </Link>
        <span className="text-xs px-2.5 py-1 rounded-full bg-[#168653]/15 text-[#168653] dark:text-[#00F5A0] font-bold border border-[#168653]/30">
          {isTamil ? "புதிய ஆலோசனை" : "Ask an Agronomist"}
        </span>
      </div>

      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-[#0F2F1D] via-[#11281E] to-[#0A1A12] border border-[#00F5A0]/25 shadow-xl text-white">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-2xl bg-[#00F5A0]/15 border border-[#00F5A0]/30 flex items-center justify-center text-[#00F5A0]">
            <Stethoscope className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight">
              {isTamil ? "சான்றளிக்கப்பட்ட விவசாய நிபுணரிடம் ஆலோசனை" : "Consult Certified Agri-Scientist"}
            </h1>
            <p className="text-xs text-emerald-100/70">
              {isTamil
                ? "TNAU மற்றும் ICAR வேளாண் விஞ்ஞானிகளிடம் பயிர் நோய், பூச்சி தாக்குதல் மற்றும் உர பரிந்துரைகளை உடனடியாகப் பெறுங்கள்."
                : "Receive formal diagnostic prescriptions and IPM recommendations from verified TNAU and ICAR specialists."}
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

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-sm space-y-6">
        {/* Section 1: Expert & Priority */}
        <div>
          <h2 className="text-sm font-bold text-[var(--text-primary)] mb-3 flex items-center gap-2">
            <User className="w-4 h-4 text-[#168653] dark:text-[#00F5A0]" />
            {isTamil ? "1. நிபுணர் தேர்வு & முன்னுரிமை" : "1. Agronomist & Urgency"}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5">
                {isTamil ? "குறிப்பிட்ட நிபுணர் (விருப்பத்தேர்வு)" : "Assign to Specific Specialist (Optional)"}
              </label>
              <select
                value={formExpertId}
                onChange={(e) => setFormExpertId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
              >
                <option value="">{isTamil ? "⚡ ஏதேனும் ஒரு முன்னணி நிபுணர் (வேகமான பதில்)" : "⚡ Any Available Specialist (Fastest Response)"}</option>
                {experts.map((exp) => (
                  <option key={exp.id} value={exp.id}>
                    {exp.name} &bull; {exp.specialization || "Agronomy"}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5">
                {isTamil ? "முன்னுரிமை நிலை *" : "Consultation Urgency *"}
              </label>
              <select
                value={formPriority}
                onChange={(e) => setFormPriority(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
              >
                <option value="normal">{isTamil ? "சாதாரண (24 மணி நேரத்திற்குள் பதில்)" : "Normal (Response within 24 hours)"}</option>
                <option value="high">{isTamil ? "முக்கியமான (12 மணி நேரத்திற்குள் பதில்)" : "High Priority (Response within 12 hours)"}</option>
                <option value="urgent">{isTamil ? "🚨 அவசரம் / பயிர் பாதிப்பு (2 மணி நேரத்திற்குள் பதில்)" : "🚨 Critical Emergency (Within 2 hours)"}</option>
              </select>
            </div>
          </div>
        </div>

        <div className="h-px bg-[var(--border)]" />

        {/* Section 2: Crop & Category */}
        <div>
          <h2 className="text-sm font-bold text-[var(--text-primary)] mb-3 flex items-center gap-2">
            <Sprout className="w-4 h-4 text-[#168653] dark:text-[#00F5A0]" />
            {isTamil ? "2. பயிர் & பிரச்சினை வகை" : "2. Crop & Category"}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5">
                {isTamil ? "பிரச்சினை வகை *" : "Issue Category *"}
              </label>
              <select
                value={formCategory}
                onChange={(e) => setFormCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
              >
                <option value="pest_disease">{isTamil ? "பூச்சி & பூஞ்சை நோய் தாக்குதல்" : "Pest & Disease Diagnosis"}</option>
                <option value="soil_fertility">{isTamil ? "மண் வளம் & ஊட்டச்சத்து குறைபாடு" : "Soil Health & Nutrient Deficiency"}</option>
                <option value="irrigation">{isTamil ? "நீர் பாசனம் & சொட்டுநீர் குறைபாடு" : "Irrigation & Water Stress"}</option>
                <option value="crop_selection">{isTamil ? "பயிர் & விதை ரக தேர்வு" : "Crop & Variety Advisory"}</option>
                <option value="fertilizer">{isTamil ? "உர மேலாண்மை திட்டம்" : "Fertilizer Schedule Optimization"}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5">
                {isTamil ? "பாதிக்கப்பட்ட பயிர் / ரகம் *" : "Affected Crop / Variety *"}
              </label>
              <input
                type="text"
                required
                placeholder={isTamil ? "எ.கா: பருத்தி (MCU-5), நெல்" : "e.g. Cotton (MCU-5), Paddy (CO-51)"}
                value={formCrop}
                onChange={(e) => setFormCrop(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#168653]" />
                {isTamil ? "மாவட்டம் *" : "Farm District *"}
              </label>
              <select
                value={formDistrict}
                onChange={(e) => setFormDistrict(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
              >
                {[
                  "Thanjavur", "Tiruvarur", "Nagapattinam", "Mayiladuthurai", "Salem",
                  "Erode", "Coimbatore", "Madurai", "Dindigul", "Villupuram", "Trichy", "Tirunelveli"
                ].map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="h-px bg-[var(--border)]" />

        {/* Section 3: Subject & Detailed Symptoms */}
        <div>
          <h2 className="text-sm font-bold text-[var(--text-primary)] mb-3 flex items-center gap-2">
            <FileQuestion className="w-4 h-4 text-[#168653] dark:text-[#00F5A0]" />
            {isTamil ? "3. கேள்வியின் தலைப்பு & அறிகுறிகள்" : "3. Question Headline & Detailed Symptoms"}
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5">
                {isTamil ? "கேள்வியின் தலைப்பு *" : "Query Headline / Subject *"}
              </label>
              <input
                type="text"
                required
                placeholder={isTamil ? "எ.கா: வெண்டை இலைகளில் மஞ்சள் நரம்பு தேமல் நோய் அறிகுறிகள்" : "e.g. Severe yellow vein mosaic on 40-day Bhendi crop"}
                value={formSubject}
                onChange={(e) => setFormSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5">
                {isTamil ? "விரிவான அறிகுறிகள் & கள அவதானிப்புகள் *" : "Detailed Symptoms, Spray History & Observations *"}
              </label>
              <textarea
                rows={5}
                required
                placeholder={isTamil ? "பாதிக்கப்பட்ட இலைகள், தண்டின் நிறம், பூச்சிகளின் வடிவம், சமீபத்தில் தெளித்த பூச்சிக்கொல்லி மருந்துகள் மற்றும் மண் ஈரப்பதம் பற்றிய விவரங்களை எழுதுங்கள்..." : "Describe leaf discoloration, wilting pattern, pest spotting, recent chemical/fertilizer sprays applied, and current irrigation intervals..."}
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40 resize-none"
              />
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--border)]">
          <Link
            href="/experts"
            className="px-5 py-2.5 rounded-xl border border-[var(--border)] text-xs font-bold text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] transition-colors"
          >
            {isTamil ? "ரத்து செய்" : "Cancel"}
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 rounded-xl bg-[#168653] hover:bg-[#123B2A] text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>{submitting ? (isTamil ? "அனுப்பப்படுகிறது..." : "Submitting...") : (isTamil ? "கேள்வியை அனுப்பு" : "Dispatch Query to Agronomist")}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

export default function NewExpertConsultationPage() {
  return (
    <DashboardLayout>
      <Suspense fallback={<div className="p-8 text-center text-xs text-[var(--text-secondary)]">Loading Agronomist Consultation Form...</div>}>
        <NewExpertConsultationForm />
      </Suspense>
    </DashboardLayout>
  );
}

