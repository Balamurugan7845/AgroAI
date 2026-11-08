"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth-context";
import {
  Users,
  ArrowLeft,
  Send,
  Tag,
  AlertTriangle,
  CheckCircle2,
  MapPin,
  HelpCircle,
  MessageSquare,
  Sparkles,
  ShieldCheck
} from "lucide-react";

const CATEGORIES = [
  { id: "Pest & Disease Control", label_ta: "பூச்சி & நோய் கட்டுப்பாடு", label_en: "Pest & Disease Control" },
  { id: "Water Conservation", label_ta: "நீர் பாதுகாப்பு & பாசனம்", label_en: "Water Conservation" },
  { id: "Government Schemes", label_ta: "அரசு திட்டங்கள் & மானியம்", label_en: "Government Schemes" },
  { id: "Soil Health", label_ta: "மண் வளம் & உர மேலாண்மை", label_en: "Soil Health" },
  { id: "Machinery Sharing", label_ta: "இயந்திரங்கள் பகிர்வு & வாடகை", label_en: "Machinery Sharing" },
  { id: "Market Prices", label_ta: "சந்தை விலை & அறுவடை விற்பனை", label_en: "Market Prices" },
  { id: "Organic Farming", label_ta: "இயற்கை வேளாண்மை உத்திகள்", label_en: "Organic Farming" },
];

const TN_DISTRICTS = [
  "Thanjavur", "Tiruvarur", "Nagapattinam", "Mayiladuthurai", "Salem",
  "Erode", "Coimbatore", "Madurai", "Dindigul", "Villupuram", "Trichy",
  "Tirunelveli", "Dharmapuri", "Theni", "Virudhunagar"
];

export default function NewCommunityPostPage() {
  const router = useRouter();
  const { language } = useI18n();
  const { user } = useAuth();
  const isTamil = language === "ta";

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form Fields
  const [formCategory, setFormCategory] = useState("Pest & Disease Control");
  const [formDistrict, setFormDistrict] = useState("Thanjavur");
  const [formTitle, setFormTitle] = useState("");
  const [formContent, setFormContent] = useState("");
  const [formTags, setFormTags] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formContent.trim()) {
      setErrorMsg(
        isTamil
          ? "கேள்வியின் தலைப்பு மற்றும் விரிவான விளக்கத்தை உள்ளிடவும்."
          : "Please provide both question title and description."
      );
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const authorName = user?.fullName || user?.email?.split("@")[0] || "Balamurugan Ramanathan";
    const authorRole = (user?.role || "farmer").toLowerCase().replace(/[\s-]/g, "_");

    const newPost = {
      id: `post-${Date.now()}`,
      author: authorName,
      authorRole: authorRole.includes("super") || authorRole.includes("admin") ? "expert" : "farmer",
      district: formDistrict,
      category: formCategory,
      title: formTitle.trim(),
      content: formContent.trim(),
      likes: 1,
      repliesCount: 0,
      hasExpertVerifiedAnswer: false,
      timeAgo: "Just now",
    };

    try {
      const existing = localStorage.getItem("agroai_community_posts");
      const postsList = existing ? JSON.parse(existing) : [];
      postsList.unshift(newPost);
      localStorage.setItem("agroai_community_posts", JSON.stringify(postsList));

      setSuccessMsg(
        isTamil
          ? "உங்கள் கேள்வி விவசாய சமூகத்தில் வெற்றிகரமாக வெளியிடப்பட்டது!"
          : "Your question has been posted to the Farmer Community!"
      );

      setTimeout(() => {
        router.push("/community");
      }, 900);
    } catch {
      setErrorMsg("Failed to save post");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6 pb-16">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between">
          <Link
            href="/community"
            className="inline-flex items-center gap-2 text-xs font-bold text-[var(--text-secondary)] hover:text-[#168653] dark:hover:text-[#00F5A0] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isTamil ? "விவசாய சமூகத்திற்கு திரும்பு" : "Back to Farmer Community"}</span>
          </Link>
          <span className="text-xs px-2.5 py-1 rounded-full bg-[#168653]/15 text-[#168653] dark:text-[#00F5A0] font-bold border border-[#168653]/30">
            {isTamil ? "புதிய கேள்வி கேட்க" : "Ask a Question"}
          </span>
        </div>

        {/* Page Header Banner */}
        <div className="p-6 rounded-3xl bg-gradient-to-br from-[#0F2F1D] via-[#11281E] to-[#0A1A12] border border-[#00F5A0]/25 shadow-xl text-white">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-2xl bg-[#00F5A0]/15 border border-[#00F5A0]/30 flex items-center justify-center text-[#00F5A0]">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight">
                {isTamil ? "விவசாய சமூகத்திடம் கேள்வி கேட்க" : "Ask the Tamil Nadu Farmer Community"}
              </h1>
              <p className="text-xs text-emerald-100/70">
                {isTamil
                  ? "88+ முன்னோடி விவசாயிகள் மற்றும் சான்றளிக்கப்பட்ட வேளாண் விஞ்ஞானிகளிடம் சந்தேகங்களை கேட்டு உடனடி விளக்கம் பெறுங்கள்."
                  : "Crowdsource practical field wisdom, organic tips, and local mandi intelligence from thousands of verified farmers."}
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

        {/* Form Container */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-sm space-y-6">
          {/* Section 1: Classification & Region */}
          <div>
            <h2 className="text-sm font-bold text-[var(--text-primary)] mb-3 flex items-center gap-2">
              <Tag className="w-4 h-4 text-[#168653] dark:text-[#00F5A0]" />
              {isTamil ? "1. தலைப்பு பிரிவு & மாவட்டம்" : "1. Topic Category & District"}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5">
                  {isTamil ? "கேள்வி பிரிவு *" : "Topic Category *"}
                </label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {isTamil ? c.label_ta : c.label_en}
                    </option>
                  ))}
                </select>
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
                  {TN_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="h-px bg-[var(--border)]" />

          {/* Section 2: Question Title & Details */}
          <div>
            <h2 className="text-sm font-bold text-[var(--text-primary)] mb-3 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#168653] dark:text-[#00F5A0]" />
              {isTamil ? "2. கேள்வி தலைப்பு & முழு விளக்கம்" : "2. Question Title & Detailed Query"}
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5">
                  {isTamil ? "கேள்வியின் தலைப்பு * (சுருக்கமாகவும் தெளிவாகவும்)" : "Question Title * (Clear & Specific)"}
                </label>
                <input
                  type="text"
                  required
                  placeholder={
                    isTamil
                      ? "எ.கா: மக்காச்சோளத்தில் படைப்புழு தாக்குதலை கட்டுப்படுத்த சிறந்த இயற்கை முறை என்ன?"
                      : "e.g. Best organic spray for Fall Armyworm management in 30-day Maize?"
                  }
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5">
                  {isTamil ? "முழு விளக்கம் & உங்கள் கள அனுபவம் *" : "Detailed Explanation & Current Field Observations *"}
                </label>
                <textarea
                  rows={6}
                  required
                  placeholder={
                    isTamil
                      ? "பயிரின் வயது, எந்த பகுதியில் பாதிப்பு உள்ளது, இதுவரை என்ன மருந்துகள் தெளித்தீர்கள், போன்ற முழு விவரங்களை எழுதவும்..."
                      : "Describe crop age, weather conditions, symptom spread across plots, any prior sprays or organic concoctions attempted, and specific advice you are looking for..."
                  }
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5 flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-[#168653]" />
                  {isTamil ? "குறிச்சொற்கள் (காற்புள்ளியால் பிரிக்கவும்)" : "Tags (comma-separated)"}
                </label>
                <input
                  type="text"
                  placeholder="e.g. maize, bio-control, trichogramma, pest"
                  value={formTags}
                  onChange={(e) => setFormTags(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
                />
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--border)]">
            <Link
              href="/community"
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
              <span>{submitting ? (isTamil ? "வெளியிடப்படுகிறது..." : "Posting...") : (isTamil ? "கேள்வியை வெளியிடு" : "Post Question to Community")}</span>
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}

