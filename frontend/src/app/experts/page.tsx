"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { apiRequest, api } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth-context";
import {
  Stethoscope,
  Users,
  MessageSquare,
  Sparkles,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Star,
  MapPin,
  Calendar,
  X,
  Phone,
  ShieldCheck,
  Send,
  HelpCircle,
  FileText,
} from "lucide-react";

interface ExpertProfile {
  id: number;
  user_id?: number | null;
  full_name: string;
  designation: string;
  specialization: string;
  district: string;
  phone_number?: string | null;
  is_available: boolean;
  rating: number;
  total_consultations: number;
}

interface ExpertResponseModel {
  id: number;
  query_id: number;
  expert_id: number;
  expert_name: string;
  recommendation_text: string;
  prescribed_treatment?: string | null;
  preventive_measures?: string | null;
  follow_up_days: number;
  created_at: string;
}

interface ExpertQuery {
  id: number;
  user_id: number;
  expert_id?: number | null;
  crop_name: string;
  subject: string;
  description: string;
  photo_url?: string | null;
  status: "open" | "in_review" | "answered" | "closed";
  urgency: "normal" | "high" | "critical";
  created_at: string;
  assigned_expert?: ExpertProfile | null;
  responses?: ExpertResponseModel[];
}

export default function ExpertConsultationPage() {
  const { language, t } = useI18n();
  const { user } = useAuth();
  const isTamil = language === "ta";

  const [activeTab, setActiveTab] = useState<"directory" | "my_queries">("directory");
  const [experts, setExperts] = useState<ExpertProfile[]>([]);
  const [queries, setQueries] = useState<ExpertQuery[]>([]);
  const [loading, setLoading] = useState(false);

  // New Consultation Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form Fields
  const [formCrop, setFormCrop] = useState("Paddy");
  const [formSubject, setFormSubject] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formExpertId, setFormExpertId] = useState<string>("");
  const [formUrgency, setFormUrgency] = useState<string>("normal");

  // Expert Answer modal (if user is staff or testing)
  const [answerModalOpen, setAnswerModalOpen] = useState(false);
  const [selectedQueryForAnswer, setSelectedQueryForAnswer] = useState<ExpertQuery | null>(null);
  const [ansText, setAnsText] = useState("");
  const [ansTreatment, setAnsTreatment] = useState("");
  const [ansPrevention, setAnsPrevention] = useState("");
  const [ansDays, setAnsDays] = useState(7);
  const [answering, setAnswering] = useState(false);

  useEffect(() => {
    loadExpertsAndQueries();
  }, []);

  const loadExpertsAndQueries = async () => {
    try {
      const [expData, qData] = await Promise.all([
        apiRequest<ExpertProfile[]>("/api/v1/experts").catch(() => []),
        apiRequest<ExpertQuery[]>("/api/v1/experts/queries").catch(() => []),
      ]);
      setExperts(Array.isArray(expData) ? expData : []);
      setQueries(Array.isArray(qData) ? qData : []);
    } catch (err) {
      console.warn("Error loading experts", err);
      setExperts([]);
      setQueries([]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenConsultModal = (expertId?: number) => {
    if (expertId) {
      setFormExpertId(expertId.toString());
    } else {
      setFormExpertId("");
    }
    setModalOpen(true);
  };

  const handleSubmitQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formSubject.trim() || !formDesc.trim()) {
      setErrorMsg(isTamil ? "தயவுசெய்து தலைப்பு மற்றும் விவரங்களை உள்ளிடவும்" : "Please enter subject and description");
      return;
    }
    setSubmitting(true);
    setErrorMsg(null);

    const payload = {
      crop_name: formCrop.trim(),
      subject: formSubject.trim(),
      description: formDesc.trim(),
      expert_id: formExpertId ? parseInt(formExpertId, 10) : undefined,
      urgency: formUrgency,
    };

    try {
      const created = await api.post<ExpertQuery>("/api/v1/experts/queries", payload);
      setQueries((prev) => [created, ...prev]);
      setModalOpen(false);
      setActiveTab("my_queries");
      // Reset
      setFormSubject("");
      setFormDesc("");
      setFormExpertId("");
      setFormUrgency("normal");
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to submit query");
    } finally {
      setSubmitting(false);
    }
  };

  const handleAnswerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedQueryForAnswer) return;
    setAnswering(true);
    try {
      const resp = await api.post<ExpertResponseModel>(
        `/api/v1/experts/queries/${selectedQueryForAnswer.id}/answer`,
        {
          recommendation_text: ansText.trim(),
          prescribed_treatment: ansTreatment.trim() || undefined,
          preventive_measures: ansPrevention.trim() || undefined,
          follow_up_days: ansDays,
        }
      );
      // update state
      setQueries((prev) =>
        prev.map((q) => {
          if (q.id === selectedQueryForAnswer.id) {
            return {
              ...q,
              status: "answered",
              responses: [resp, ...(q.responses || [])],
            };
          }
          return q;
        })
      );
      setAnswerModalOpen(false);
    } catch (err: any) {
      alert("Failed to submit answer: " + err.message);
    } finally {
      setAnswering(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-7xl mx-auto pb-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-emerald-950 via-teal-900 to-slate-900 text-white p-6 rounded-2xl shadow-lg border border-emerald-800/40">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 flex items-center gap-1.5">
                <Stethoscope className="w-3.5 h-3.5 text-emerald-300" />
                {isTamil ? "விவசாய நிபுணர் ஆலோசனை" : "Certified Agronomist Consultation"}
              </span>
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500/20 border border-blue-400/30 text-blue-200">
                {isTamil ? "வேளாண் விஞ்ஞானிகள் & அலுவலர்கள்" : "TNAU & Extension Officers"}
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              {isTamil ? "நேரடி வேளாண் ஆலோசனை மையம்" : "Expert Extension & Advisory Desk"}
            </h1>
            <p className="text-emerald-100/80 text-sm mt-1 max-w-2xl leading-relaxed">
              {isTamil
                ? "பயிர் நோய் தாக்குதல், ஊட்டச்சத்து குறைபாடு மற்றும் பாசன இடர்பாடுகளுக்கு சான்றளிக்கப்பட்ட விவசாய விஞ்ஞானிகளிடம் நேரடி ஆலோசனையும் சிகிச்சை மருந்துகளும் பெறுக."
                : "Connect with certified agronomists and agricultural extension officers. Submit crop diagnosis queries with field photos and receive verified prescriptions."}
            </p>
          </div>

          <Link
            href="/experts/new"
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold text-sm shadow-md transition-all active:scale-95 shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            {isTamil ? "நிபுணரிடம் கேள்" : "Ask an Agronomist"}
          </Link>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-3 border-b border-slate-200 dark:border-[var(--border)] pb-2">
          <button
            onClick={() => setActiveTab("directory")}
            className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
              activeTab === "directory"
                ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-950/40 border border-emerald-400/40"
                : "text-slate-600 dark:text-emerald-200/80 hover:bg-slate-100 dark:hover:bg-[var(--surface-muted)]"
            }`}
          >
            <Users className="w-4 h-4 text-white" />
            {isTamil ? "வேளாண் நிபுணர்கள் பட்டியல்" : "Agronomist Directory"} ({experts.length})
          </button>

          <button
            onClick={() => setActiveTab("my_queries")}
            className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
              activeTab === "my_queries"
                ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-950/40 border border-emerald-400/40"
                : "text-slate-600 dark:text-emerald-200/80 hover:bg-slate-100 dark:hover:bg-[var(--surface-muted)]"
            }`}
          >
            <MessageSquare className="w-4 h-4 text-white" />
            {isTamil ? "என் ஆலோசனை கோரிக்கைகள்" : "Consultation Queries"} ({queries.length})
          </button>
        </div>

        {/* Directory Tab */}
        {activeTab === "directory" && (
          experts.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-white dark:bg-[var(--surface)] border border-slate-200 dark:border-[var(--border)]">
              <Stethoscope className="w-10 h-10 text-slate-400 mx-auto mb-2 opacity-50" />
              <h3 className="text-sm font-bold text-slate-800 dark:text-white">
                {isTamil ? "வேளாண் விஞ்ஞானிகள் இன்னும் பதிவு செய்யப்படவில்லை" : "No Agronomists Registered in Directory"}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {isTamil ? "புதிய விஞ்ஞானிகள் சேர்க்கப்படும்போது இங்கு காண்பிக்கப்படும்." : "Agricultural scientists from TNAU & KVK extension centers will be listed here."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
              {experts.map((exp) => (
                <div
                  key={exp.id}
                  className="p-5 rounded-2xl bg-white dark:bg-[var(--surface)] border border-slate-200 dark:border-[var(--border)] hover:border-emerald-500/50 dark:hover:border-[#00F5A0]/40 hover:-translate-y-0.5 transition-all shadow-xs flex flex-col justify-between group"
                >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white flex items-center justify-center font-black text-lg shadow-sm">
                        {exp.full_name
                          .split(" ")
                          .map((n) => n[0])
                          .slice(0, 2)
                          .join("")}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-[#00F5A0] transition-colors">{exp.full_name}</h3>
                          <ShieldCheck className="w-4 h-4 text-emerald-500" />
                        </div>
                        <p className="text-xs text-emerald-700 dark:text-[#00F5A0] font-medium">
                          {exp.designation}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-[#FFB703] border border-amber-200 dark:border-amber-800">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                      <span>{exp.rating}</span>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 text-xs">
                    <div>
                      <span className="text-slate-400 dark:text-slate-400 block text-[11px]">{isTamil ? "துறை சிறப்பு:" : "Specialization:"}</span>
                      <span className="font-semibold text-slate-800 dark:text-emerald-100">{exp.specialization}</span>
                    </div>

                    <div className="flex items-center justify-between text-slate-500 dark:text-[#9DB4A6] pt-1 font-medium">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 dark:text-emerald-400" /> {exp.district}
                      </span>
                      <span>
                        💬 {exp.total_consultations} {isTamil ? "ஆலோசனைகள்" : "consultations completed"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 dark:border-[var(--border)] flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-[#00F5A0] font-medium">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-[#00F5A0] animate-pulse" />
                    {isTamil ? "ஆலோசனைக்கு தயார்" : "Available Today"}
                  </span>

                  <Link
                    href={`/experts/new?expertId=${exp.id}`}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 active:scale-95"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    {isTamil ? "ஆலோசனை பெறுக" : "Consult Expert"}
                  </Link>
                </div>
              </div>
            ))}
          </div>
          )
        )}

        {/* My Queries Tab */}
        {activeTab === "my_queries" && (
          <div className="space-y-4">
            {queries.length === 0 ? (
              <div className="p-12 text-center bg-white dark:bg-[var(--surface)] rounded-2xl border border-dashed border-slate-300 dark:border-[var(--border)] shadow-xs">
                <Stethoscope className="w-12 h-12 text-slate-400 dark:text-emerald-500/40 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {isTamil ? "கோரிக்கைகள் எதுவும் இல்லை" : "No Consultation Queries Yet"}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
                  {isTamil
                    ? "உங்கள் பயிரில் தென்படும் பூச்சி தாக்குதல்கள் அல்லது ஊட்டச்சத்து குறைபாடுகள் குறித்த சந்தேகங்களை நிபுணர்களிடம் கேளுங்கள்."
                    : "Have an unidentified pest symptom or leaf discoloration? Submit a consultation request with crop details."}
                </p>
                <Link
                  href="/experts/new"
                  className="mt-4 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {isTamil ? "புதிய கேள்வி கேள்" : "Ask Question"}
                </Link>
              </div>
            ) : (
              queries.map((q) => {
                const isAnswered = q.status === "answered";
                const isCritical = q.urgency === "critical";

                return (
                  <div
                    key={q.id}
                    className="p-5 rounded-2xl bg-white dark:bg-[var(--surface)] border border-slate-200 dark:border-[var(--border)] shadow-xs space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-[#00F5A0] border border-emerald-200 dark:border-emerald-800">
                          🌱 {q.crop_name}
                        </span>
                        <h3 className="text-base font-bold text-slate-900 dark:text-white">{q.subject}</h3>
                      </div>

                      <div className="flex items-center gap-2">
                        {isCritical && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-300 flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" /> Critical
                          </span>
                        )}
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                            isAnswered
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300"
                              : "bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300"
                          }`}
                        >
                          {q.status}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{q.description}</p>

                    {/* Verified Expert Responses */}
                    {q.responses && q.responses.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-slate-100 dark:border-[var(--border)] space-y-3">
                        {q.responses.map((resp) => (
                          <div
                            key={resp.id}
                            className="p-4 rounded-xl bg-gradient-to-br from-emerald-50/70 to-teal-50/60 dark:from-[var(--surface-muted)] dark:to-[var(--surface-elevated)] border border-emerald-200 dark:border-[var(--border)]"
                          >
                            <div className="flex items-center justify-between pb-2 border-b border-emerald-200/60 dark:border-[var(--border)] text-xs">
                              <span className="font-bold text-emerald-900 dark:text-[#00F5A0] flex items-center gap-1.5">
                                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-[#00F5A0]" />
                                {resp.expert_name}
                              </span>
                              <span className="text-slate-500 dark:text-slate-400 text-[11px]">{resp.created_at.split("T")[0]}</span>
                            </div>

                            <div className="mt-2 text-xs space-y-2">
                              <div>
                                <strong className="text-emerald-900 dark:text-[#22D3EE] block mb-0.5">
                                  {isTamil ? "நிபுணரின் கண்டறிதல் (Diagnosis):" : "Agronomist Assessment:"}
                                </strong>
                                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                                  {resp.recommendation_text}
                                </p>
                              </div>

                              {resp.prescribed_treatment && (
                                <div className="p-3 rounded-xl bg-white dark:bg-[var(--surface)] border border-emerald-300 dark:border-[#00F5A0]/40">
                                  <strong className="text-emerald-800 dark:text-[#00F5A0] block text-[11px] mb-0.5">
                                    💊 {isTamil ? "பரிந்துரைக்கப்பட்ட சிகிச்சை மருந்து:" : "Prescribed Treatment:"}
                                  </strong>
                                  <p className="text-slate-800 dark:text-emerald-100 font-medium leading-relaxed">
                                    {resp.prescribed_treatment}
                                  </p>
                                </div>
                              )}

                              {resp.preventive_measures && (
                                <div className="text-[11px] text-slate-600 dark:text-[#9DB4A6] pt-1">
                                  🛡️ <strong>{isTamil ? "வருமுன் காக்கும் முறை:" : "Preventive Actions:"}</strong>{" "}
                                  {resp.preventive_measures}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Officer/Expert Quick Answer button for staff or testing */}
                    <div className="pt-2 flex justify-end">
                      <button
                        onClick={() => {
                          setSelectedQueryForAnswer(q);
                          setAnsText("");
                          setAnsTreatment("");
                          setAnsPrevention("");
                          setAnswerModalOpen(true);
                        }}
                        className="text-xs font-semibold text-emerald-600 dark:text-[#00F5A0] hover:underline flex items-center gap-1"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        {isTamil ? "பதில் அளி (அலுவலர்/நிபுணர்)" : "Provide Officer Prescription"}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Modal: New Consultation Query */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <div className="bg-white dark:bg-[var(--surface)] rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 dark:border-[var(--border)] max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-[var(--border)]">
                <div className="flex items-center gap-2">
                  <Stethoscope className="w-5 h-5 text-emerald-600 dark:text-[#00F5A0]" />
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    {isTamil ? "விவசாய நிபுணரிடம் ஆலோசனை கேட்க" : "Submit Consultation Query"}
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

              <form onSubmit={handleSubmitQuery} className="mt-4 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-emerald-200 mb-1">
                      {isTamil ? "பயிர்" : "Crop Name"} *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Paddy, Tomato, Cotton, Sugarcane"
                      value={formCrop}
                      onChange={(e) => setFormCrop(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white text-sm border border-slate-200 dark:border-[var(--border)] focus:ring-2 focus:ring-[#00F5A0]/40 focus:border-[#00F5A0]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-emerald-200 mb-1">
                      {isTamil ? "அவசரம் (Urgency)" : "Urgency Level"}
                    </label>
                    <select
                      value={formUrgency}
                      onChange={(e) => setFormUrgency(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white text-sm border border-slate-200 dark:border-[var(--border)] focus:ring-2 focus:ring-[#00F5A0]/40 focus:border-[#00F5A0]"
                    >
                      <option value="normal">{isTamil ? "சாதாரணம் (Normal)" : "Normal"}</option>
                      <option value="high">{isTamil ? "அதிகம் (High)" : "High"}</option>
                      <option value="critical">{isTamil ? "மிக அவசரம் (Critical - Outbreak)" : "Critical"}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-emerald-200 mb-1">
                    {isTamil ? "குறிப்பிட்ட நிபுணர் (தேர்வு)" : "Assign to Specific Agronomist (Optional)"}
                  </label>
                  <select
                    value={formExpertId}
                    onChange={(e) => setFormExpertId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white text-sm border border-slate-200 dark:border-[var(--border)] focus:ring-2 focus:ring-[#00F5A0]/40 focus:border-[#00F5A0]"
                  >
                    <option value="">{isTamil ? "கிடைக்கும் முதல் அலுவலர் (Any Available)" : "Any Available Officer"}</option>
                    {experts.map((exp) => (
                      <option key={exp.id} value={exp.id}>
                        {exp.full_name} ({exp.district} - {exp.specialization.split(",")[0]})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-emerald-200 mb-1">
                    {isTamil ? "பிரச்சனையின் தலைப்பு" : "Problem Subject"} *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Yellow leaf spots with wilting on 45-day paddy"
                    value={formSubject}
                    onChange={(e) => setFormSubject(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white text-sm border border-slate-200 dark:border-[var(--border)] focus:ring-2 focus:ring-[#00F5A0]/40 focus:border-[#00F5A0]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-emerald-200 mb-1">
                    {isTamil ? "அறிகுறிகள் மற்றும் கள விவரங்கள்" : "Detailed Symptoms & Field Observations"} *
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder={
                      isTamil
                        ? "இலைகளில் தென்படும் நிற மாற்றம், பாதிக்கப்பட்ட பயிர் பரப்பு, அண்மையில் பயன்படுத்திய உரங்கள் அல்லது பூச்சிக்கொல்லிகள்..."
                        : "Describe symptom pattern, extent of damage, recent fertilizer applications, soil moisture condition..."
                    }
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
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
                        <span>{isTamil ? "அனுப்புகிறது..." : "Submitting..."}</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>{isTamil ? "கோரிக்கையை அனுப்பு" : "Send Query"}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Officer Prescription / Answer */}
        {answerModalOpen && selectedQueryForAnswer && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <div className="bg-white dark:bg-[var(--surface)] rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 dark:border-[var(--border)] max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-[var(--border)]">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-[#00F5A0]" />
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    {isTamil ? "விவசாய அலுவலர் மருத்துவக் குறிப்பு" : "Provide Officer Prescription"}
                  </h2>
                </div>
                <button
                  onClick={() => setAnswerModalOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-3 p-3.5 rounded-xl bg-slate-50 dark:bg-[var(--surface-muted)] text-xs border border-slate-200 dark:border-[var(--border)]">
                <div className="font-bold text-slate-900 dark:text-white">
                  Query: {selectedQueryForAnswer.subject} ({selectedQueryForAnswer.crop_name})
                </div>
                <div className="text-slate-500 dark:text-[#9DB4A6] mt-1">{selectedQueryForAnswer.description}</div>
              </div>

              <form onSubmit={handleAnswerSubmit} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-emerald-200 mb-1">
                    {isTamil ? "கண்டறிதல் & பரிந்துரை (Diagnosis)" : "Diagnosis & Recommendation"} *
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="State diagnosed disease/pest or deficiency with rationale..."
                    value={ansText}
                    onChange={(e) => setAnsText(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white text-sm border border-slate-200 dark:border-[var(--border)] focus:ring-2 focus:ring-[#00F5A0]/40 focus:border-[#00F5A0]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-emerald-200 mb-1">
                    {isTamil ? "சிகிச்சை மருந்து & அளவு (Treatment)" : "Prescribed Chemical / Bio-Treatment"}
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Chlorantraniliprole 18.5 SC @ 60 ml/acre or Pseudomonas fluorescens @ 2.5 kg/ha"
                    value={ansTreatment}
                    onChange={(e) => setAnsTreatment(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white text-sm border border-slate-200 dark:border-[var(--border)] focus:ring-2 focus:ring-[#00F5A0]/40 focus:border-[#00F5A0]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-emerald-200 mb-1">
                    {isTamil ? "வருமுன் காக்கும் மேலாண்மை" : "Preventive Management"}
                  </label>
                  <input
                    type="text"
                    placeholder="Crop rotation, border crop planting, balanced NPK..."
                    value={ansPrevention}
                    onChange={(e) => setAnsPrevention(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white text-sm border border-slate-200 dark:border-[var(--border)] focus:ring-2 focus:ring-[#00F5A0]/40 focus:border-[#00F5A0]"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 dark:border-[var(--border)]">
                  <button
                    type="button"
                    onClick={() => setAnswerModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[var(--surface-muted)] text-sm font-semibold transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={answering}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold shadow-md transition-all disabled:opacity-50 flex items-center gap-1.5"
                  >
                    {answering ? "Submitting..." : "Submit Prescription"}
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

