"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { apiRequest } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n";
import {
  FolderLock,
  ArrowLeft,
  Upload,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Calendar,
  Building,
  ShieldCheck,
  Hash,
  RefreshCw,
  X,
  FileCheck
} from "lucide-react";

export default function NewDocumentUploadPage() {
  const router = useRouter();
  const { language } = useI18n();
  const isTamil = language === "ta";

  // Form State
  const [formCategory, setFormCategory] = useState("identity");
  const [formDocType, setFormDocType] = useState("aadhaar");
  const [formTitle, setFormTitle] = useState("");
  const [formDocNumber, setFormDocNumber] = useState("");
  const [formIssuingAuthority, setFormIssuingAuthority] = useState("");
  const [formIssueDate, setFormIssueDate] = useState("");
  const [formExpiryDate, setFormExpiryDate] = useState("");
  const [formNotes, setFormNotes] = useState("");

  // File Upload State
  const [formFileName, setFormFileName] = useState("");
  const [formFileSize, setFormFileSize] = useState<number>(0);
  const [formMimeType, setFormMimeType] = useState("application/pdf");
  const [formFileDataB64, setFormFileDataB64] = useState<string | null>(null);
  const [fileValidationStatus, setFileValidationStatus] = useState<"idle" | "valid" | "invalid">("idle");

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setUploadError(null);
    if (!file) {
      setFileValidationStatus("idle");
      return;
    }

    const validMimes = [
      "application/pdf",
      "image/jpeg",
      "image/png",
      "image/jpg",
    ];

    if (!validMimes.includes(file.type)) {
      setFileValidationStatus("invalid");
      setUploadError(
        isTamil
          ? "தவறான கோப்பு வகை. PDF, JPG அல்லது PNG கோப்புகள் மட்டுமே அனுமதிக்கப்படும்."
          : "Invalid file format. Only PDF, JPG, and PNG files are accepted."
      );
      return;
    }

    // Max 10MB limit
    if (file.size > 10 * 1024 * 1024) {
      setFileValidationStatus("invalid");
      const mbSize = (file.size / (1024 * 1024)).toFixed(2);
      setUploadError(
        isTamil
          ? `கோப்பு அளவு 10MB வரம்பை மீறுகிறது (${mbSize} MB). தயவுசெய்து 10MB-க்குள் உள்ள ஆவணத்தை பதிவேற்றவும்.`
          : `File size exceeds 10MB (${mbSize} MB). Please choose a document smaller than 10MB.`
      );
      return;
    }

    setFileValidationStatus("valid");
    setFormFileName(file.name);
    setFormFileSize(file.size);
    setFormMimeType(file.type);

    if (!formTitle) {
      const cleanName = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
      setFormTitle(cleanName.charAt(0).toUpperCase() + cleanName.slice(1));
    }

    const reader = new FileReader();
    reader.onload = () => {
      setFormFileDataB64(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const input = document.getElementById("doc-file-input") as HTMLInputElement;
      if (input) {
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(file);
        input.files = dataTransfer.files;
        handleFileChange({ target: input } as any);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError(null);

    if (!formTitle.trim() || formTitle.trim().length < 3) {
      setUploadError(
        isTamil
          ? "ஆவணத்தின் தலைப்பு குறைந்தது 3 எழுத்துக்களைக் கொண்டிருக்க வேண்டும்."
          : "Document title must contain at least 3 characters."
      );
      return;
    }

    if (!formFileName && !formFileDataB64) {
      setUploadError(
        isTamil
          ? "பதிவேற்றம் செய்ய ஒரு ஆவணக் கோப்பை (PDF, JPG, அல்லது PNG) தேர்வு செய்யவும்."
          : "Please select a valid document file (PDF, JPG, or PNG) to upload."
      );
      return;
    }

    setUploading(true);

    const payload = {
      title: formTitle.trim(),
      category: formCategory,
      doc_type: formDocType,
      document_type: formDocType,
      doc_number: formDocNumber.trim() || undefined,
      document_number: formDocNumber.trim() || undefined,
      issuing_authority: formIssuingAuthority.trim() || undefined,
      issue_date: formIssueDate || undefined,
      expiry_date: formExpiryDate || undefined,
      notes: formNotes.trim() || undefined,
      file_name: formFileName,
      file_size: formFileSize,
      mime_type: formMimeType,
      file_data_b64: formFileDataB64,
    };

    try {
      await apiRequest("/api/v1/documents", {
        method: "POST",
        body: payload,
      });

      setUploadSuccess(
        isTamil ? "ஆவணம் வெற்றிகரமாக பாதுகாப்பாக சேமிக்கப்பட்டது!" : "Document uploaded and encrypted in vault successfully!"
      );

      setTimeout(() => {
        router.push("/documents");
      }, 900);
    } catch (err: any) {
      setUploadError(err.message || "Failed to upload document");
    } finally {
      setUploading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6 pb-16">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center justify-between">
          <Link
            href="/documents"
            className="inline-flex items-center gap-2 text-xs font-bold text-[var(--text-secondary)] hover:text-[#168653] dark:hover:text-[#00F5A0] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isTamil ? "ஆவண பெட்டகத்திற்கு திரும்பு" : "Back to Document Vault"}</span>
          </Link>
          <span className="text-xs px-2.5 py-1 rounded-full bg-[#168653]/15 text-[#168653] dark:text-[#00F5A0] font-bold border border-[#168653]/30">
            {isTamil ? "புதிய ஆவணம் பதிவேற்றம்" : "New Document Upload"}
          </span>
        </div>

        {/* Page Header */}
        <div className="p-6 rounded-3xl bg-gradient-to-br from-[#0F2F1D] via-[#11281E] to-[#0A1A12] border border-[#00F5A0]/25 shadow-xl text-white">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-2xl bg-[#00F5A0]/15 border border-[#00F5A0]/30 flex items-center justify-center text-[#00F5A0]">
              <FolderLock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight">
                {isTamil ? "விவசாய ஆவணத்தை பதிவேற்றம் செய்" : "Upload Document to Farmer Vault"}
              </h1>
              <p className="text-xs text-emerald-100/70">
                {isTamil
                  ? "பட்டா, சிட்டா, ஆதார், மற்றும் வங்கி ஆவணங்களை 256-bit குறியாக்கத்துடன் பாதுகாப்பாக சேமிக்கவும்."
                  : "Encrypted storage for Aadhaar, Patta/Chitta, Bank Passbooks, and Soil Health Cards with auto-scheme eligibility checks."}
              </p>
            </div>
          </div>
        </div>

        {/* Alerts */}
        {uploadError && (
          <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}
        {uploadSuccess && (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-2 font-bold animate-pulse">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{uploadSuccess}</span>
          </div>
        )}

        {/* Form Container */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-sm space-y-6">
          {/* Section 1: Classification */}
          <div>
            <h2 className="text-sm font-bold text-[var(--text-primary)] mb-3 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#168653] dark:text-[#00F5A0]" />
              {isTamil ? "1. ஆவண வகை & பிரிவு" : "1. Document Category & Type"}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5">
                  {isTamil ? "ஆவணப் பிரிவு *" : "Document Category *"}
                </label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
                >
                  <option value="identity">{isTamil ? "அடையாள ஆவணங்கள் (KYC)" : "Identity & KYC (Aadhaar, Voter ID)"}</option>
                  <option value="land_records">{isTamil ? "நில ஆவணங்கள் (Patta/Chitta)" : "Land Records & Ownership"}</option>
                  <option value="banking">{isTamil ? "வங்கி & KCC ஆவணங்கள்" : "Banking & Kisan Credit Card"}</option>
                  <option value="soil_reports">{isTamil ? "மண் & பாசன நீர் ஆய்வு" : "Soil Health & Water Test Reports"}</option>
                  <option value="subsidy_scheme">{isTamil ? "அரசு மானிய சான்றிதழ்கள்" : "Government Scheme Certificates"}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5">
                  {isTamil ? "குறிப்பிட்ட ஆவண மாதிரி *" : "Specific Document Type *"}
                </label>
                <select
                  value={formDocType}
                  onChange={(e) => setFormDocType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
                >
                  <option value="aadhaar">{isTamil ? "ஆதார் அட்டை (Aadhaar Card)" : "Aadhaar Card"}</option>
                  <option value="patta_chitta">{isTamil ? "பட்டா / சிட்டா (Patta/Chitta)" : "Patta / Chitta Land Extract"}</option>
                  <option value="bank_passbook">{isTamil ? "வங்கி பாஸ்புக் (Bank Passbook)" : "Bank Passbook / Cancelled Cheque"}</option>
                  <option value="soil_health_card">{isTamil ? "மண் வள அட்டை (Soil Health Card)" : "Soil Health Card"}</option>
                  <option value="kisan_credit_card">{isTamil ? "கிசான் கிரெடிட் கார்டு (KCC)" : "Kisan Credit Card (KCC) Doc"}</option>
                  <option value="ration_card">{isTamil ? "குடும்ப அட்டை (Ration Card)" : "Smart Family Ration Card"}</option>
                </select>
              </div>
            </div>
          </div>

          <div className="h-px bg-[var(--border)]" />

          {/* Section 2: Metadata */}
          <div>
            <h2 className="text-sm font-bold text-[var(--text-primary)] mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#168653] dark:text-[#00F5A0]" />
              {isTamil ? "2. தலைப்பு & சான்றிதழ் விவரங்கள்" : "2. Document Title & Details"}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5">
                  {isTamil ? "ஆவணத்தின் தலைப்பு *" : "Document Title *"}
                </label>
                <input
                  type="text"
                  required
                  placeholder={isTamil ? "எ.கா: தஞ்சாவூர் பட்டா சான்றிதழ்" : "e.g. Primary Agricultural Land Patta"}
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5 flex items-center gap-1">
                  <Hash className="w-3.5 h-3.5 text-[#168653]" />
                  {isTamil ? "ஆவண எண் / சான்றிதழ் எண்" : "Document / Certificate Number"}
                </label>
                <input
                  type="text"
                  placeholder={formDocType === "aadhaar" ? "XXXX-XXXX-1234" : "e.g. TN/2024/098712"}
                  value={formDocNumber}
                  onChange={(e) => setFormDocNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5 flex items-center gap-1">
                  <Building className="w-3.5 h-3.5 text-[#168653]" />
                  {isTamil ? "வழங்கிய துறை / நிறுவனம்" : "Issuing Authority / Dept"}
                </label>
                <input
                  type="text"
                  placeholder="e.g. Revenue Dept, Govt of TN"
                  value={formIssuingAuthority}
                  onChange={(e) => setFormIssuingAuthority(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#168653]" />
                  {isTamil ? "வழங்கப்பட்ட தேதி" : "Issue Date"}
                </label>
                <input
                  type="date"
                  value={formIssueDate}
                  onChange={(e) => setFormIssueDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#168653]" />
                  {isTamil ? "காலாவதி தேதி (இருப்பின்)" : "Expiry Date (Optional)"}
                </label>
                <input
                  type="date"
                  value={formExpiryDate}
                  onChange={(e) => setFormExpiryDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
                />
              </div>
            </div>
          </div>

          <div className="h-px bg-[var(--border)]" />

          {/* Section 3: File Upload Zone */}
          <div>
            <h2 className="text-sm font-bold text-[var(--text-primary)] mb-3 flex items-center gap-2">
              <Upload className="w-4 h-4 text-[#168653] dark:text-[#00F5A0]" />
              {isTamil ? "3. கோப்பு பதிவேற்றம் (PDF, JPG, PNG - அதிகபட்சம் 10MB)" : "3. File Attachment (PDF, JPG, PNG - Max 10MB)"}
            </h2>

            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              className={`p-6 border-2 border-dashed rounded-2xl text-center transition-all ${
                fileValidationStatus === "valid"
                  ? "border-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/20"
                  : fileValidationStatus === "invalid"
                  ? "border-red-500 bg-red-50/20 dark:bg-red-950/20"
                  : "border-[var(--border)] bg-[var(--surface-muted)]/50 hover:border-[#168653]"
              }`}
            >
              <input
                type="file"
                id="doc-file-input"
                accept=".pdf,.png,.jpg,.jpeg"
                onChange={handleFileChange}
                className="hidden"
              />

              {fileValidationStatus === "valid" ? (
                <div className="space-y-2">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center mx-auto">
                    <FileCheck className="w-6 h-6" />
                  </div>
                  <p className="text-xs font-bold text-[var(--text-primary)]">{formFileName}</p>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    {(formFileSize / 1024).toFixed(1)} KB &bull; {formMimeType}
                  </p>
                  <label
                    htmlFor="doc-file-input"
                    className="inline-block px-3 py-1 text-xs font-bold text-[#168653] dark:text-[#00F5A0] hover:underline cursor-pointer"
                  >
                    {isTamil ? "வேறு கோப்பை தேர்வு செய்" : "Change File"}
                  </label>
                </div>
              ) : (
                <label htmlFor="doc-file-input" className="cursor-pointer space-y-2 block">
                  <div className="w-12 h-12 rounded-full bg-[#168653]/15 text-[#168653] dark:text-[#00F5A0] flex items-center justify-center mx-auto">
                    <Upload className="w-6 h-6" />
                  </div>
                  <p className="text-xs font-bold text-[var(--text-primary)]">
                    {isTamil ? "கோப்பை இங்கே இழுத்துவிடவும் அல்லது உலாவவும்" : "Drag and drop your file here, or click to browse"}
                  </p>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Supported formats: PDF, PNG, JPG (Up to 10 MB)
                  </p>
                </label>
              )}
            </div>

            {/* Notes / Remarks */}
            <div className="mt-4">
              <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5">
                {isTamil ? "கூடுதல் குறிப்புகள் (விருப்பத்தேர்வு)" : "Additional Notes (Optional)"}
              </label>
              <textarea
                rows={3}
                placeholder={isTamil ? "ஆவணம் குறித்த குறிப்புகள் அல்லது சரிபார்ப்பு தகவல்கள்..." : "Details regarding this document, survey numbers, or verification remarks..."}
                value={formNotes}
                onChange={(e) => setFormNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40 resize-none"
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--border)]">
            <Link
              href="/documents"
              className="px-5 py-2.5 rounded-xl border border-[var(--border)] text-xs font-bold text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] transition-colors"
            >
              {isTamil ? "ரத்து செய்" : "Cancel"}
            </Link>
            <button
              type="submit"
              disabled={uploading}
              className="px-6 py-2.5 rounded-xl bg-[#168653] hover:bg-[#123B2A] text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {uploading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>{isTamil ? "குறியாக்கம் செய்யப்பட்டு சேமிக்கப்படுகிறது..." : "Encrypting & Uploading..."}</span>
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  <span>{isTamil ? "பெட்டகத்தில் பதிவேற்று" : "Upload to Vault"}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}

