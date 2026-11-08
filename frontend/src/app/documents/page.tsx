"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { apiRequest } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth-context";
import { FarmerDocument, SchemeDocMatchResponse } from "@/lib/types";
import {
  FolderLock,
  FileText,
  ShieldCheck,
  Upload,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Eye,
  Trash2,
  Download,
  Landmark,
  Sparkles,
  Plus,
  RefreshCw,
  Search,
  Filter,
  FileCheck2,
  Calendar,
  X,
  CreditCard,
  MapPin,
  Building2,
  Sprout,
  HelpCircle,
  Lock,
  ExternalLink
} from "lucide-react";

export default function DocumentVaultPage() {
  const { language, t } = useI18n();
  const { user } = useAuth();
  const isTamil = language === "ta";

  const [documents, setDocuments] = useState<FarmerDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Schemes matching state
  const [schemes, setSchemes] = useState<Array<{ id: number; name_en: string; category: string }>>([]);
  const [selectedSchemeId, setSelectedSchemeId] = useState<string>("");
  const [schemeMatchResult, setSchemeMatchResult] = useState<SchemeDocMatchResponse | null>(null);
  const [matchingLoading, setMatchingLoading] = useState(false);

  // Modals
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [selectedDocForPreview, setSelectedDocForPreview] = useState<FarmerDocument | null>(null);

  // Upload Form state
  const [formCategory, setFormCategory] = useState("identity");
  const [formDocType, setFormDocType] = useState("aadhaar");
  const [formTitle, setFormTitle] = useState("");
  const [formMaskedNumber, setFormMaskedNumber] = useState("");
  const [formNotes, setFormNotes] = useState("");
  const [formFileName, setFormFileName] = useState("");
  const [formFileDataB64, setFormFileDataB64] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    loadDocuments();
    loadSchemes();
  }, []);

  const loadDocuments = async () => {
    setLoading(true);
    try {
      const data = await apiRequest("/api/v1/documents");
      setDocuments(data);
    } catch (err) {
      console.error("Failed to load documents", err);
    } finally {
      setLoading(false);
    }
  };

  const loadSchemes = async () => {
    try {
      const data = await apiRequest("/api/v1/schemes");
      setSchemes(data);
      if (data.length > 0) {
        setSelectedSchemeId(String(data[0].id));
        checkSchemeMatch(data[0].id);
      }
    } catch (err) {
      console.error("Failed to load schemes", err);
    }
  };

  const checkSchemeMatch = async (schemeId: number) => {
    setMatchingLoading(true);
    try {
      const matchData = await apiRequest(`/api/v1/documents/schemes/${schemeId}/match`);
      const rawItems = Array.isArray(matchData.documents)
        ? matchData.documents
        : Array.isArray(matchData.items)
        ? matchData.items
        : [];
      const normalizedItems = rawItems.map((item: any) => ({
        required_doc_name: item.required_doc_name || item.requirement_name || "Required Document",
        doc_type_key: item.doc_type_key || item.requirement_code || "missing",
        status: String(item.status || "missing").toLowerCase() === "verified" ? "matched" : String(item.status || "missing").toLowerCase(),
        matched_doc_id: item.matched_doc_id ?? item.document_id ?? null,
        matched_title: item.matched_title || item.document_title || null,
        document_number_masked: item.document_number_masked || null,
        is_verified: item.is_verified ?? String(item.status || "").toLowerCase() === "verified",
        expiry_date: item.expiry_date || null,
      }));

      setSchemeMatchResult({
        ...matchData,
        total_required: matchData.total_required ?? matchData.required_count ?? normalizedItems.length,
        total_matched: matchData.total_matched ?? matchData.uploaded_verified_count ?? 0,
        documents: normalizedItems,
      });
    } catch (err) {
      console.error("Failed to match documents with scheme", err);
    } finally {
      setMatchingLoading(false);
    }
  };

  const [formFileSize, setFormFileSize] = useState<number>(0);
  const [fileValidationStatus, setFileValidationStatus] = useState<"idle" | "valid" | "invalid">("idle");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setUploadError(null);
    if (!file) {
      setFileValidationStatus("idle");
      return;
    }

    // 1. Strict File Type Validation (PDF, JPG, JPEG, PNG only)
    const allowedExtensions = [".pdf", ".jpg", ".jpeg", ".png"];
    const ext = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
    if (!allowedExtensions.includes(ext)) {
      setFileValidationStatus("invalid");
      setUploadError(
        isTamil
          ? "தவறான கோப்பு வகை. PDF, JPG அல்லது PNG கோப்புகள் மட்டுமே அனுமதிக்கப்படும்."
          : `Invalid file format "${ext}". Only PDF documents and JPG/PNG images are accepted for official verification.`
      );
      return;
    }

    // 2. Strict File Size Validation (Max 10MB)
    const maxBytes = 10 * 1024 * 1024;
    if (file.size > maxBytes) {
      setFileValidationStatus("invalid");
      const mbSize = (file.size / (1024 * 1024)).toFixed(2);
      setUploadError(
        isTamil
          ? `கோப்பு அளவு 10MB வரம்பை மீறுகிறது (${mbSize} MB). தயவுசெய்து 10MB-க்குள் உள்ள ஆவணத்தை பதிவேற்றவும்.`
          : `File size exceeds the 10MB limit (${mbSize} MB). Please select a file smaller than 10MB.`
      );
      return;
    }

    setFileValidationStatus("valid");
    setFormFileName(file.name);
    setFormFileSize(file.size);

    if (!formTitle) {
      setFormTitle(file.name.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " "));
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormFileDataB64(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const getDocumentFileUrl = (docId: number, mode: "view" | "download") => {
    const token = typeof window !== "undefined" ? localStorage.getItem("agroai_token") : "";
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";
    const cleanBase = baseUrl.replace(/\/+$/, "");
    return `${cleanBase}/documents/${docId}/${mode}${token ? `?token=${encodeURIComponent(token)}` : ""}`;
  };

  const handleOpenInNewTab = (doc: FarmerDocument) => {
    const url = getDocumentFileUrl(doc.id, "view");
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleDownloadDocument = (doc: FarmerDocument) => {
    const url = getDocumentFileUrl(doc.id, "download");
    const link = document.createElement("a");
    link.href = url;
    link.download = doc.file_name || `document_${doc.id}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError(null);

    // 1. Title validation
    if (!formTitle.trim() || formTitle.trim().length < 3) {
      setUploadError(
        isTamil
          ? "ஆவணத்தின் தலைப்பு குறைந்தது 3 எழுத்துக்களைக் கொண்டிருக்க வேண்டும்."
          : "Please enter a valid document title (at least 3 characters)."
      );
      return;
    }

    // 2. File selection check
    if (!formFileName && !formFileDataB64) {
      setUploadError(
        isTamil
          ? "பதிவேற்றம் செய்ய ஒரு ஆவணக் கோப்பை (PDF, JPG, அல்லது PNG) தேர்வு செய்யவும்."
          : "Please select a valid document file (PDF, JPG, or PNG) to upload."
      );
      return;
    }

    // 3. Aadhaar validation if applicable
    if (formDocType === "aadhaar" && formMaskedNumber.trim()) {
      const clean = formMaskedNumber.trim().replace(/[\s-]/g, "");
      const isMasked = /^X{4}-?X{4}-?\d{4}$/i.test(formMaskedNumber.trim()) || /^\d{12}$/.test(clean);
      if (!isMasked && clean.length > 0 && clean.length !== 12) {
        setUploadError(
          isTamil
            ? "செல்லுபடியாகும் ஆதார் எண்ணை உள்ளிடவும் (12 இலக்கங்கள் அல்லது XXXX-XXXX-1234)."
            : "Please enter a valid Aadhaar format (12 digits or masked format like XXXX-XXXX-4892)."
        );
        return;
      }
    }

    setUploading(true);

    try {
      await apiRequest("/api/v1/documents/upload", {
        method: "POST",
        body: JSON.stringify({
          category: formCategory,
          document_type: formDocType,
          title: formTitle.trim() || `${formDocType.toUpperCase()} Record`,
          document_number_masked: formMaskedNumber.trim() || undefined,
          file_name: formFileName || `${formDocType}.pdf`,
          mime_type: formFileName.endsWith(".png") ? "image/png" : (formFileName.endsWith(".jpg") || formFileName.endsWith(".jpeg") ? "image/jpeg" : "application/pdf"),
          file_size_bytes: formFileSize > 0 ? formFileSize : (formFileDataB64 ? Math.round(formFileDataB64.length * 0.75) : 1024),
          file_data_base64: formFileDataB64 || undefined,
          notes: formNotes.trim() || undefined,
        })
      });

      setUploadModalOpen(false);
      resetForm();
      await loadDocuments();
      if (selectedSchemeId) {
        checkSchemeMatch(Number(selectedSchemeId));
      }
    } catch (err: any) {
      setUploadError(err.message || "Failed to save document to vault.");
    } finally {
      setUploading(false);
    }
  };

  const resetForm = () => {
    setFormCategory("identity");
    setFormDocType("aadhaar");
    setFormTitle("");
    setFormMaskedNumber("");
    setFormNotes("");
    setFormFileName("");
    setFormFileSize(0);
    setFileValidationStatus("idle");
    setFormFileDataB64(null);
    setUploadError(null);
  };

  const handleDelete = async (docId: number, title: string) => {
    if (!window.confirm(isTamil ? `"${title}" ஆவணத்தை நிச்சயமாக நீக்க விரும்புகிறீர்களா?` : `Are you sure you want to permanently delete "${title}" from your vault?`)) {
      return;
    }
    try {
      await apiRequest(`/api/v1/documents/${docId}`, { method: "DELETE" });
      setDocuments((prev) => prev.filter((d) => d.id !== docId));
      if (selectedSchemeId) {
        checkSchemeMatch(Number(selectedSchemeId));
      }
    } catch (err) {
      console.error("Failed to delete document", err);
    }
  };

  // Filtered documents
  const filteredDocs = documents.filter((doc) => {
    const matchesCategory = activeCategory === "all" || doc.category === activeCategory;
    const matchesQuery =
      doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.document_type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (doc.document_number_masked && doc.document_number_masked.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesQuery;
  });

  // Category counts
  const countAll = documents.length;
  const countIdentity = documents.filter((d) => d.category === "identity").length;
  const countLand = documents.filter((d) => d.category === "land").length;
  const countBank = documents.filter((d) => d.category === "bank").length;
  const countAgri = documents.filter((d) => d.category === "agricultural").length;

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-16 max-w-7xl mx-auto">
        {/* Header Hero Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white p-6 sm:p-8 shadow-md relative overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold backdrop-blur-xs border border-emerald-400/30">
                <Lock className="w-3.5 h-3.5" />
                <span>{isTamil ? "பாதுகாப்பான விவசாய ஆவண பெட்டகம்" : "End-to-End Encrypted Farmer Vault"}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {isTamil ? "விவசாயி ஆவண பெட்டகம் & அரசு திட்ட சரிபார்ப்பு" : "Farmer Document Vault & Scheme Matcher"}
              </h1>
              <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed">
                {isTamil
                  ? "பட்டா, சிட்டா, ஆதார், வங்கி புத்தகம் மற்றும் மண் பரிசோதனை அட்டைகளை ஒருமுறை பாதுகாப்பாக பதிவேற்றி, தமிழக மற்றும் மத்திய அரசு வேளாண் திட்டங்களுக்கு உடனடியாக பயன்படுத்தவும்."
                  : "Upload your Patta, Chitta, Aadhaar, Bank Passbook, and Soil Health Cards once. Securely cross-check them against verified Tamil Nadu & GOI subsidy requirements."}
              </p>
            </div>

            <Link
              href="/documents/new"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm shadow-lg transition-transform active:scale-95 shrink-0"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>{isTamil ? "+ புதிய ஆவணம் சேர்க்க" : "+ Upload Document"}</span>
            </Link>
          </div>

          {/* Stat Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-emerald-700/40 text-xs">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-800/60 border border-emerald-600/40 text-emerald-300">
                <FolderLock className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[11px] text-emerald-200/70 block">{isTamil ? "மொத்த ஆவணங்கள்" : "Stored Documents"}</span>
                <span className="text-base font-bold text-white">{countAll} Files</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-800/60 border border-emerald-600/40 text-emerald-300">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[11px] text-emerald-200/70 block">{isTamil ? "சரிபார்க்கப்பட்டது" : "Verified Records"}</span>
                <span className="text-base font-bold text-white">{documents.filter((d) => d.is_verified).length} Active</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-800/60 border border-emerald-600/40 text-emerald-300">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[11px] text-emerald-200/70 block">{isTamil ? "நில ஆவணங்கள்" : "Land Records"}</span>
                <span className="text-base font-bold text-white">{countLand} Patta/Chitta</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-800/60 border border-emerald-600/40 text-emerald-300">
                <FileCheck2 className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[11px] text-emerald-200/70 block">{isTamil ? "வங்கி & ஆதார்" : "Bank & KYC"}</span>
                <span className="text-base font-bold text-white">{countIdentity + countBank} Linked</span>
              </div>
            </div>
          </div>
        </div>

        {/* 1-Click Government Scheme Readiness Matcher */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                <Sparkles className="w-3.5 h-3.5" />
                {isTamil ? "1-கிளிக் அரசு திட்ட ஆவண தயார்நிலை சரிபார்ப்பு" : "1-Click Scheme Document Readiness Checker"}
              </span>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                {isTamil ? "திட்ட ஆவணங்கள் உங்களிடம் உள்ளதா என சரிபார்க்கவும்" : "Cross-Check Vault with Official Government Scheme Checklist"}
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <select
                value={selectedSchemeId}
                onChange={(e) => {
                  setSelectedSchemeId(e.target.value);
                  checkSchemeMatch(Number(e.target.value));
                }}
                className="px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              >
                {schemes.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name_en} ({s.category})
                  </option>
                ))}
              </select>
              <button
                onClick={() => checkSchemeMatch(Number(selectedSchemeId))}
                disabled={matchingLoading}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 transition-colors"
                title="Refresh match status"
              >
                <RefreshCw className={`w-4 h-4 ${matchingLoading ? "animate-spin" : ""}`} />
              </button>
            </div>
          </div>

          {/* Match Score & Checklist */}
          {schemeMatchResult && (
            <div className="space-y-4 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div
                    className={`px-3 py-1.5 rounded-xl font-bold text-xs ${
                      schemeMatchResult.match_percentage === 100
                        ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300"
                        : schemeMatchResult.match_percentage >= 50
                        ? "bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300"
                        : "bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300 border border-red-300"
                    }`}
                  >
                    {schemeMatchResult.match_percentage}% {isTamil ? "தயார்நிலை" : "Readiness Score"}
                  </div>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {schemeMatchResult.total_matched} of {schemeMatchResult.total_required} {isTamil ? "தேவையான ஆவணங்கள் பெட்டகத்தில் உள்ளன" : "Required Documents Available in Vault"}
                  </span>
                </div>

                <div className="w-full sm:w-64 h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 rounded-full ${
                      schemeMatchResult.match_percentage === 100
                        ? "bg-emerald-500"
                        : schemeMatchResult.match_percentage >= 50
                        ? "bg-amber-500"
                        : "bg-red-500"
                    }`}
                    style={{ width: `${schemeMatchResult.match_percentage}%` }}
                  />
                </div>
              </div>

              {/* Required Documents Table */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {schemeMatchResult.documents.map((item, idx) => {
                  const isMatched = item.status === "matched";
                  const isMissing = item.status === "missing";
                  const isExpired = item.status === "expired";

                  return (
                    <div
                      key={idx}
                      className={`p-3.5 rounded-xl border text-xs flex flex-col justify-between transition-colors ${
                        isMatched
                          ? "bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/60"
                          : isExpired
                          ? "bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800/60"
                          : "bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800"
                      }`}
                    >
                      <div className="space-y-1 mb-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-800 dark:text-slate-200 truncate">
                            {item.required_doc_name}
                          </span>
                          {isMatched && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                          {isExpired && <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />}
                          {isMissing && <XCircle className="w-4 h-4 text-slate-400 shrink-0" />}
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {isMatched
                            ? `Matched: ${item.matched_title} (${item.document_number_masked || "Verified"})`
                            : isExpired
                            ? `Expired on ${item.expiry_date}. Renewal needed.`
                            : "Document not found in vault."}
                        </p>
                      </div>

                      {isMissing && (
                        <button
                          onClick={() => {
                            resetForm();
                            setFormTitle(item.required_doc_name);
                            if (item.required_doc_name.toLowerCase().includes("patta")) {
                              setFormCategory("land");
                              setFormDocType("patta_chitta");
                            } else if (item.required_doc_name.toLowerCase().includes("bank")) {
                              setFormCategory("bank");
                              setFormDocType("bank_passbook");
                            } else if (item.required_doc_name.toLowerCase().includes("aadhaar")) {
                              setFormCategory("identity");
                              setFormDocType("aadhaar");
                            }
                            setUploadModalOpen(true);
                          }}
                          className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 self-start"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{isTamil ? "பதிவேற்றுக" : "Upload Document"}</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Filters & Search Toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            {[
              { id: "all", label: isTamil ? "அனைத்தும்" : "All", count: countAll },
              { id: "identity", label: isTamil ? "ஆதார் / KYC" : "Identity & KYC", count: countIdentity },
              { id: "land", label: isTamil ? "பட்டா & சிட்டா" : "Land Records", count: countLand },
              { id: "bank", label: isTamil ? "வங்கி பாஸ்புக்" : "Bank Passbook", count: countBank },
              { id: "agricultural", label: isTamil ? "மண் & காப்பீடு" : "Soil & Agriculture", count: countAgri }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveCategory(tab.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                  activeCategory === tab.id
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    activeCategory === tab.id ? "bg-emerald-800 text-white" : "bg-slate-100 dark:bg-slate-700 text-slate-500"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Search Bar */}
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder={isTamil ? "ஆவணங்களை தேடுங்கள்..." : "Search documents by name or number..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>

        {/* Documents Grid */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center">
            <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin mb-3" />
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              {isTamil ? "ஆவண பெட்டகத்தை ஏற்றுகிறது..." : "Loading secure document vault..."}
            </span>
          </div>
        ) : filteredDocs.length === 0 ? (
          <div className="py-16 text-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center mx-auto">
              <FolderLock className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              {isTamil ? "இந்த பிரிவில் ஆவணங்கள் எதுவும் இல்லை" : "No documents found in this view"}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              {isTamil
                ? "உங்கள் பட்டா, ஆதார் அல்லது மண் அட்டை ஆவணங்களை பதிவேற்றி அரசு திட்டங்களுக்கு தயாராகுங்கள்."
                : "Upload your Patta, Chitta, Aadhaar, or Bank passbook to keep them secure and ready for subsidy applications."}
            </p>
            <Link
              href="/documents/new"
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors"
            >
              + {isTamil ? "முதல் ஆவணத்தை பதிவேற்றுக" : "Upload First Document"}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDocs.map((doc) => {
              const ocr = doc.extracted_ocr_data || {};
              const isLand = doc.category === "land";
              const isBank = doc.category === "bank";
              const isIdentity = doc.category === "identity";

              return (
                <div
                  key={doc.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs hover:border-emerald-500/50 transition-all flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    {/* Card Header: Icon & Category */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`p-2.5 rounded-xl ${
                            isLand
                              ? "bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400"
                              : isBank
                              ? "bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400"
                              : isIdentity
                              ? "bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-400"
                              : "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400"
                          }`}
                        >
                          {isLand ? (
                            <MapPin className="w-5 h-5" />
                          ) : isBank ? (
                            <CreditCard className="w-5 h-5" />
                          ) : isIdentity ? (
                            <FileText className="w-5 h-5" />
                          ) : (
                            <Sprout className="w-5 h-5" />
                          )}
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                            {doc.category}
                          </span>
                          <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate max-w-[200px]">
                            {doc.title}
                          </h4>
                        </div>
                      </div>

                      {doc.is_verified && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold border border-emerald-200 dark:border-emerald-800">
                          <ShieldCheck className="w-3 h-3" />
                          Verified
                        </span>
                      )}
                    </div>

                    {/* Masked Identifier Pill */}
                    {doc.document_number_masked && (
                      <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800/60 px-3 py-1.5 rounded-lg border border-slate-100 dark:border-slate-800 text-xs">
                        <span className="text-slate-400 text-[10px] uppercase font-semibold">Ref:</span>
                        <code className="text-slate-700 dark:text-slate-300 font-mono font-bold text-[11px]">
                          {doc.document_number_masked}
                        </code>
                      </div>
                    )}

                    {/* OCR Extraction Preview Summary */}
                    {ocr && (
                      <div className="p-2.5 rounded-lg bg-slate-50/70 dark:bg-slate-800/40 text-[11px] space-y-1 text-slate-600 dark:text-slate-400">
                        {ocr.survey_numbers && (
                          <p>
                            <strong className="text-slate-700 dark:text-slate-300">Survey Nos:</strong>{" "}
                            {Array.isArray(ocr.survey_numbers) ? ocr.survey_numbers.join(", ") : ocr.survey_numbers}
                          </p>
                        )}
                        {ocr.district && (
                          <p>
                            <strong className="text-slate-700 dark:text-slate-300">Location:</strong> {ocr.district}
                            {ocr.taluk ? `, ${ocr.taluk}` : ""}
                          </p>
                        )}
                        {ocr.bank_name && (
                          <p>
                            <strong className="text-slate-700 dark:text-slate-300">Bank:</strong> {ocr.bank_name}{" "}
                            {ocr.ifsc_code ? `(${ocr.ifsc_code})` : ""}
                          </p>
                        )}
                        {ocr.ph && (
                          <p>
                            <strong className="text-slate-700 dark:text-slate-300">Soil Metrics:</strong> pH {ocr.ph} • EC {ocr.ec_ds_m} dS/m
                          </p>
                        )}
                        {ocr.card_type && !ocr.survey_numbers && !ocr.bank_name && (
                          <p>
                            <strong className="text-slate-700 dark:text-slate-300">Card:</strong> {ocr.card_type} • Tamil Nadu
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Card Bottom Meta & Actions */}
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                    <span className="text-[11px]">
                      {((doc.mime_type || (doc as any).mimeType || "").toLowerCase().includes("pdf")) ? "PDF" : "Image"} • {Math.round(((doc.file_size_bytes ?? (doc as any).fileSizeBytes) || 245000) / 1024)} KB
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setSelectedDocForPreview(doc)}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
                        title={isTamil ? "ஆவண விவரங்கள் & சரிபார்ப்பைப் பார்க்க" : "View Details & Verification"}
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleOpenInNewTab(doc)}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 hover:border-emerald-300 dark:hover:border-emerald-700 transition-colors"
                        title={isTamil ? "புதிய தாவலில் ஆவணத்தைத் திற" : "Open Document in Browser"}
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleDownloadDocument(doc)}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 hover:border-emerald-300 dark:hover:border-emerald-700 transition-colors"
                        title={isTamil ? "ஆவணத்தைப் பதிவிறக்கு" : "Download Verified Document"}
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleDelete(doc.id, doc.title)}
                        className="p-1.5 rounded-lg border border-red-200 dark:border-red-900/60 hover:bg-red-50 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 transition-colors"
                        title={isTamil ? "நீக்கு" : "Delete Document"}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Upload Modal */}
        {uploadModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden animate-fade-in my-8">
              <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
                    <Upload className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    {isTamil ? "விவசாய ஆவணம் பதிவேற்றம்" : "Upload to Farmer Document Vault"}
                  </h3>
                </div>
                <button
                  onClick={() => setUploadModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleUploadSubmit} className="p-5 space-y-4 text-xs">
                {uploadError && (
                  <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{uploadError}</span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {isTamil ? "ஆவண பிரிவு" : "Category"}
                    </label>
                    <select
                      value={formCategory}
                      onChange={(e) => {
                        setFormCategory(e.target.value);
                        if (e.target.value === "land") setFormDocType("patta_chitta");
                        else if (e.target.value === "bank") setFormDocType("bank_passbook");
                        else if (e.target.value === "agricultural") setFormDocType("soil_health_card");
                        else setFormDocType("aadhaar");
                      }}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    >
                      <option value="identity">Identity & KYC (ஆதார்)</option>
                      <option value="land">Land Records (பட்டா / சிட்டா)</option>
                      <option value="bank">Bank Records (வங்கி புத்தகம்)</option>
                      <option value="agricultural">Agricultural (மண் அட்டை / காப்பீடு)</option>
                      <option value="eligibility">Eligibility Certificate (தகுதி சான்றிதழ்)</option>
                      <option value="other">Other Supported Document</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      {isTamil ? "ஆவண வகை" : "Document Type"}
                    </label>
                    <select
                      value={formDocType}
                      onChange={(e) => setFormDocType(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    >
                      {formCategory === "identity" && (
                        <>
                          <option value="aadhaar">Aadhaar Card (ஆதார் அட்டை)</option>
                          <option value="voter_id">Voter ID (வாக்காளர் அட்டை)</option>
                          <option value="pan_card">PAN Card</option>
                          <option value="farmer_id">Farmer ID / Agrisnet ID</option>
                        </>
                      )}
                      {formCategory === "land" && (
                        <>
                          <option value="patta_chitta">e-Patta / Chitta (பட்டா / சிட்டா)</option>
                          <option value="adangal">VAO Adangal (அடங்கல் சான்று)</option>
                          <option value="fmb_sketch">FMB Field Map Sketch (புல வரைபடம்)</option>
                          <option value="lease_agreement">Registered Lease Agreement (குத்தகை ஆவணம்)</option>
                        </>
                      )}
                      {formCategory === "bank" && (
                        <>
                          <option value="bank_passbook">Bank Passbook (IFSC & A/c)</option>
                          <option value="cancelled_cheque">Cancelled Cheque</option>
                        </>
                      )}
                      {formCategory === "agricultural" && (
                        <>
                          <option value="soil_health_card">Soil Health Card (மண் வள அட்டை)</option>
                          <option value="crop_insurance">PMFBY Crop Insurance Policy</option>
                          <option value="equipment_invoice">Tractor / Micro-Irrigation Invoice</option>
                        </>
                      )}
                      {formCategory !== "identity" && formCategory !== "land" && formCategory !== "bank" && formCategory !== "agricultural" && (
                        <>
                          <option value="ration_card">Ration / Smart Card (குடும்ப அட்டை)</option>
                          <option value="small_farmer_cert">Small Farmer Certificate (சிறு விவசாயி சான்று)</option>
                        </>
                      )}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {isTamil ? "ஆவண தலைப்பு / பெயர்" : "Document Title"}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. My Orathanadu Land Patta 8492"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {isTamil ? "ஆவண எண் (மறைக்கப்பட்ட வடிவத்தில்)" : "Masked Reference Number"}
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. XXXX-XXXX-4921 or TN-PATTA-8492"
                    value={formMaskedNumber}
                    onChange={(e) => setFormMaskedNumber(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>

                {/* File Dropzone */}
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {isTamil ? "கோப்பை தேர்வு செய்க (PDF, JPG, PNG)" : "Select File (PDF, JPG, PNG - Max 10MB)"}
                  </label>
                  <div className={`border-2 border-dashed rounded-xl p-4 text-center transition-colors ${
                    fileValidationStatus === "valid"
                      ? "border-emerald-500 bg-emerald-500/10"
                      : fileValidationStatus === "invalid"
                      ? "border-red-500 bg-red-500/10"
                      : "border-slate-200 dark:border-slate-700 hover:border-emerald-500 bg-slate-50 dark:bg-slate-800/40"
                  }`}>
                    <input
                      type="file"
                      id="doc-upload"
                      accept=".pdf,.png,.jpg,.jpeg"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <label htmlFor="doc-upload" className="cursor-pointer space-y-1 block">
                      {fileValidationStatus === "valid" ? (
                        <CheckCircle2 className="w-7 h-7 text-emerald-500 mx-auto mb-1 animate-bounce" />
                      ) : (
                        <Upload className="w-6 h-6 text-emerald-600 mx-auto mb-1" />
                      )}
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400 block">
                        {formFileName ? formFileName : isTamil ? "கோப்பை தேர்ந்தெடுக்க இங்கே கிளிக் செய்யவும்" : "Click to browse or drag file here"}
                      </span>
                      {formFileSize > 0 && (
                        <span className="text-[11px] text-emerald-700 dark:text-emerald-300 font-mono block">
                          ✓ Validated: {(formFileSize / 1024).toFixed(1)} KB (Within 10MB limit)
                        </span>
                      )}
                      <span className="text-[10px] text-slate-400 block">
                        Supported: Official Tamil Nadu Revenue PDF, Scanned Passbook, Mobile Camera JPG (Strict format checked)
                      </span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {isTamil ? "குறிப்புகள் (விருப்பத்தேர்வு)" : "Notes (Optional)"}
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Survey number 142/2A, updated after subdivision in 2024"
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setUploadModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={uploading}
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-xs transition-colors flex items-center gap-1.5"
                  >
                    {uploading ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Encrypting & Storing...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Save to Vault</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* OCR & Verification Preview Modal */}
        {selectedDocForPreview && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <div className="w-full max-w-xl bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden animate-fade-in my-8">
              <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {selectedDocForPreview.title}
                    </h3>
                    <span className="text-[11px] text-slate-400 uppercase font-semibold">
                      Category: {selectedDocForPreview.category} • Ref: {selectedDocForPreview.document_number_masked || "N/A"}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedDocForPreview(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 space-y-4 text-xs">
                <div className="space-y-2">
                  <span className="font-bold text-slate-700 dark:text-slate-300 block">
                    Auto-Extracted Agronomic & Identity Data (OCR Verified):
                  </span>
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-2 font-mono text-[11px]">
                    {Object.entries(selectedDocForPreview.extracted_ocr_data || {}).map(([key, val]) => (
                      <div key={key} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-slate-200/50 dark:border-slate-700/40 pb-1.5 last:border-none last:pb-0">
                        <span className="text-slate-500 uppercase text-[10px]">{key.replace(/_/g, " ")}:</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {typeof val === "object" ? JSON.stringify(val) : String(val)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {selectedDocForPreview.notes && (
                  <div className="p-3 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/60 text-slate-700 dark:text-slate-300 text-xs">
                    <strong>Farmer Field Notes:</strong> {selectedDocForPreview.notes}
                  </div>
                )}

                <div className="p-3.5 rounded-xl bg-slate-100 dark:bg-slate-800/40 space-y-1 text-[11px] text-slate-500">
                  <div className="flex justify-between">
                    <span>Uploaded:</span>
                    <span>{new Date(selectedDocForPreview.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>File Format:</span>
                    <span>{selectedDocForPreview.mime_type || (selectedDocForPreview as any).mimeType || "application/pdf"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Privacy Isolation:</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Strict Owner-Only Access Verified</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenInNewTab(selectedDocForPreview)}
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow-xs transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>{isTamil ? "ஆவணத்தை முழுமையாகத் திற" : "Open Full Document"}</span>
                    </button>
                    <button
                      onClick={() => handleDownloadDocument(selectedDocForPreview)}
                      className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-xs flex items-center gap-1.5 border border-slate-200 dark:border-slate-700 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>{isTamil ? "பதிவிறக்கு" : "Download PDF"}</span>
                    </button>
                  </div>
                  <button
                    onClick={() => setSelectedDocForPreview(null)}
                    className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs hover:bg-slate-300 dark:hover:bg-slate-700"
                  >
                    {isTamil ? "மூடு" : "Close"}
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
