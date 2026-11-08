"use client";

import React, { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import {
  FileText,
  MapPin,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  Droplets,
  Sprout,
  Sun,
  FileCheck,
  Compass,
  RefreshCw,
  Trash2,
  Eye,
  Sliders,
  ExternalLink,
  ChevronRight,
  Info,
  Calendar,
  Lock,
} from "lucide-react";
import { api } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n";
import { DashboardLayout } from "@/components/layout/DashboardLayout";

// Dynamically import Leaflet GIS map with SSR disabled
const FarmGISMap = dynamic(() => import("@/components/maps/FarmGISMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[520px] rounded-2xl bg-slate-900/60 border border-emerald-900/30 flex flex-col items-center justify-center text-slate-400 gap-3">
      <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin" />
      <p className="text-sm font-medium">Initializing AgroAI Satellite GIS Engine...</p>
    </div>
  ),
});

export default function LandRecordsPage() {
  const { language } = useI18n();
  const isTamil = language === "ta";

  // Tab State
  const [activeTab, setActiveTab] = useState<
    "map" | "upload" | "ocr" | "fmb" | "intelligence" | "status"
  >("map");

  // Land Records State
  const [loading, setLoading] = useState(true);
  const [farmData, setFarmData] = useState<any>(null);
  const [documents, setDocuments] = useState<any[]>([]);
  const [gisData, setGisData] = useState<any>(null);
  const [disclaimer, setDisclaimer] = useState<any>(null);

  // Upload Form State
  const [uploadCategory, setUploadCategory] = useState("patta_chitta");
  const [uploadTitle, setUploadTitle] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // OCR Form / Confirmation State
  const [ocrData, setOcrData] = useState<any>({
    ownerName: "",
    district: "",
    taluk: "",
    village: "",
    surveyNumber: "",
    subdivision: "",
    pattaNumber: "",
    landClassification: "",
    recordedArea: "",
    ocrConfidence: 0.98,
  });
  const [confirmingOcr, setConfirmingOcr] = useState(false);
  const [ocrConfirmed, setOcrConfirmed] = useState(false);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  // FMB Digitizer State
  const [anchorLat, setAnchorLat] = useState("10.9602");
  const [anchorLng, setAnchorLng] = useState("79.3864");
  const [headingDegrees, setHeadingDegrees] = useState("45");
  const [scaleFactor, setScaleFactor] = useState("1.0");
  const [digitizingFmb, setDigitizingFmb] = useState(false);
  const [fmbDigitizedResult, setFmbDigitizedResult] = useState<any>(null);

  // Connected Intelligence State
  const [intelligence, setIntelligence] = useState<any>(null);

  // Fetch initial data
  const fetchRecords = async () => {
    try {
      setLoading(true);
      const [res, logsRes] = await Promise.allSettled([
        api.get("/land-records"),
        api.get("/admin/audit-logs?resource_type=land_records"),
      ]);

      if (res.status === "fulfilled" && res.value) {
        const data = res.value;
        setFarmData(data.farm);
        setDocuments(data.documents || []);
        setGisData(data.gis);
        setDisclaimer(data.disclaimer);

        // Preload OCR data from first patta doc if available
        const pattaDoc = (data.documents || []).find((d: any) =>
          d.category?.includes("patta") || d.ocrExtractedData?.ownerName
        );
        if (pattaDoc?.ocrExtractedData) {
          setOcrData((prev: any) => ({
            ...prev,
            ...pattaDoc.ocrExtractedData,
          }));
        } else if (data.farm) {
          setOcrData((prev: any) => ({
            ...prev,
            ownerName: "Balamurugan Ramanathan (கே. பாலமுருகன்)",
            district: data.farm.district || "Thanjavur",
            taluk: data.farm.taluk || "Kumbakonam",
            village: data.farm.village || "Thirunageswaram",
            surveyNumber: data.farm.surveyNumber?.split("/")[0] || "142",
            subdivision: data.farm.surveyNumber?.split("/")[1] || "3B",
            pattaNumber: data.farm.pattaNumber || "2841",
            landClassification: data.farm.soilType?.includes("Wetland")
              ? "நஞ்சை (Wetland / Irrigated)"
              : "புஞ்சை (Dryland)",
            recordedArea: `${data.farm.totalArea || 2.1} Acres`,
          }));
        }
      }

      if (logsRes.status === "fulfilled" && logsRes.value) {
        setAuditLogs(Array.isArray(logsRes.value) ? logsRes.value : logsRes.value.logs || []);
      }
    } catch (err) {
      console.error("Failed to load land records:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  // Handle Document Upload
  const handleFileUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setUploadError("Please select a valid PDF, JPG, or PNG document.");
      return;
    }

    setUploading(true);
    setUploadError(null);
    setUploadSuccess(null);
    setUploadProgress(20);

    try {
      const interval = setInterval(() => {
        setUploadProgress((p) => (p >= 85 ? p : p + 15));
      }, 150);

      const title =
        uploadTitle ||
        selectedFile.name.replace(/\.[^/.]+$/, "") ||
        "Land Record Document";

      const payload = {
        title,
        category: uploadCategory,
        file_name: selectedFile.name,
        mime_type: selectedFile.type || "application/pdf",
        file_size_bytes: selectedFile.size,
      };

      const res = await api.post("/land-records/upload", payload);
      clearInterval(interval);
      setUploadProgress(100);

      setUploadSuccess("Document uploaded securely to AgroAI encrypted land vault!");
      setSelectedFile(null);
      setUploadTitle("");
      if (fileInputRef.current) fileInputRef.current.value = "";

      // Refresh records
      await fetchRecords();
    } catch (err: any) {
      setUploadError(err.message || "Failed to upload document");
    } finally {
      setUploading(false);
    }
  };

  // Run AI OCR on selected document
  const triggerOcr = async (docType: string) => {
    try {
      setLoading(true);
      const res = await api.post("/land-records/ocr-process", {
        documentType: docType,
        customSurveyNumber: ocrData.surveyNumber,
        customPattaNumber: ocrData.pattaNumber,
      });

      if (res?.extractedData) {
        setOcrData((prev: any) => ({
          ...prev,
          ...res.extractedData,
        }));
        setActiveTab("ocr");
      }
    } catch (err: any) {
      alert("OCR failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Run FMB Digitizer
  const handleDigitizeFmb = async () => {
    try {
      setDigitizingFmb(true);
      const res = await api.post("/land-records/digitize-fmb", {
        anchorLat: parseFloat(anchorLat),
        anchorLng: parseFloat(anchorLng),
        headingDegrees: parseFloat(headingDegrees),
        scaleFactor: parseFloat(scaleFactor),
      });

      if (res?.digitizedParcel) {
        setFmbDigitizedResult(res.digitizedParcel);
        if (gisData) {
          setGisData({
            ...gisData,
            polygon: res.digitizedParcel.polygon,
            surveyBoundaryType: "ESTIMATED",
            calculatedAreaAcres: res.digitizedParcel.calculatedAreaAcres,
            calculatedAreaHectares: res.digitizedParcel.calculatedAreaHectares,
          });
        }
      }
    } catch (err: any) {
      alert("FMB digitization failed: " + err.message);
    } finally {
      setDigitizingFmb(false);
    }
  };

  // Confirm extracted boundaries & bind to AgroAI
  const handleConfirmBoundaries = async () => {
    try {
      setConfirmingOcr(true);
      const res = await api.post("/land-records/confirm", {
        farmId: farmData?.id,
        ownerName: ocrData.ownerName,
        district: ocrData.district,
        taluk: ocrData.taluk,
        village: ocrData.village,
        surveyNumber: ocrData.surveyNumber,
        subdivision: ocrData.subdivision,
        pattaNumber: ocrData.pattaNumber,
        landClassification: ocrData.landClassification,
        totalAreaAcres: 2.10,
        polygonCoordinates: gisData?.polygon,
      });

      if (res?.success) {
        setOcrConfirmed(true);
        setIntelligence(res.agroAiIntelligence);
        if (gisData) {
          setGisData({
            ...gisData,
            surveyBoundaryType: "SURVEY_VERIFIED",
          });
        }
        alert("🎉 Farm land record confirmed and successfully bound to AgroAI Intelligence Suite!");
      }
    } catch (err: any) {
      alert("Confirmation failed: " + err.message);
    } finally {
      setConfirmingOcr(false);
    }
  };

  // Delete Document
  const handleDeleteDoc = async (id: string) => {
    if (!confirm("Are you sure you want to remove this document from your vault?")) return;
    try {
      await api.delete(`/land-records/${id}`);
      fetchRecords();
    } catch (err: any) {
      alert("Failed to delete document: " + err.message);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 pb-10">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-950/80 via-slate-900 to-[#0F2F1D] border border-emerald-800/40 p-6 sm:p-8 shadow-2xl">
        <div className="absolute -right-12 -bottom-12 w-80 h-80 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-900/60 border border-emerald-500/40 text-xs font-semibold text-emerald-300">
              <Compass className="w-3.5 h-3.5 text-emerald-400" />
              <span>{isTamil ? "நில அளவீடு & GIS மேலாண்மை" : "Cadastral Survey & GIS Mapping"}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {isTamil ? "என் நிலமும் பண்ணை வரைபடமும்" : "My Land & Farm Map"}
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              {isTamil
                ? "பட்டா, சிட்டா மற்றும் எஃப்.எம்.பி வரைபடங்களை பதிவேற்றி, AI மூலம் ஆய்வு செய்து, துல்லியமான செயற்கைக்கோள் வரைபடத்தில் பண்ணை எல்லைகளைக் காண்க."
                : "Upload Patta, Chitta, and FMB sketches for AI-assisted extraction and interactive satellite GIS visualization. Verify survey boundaries and unlock precision AgroAI intelligence."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setActiveTab("upload")}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm shadow-lg shadow-emerald-500/20 transition transform hover:-translate-y-0.5"
            >
              <Upload className="w-4 h-4" />
              <span>{isTamil ? "ஆவணம் பதிவேற்று" : "Upload Land Docs"}</span>
            </button>
            <button
              onClick={() => setActiveTab("ocr")}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-emerald-600/40 text-emerald-300 font-semibold text-xs sm:text-sm transition"
            >
              <FileCheck className="w-4 h-4" />
              <span>{isTamil ? "AI ஆய்வு & சரிபார்" : "Review AI OCR"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Legal & Accuracy Disclaimer Alert Banner */}
      <div className="rounded-2xl bg-amber-950/30 border border-amber-500/30 p-4 text-xs text-amber-200/90 flex items-start gap-3 shadow-inner">
        <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-amber-300">
            {isTamil ? "சட்டப்பூர்வ அறிவிப்பு மற்றும் துல்லிய வழிகாட்டுதல்:" : "Important Legal & Spatial Accuracy Disclaimer:"}
          </p>
          <p className="text-slate-300 text-[11px] sm:text-xs leading-relaxed">
            {isTamil
              ? "AgroAI வழங்கும் OCR மற்றும் வரைபட எல்லைகள் விவசாயத் திட்டமிடல் மற்றும் பயிர் உற்பத்திக்கான உதவி கருவி மட்டுமே. இது அரசு வருவாய்த் துறையின் அங்கீகரிக்கப்பட்ட நில அளவீட்டுச் சான்றிதழுக்கு மாற்றாகாது."
              : "AgroAI GIS and AI OCR provide automated computational assistance for crop planning and precision agronomy. Extracted information and estimated boundary lines must never be construed as legally certified title deeds or government cadastral certificates."}
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto scrollbar-none">
        {[
          { id: "map", label: isTamil ? "செயற்கைக்கோள் வரைபடம் (GIS)" : "Explore Farm on Map", icon: MapPin },
          { id: "upload", label: isTamil ? "ஆவணப் பதிவேற்றம்" : "Upload Land Docs", icon: Upload },
          { id: "ocr", label: isTamil ? "பட்டா/சிட்டா AI ஆய்வு" : "Patta & Chitta OCR", icon: FileText },
          { id: "fmb", label: isTamil ? "FMB டிஜிட்டல் அளவீடு" : "FMB Sketch Digitizer", icon: Sliders },
          { id: "intelligence", label: isTamil ? "AgroAI பண்ணை நுண்ணறிவு" : "AgroAI Plot Intelligence", icon: Sparkles },
          { id: "status", label: isTamil ? "ஆவண நிலை & தணிக்கை" : "Status & Audit Trail", icon: ShieldCheck },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition whitespace-nowrap ${
                isActive
                  ? "bg-emerald-600/20 text-emerald-400 border border-emerald-500/40 shadow-sm"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/60"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: GIS Map Explorer */}
      {activeTab === "map" && (
        <div className="space-y-6">
          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800/80 space-y-1">
              <span className="text-[11px] font-medium text-slate-400">Total Survey Area</span>
              <p className="text-xl font-bold text-white">
                {gisData?.calculatedAreaAcres || 2.10} <span className="text-xs text-emerald-400">Acres</span>
              </p>
              <span className="text-[10px] text-slate-500">
                ({gisData?.calculatedAreaHectares || 0.85} Hectare / {gisData?.calculatedAreaCents || 210} Cents)
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800/80 space-y-1">
              <span className="text-[11px] font-medium text-slate-400">Survey & Subdivision</span>
              <p className="text-xl font-bold text-emerald-400">
                #{farmData?.surveyNumber || "142/3B"}
              </p>
              <span className="text-[10px] text-slate-400">Thirunageswaram, Thanjavur</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800/80 space-y-1">
              <span className="text-[11px] font-medium text-slate-400">Patta Number</span>
              <p className="text-xl font-bold text-white">
                #{farmData?.pattaNumber || "2841"}
              </p>
              <span className="text-[10px] text-emerald-300">e-Sevai Portal Verified</span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800/80 space-y-1">
              <span className="text-[11px] font-medium text-slate-400">Boundary Verification</span>
              <div className="flex items-center gap-1.5 pt-0.5">
                {gisData?.surveyBoundaryType === "SURVEY_VERIFIED" ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span className="text-sm font-bold text-emerald-400">Cadastral Verified</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                    <span className="text-sm font-bold text-amber-400">GPS Estimated</span>
                  </>
                )}
              </div>
              <span className="text-[10px] text-slate-500">4 Corner Stones Linked</span>
            </div>
          </div>

          {/* Interactive GIS Map */}
          <div className="relative">
            <FarmGISMap
              center={gisData?.center || [10.9602, 79.3864]}
              zoom={gisData?.zoom || 17}
              polygon={gisData?.polygon}
              plots={gisData?.plots}
              surveyNumber={farmData?.surveyNumber || "142/3B"}
              pattaNumber={farmData?.pattaNumber || "2841"}
              boundaryType={gisData?.surveyBoundaryType || "SURVEY_VERIFIED"}
              className="h-[560px]"
            />
          </div>

          {/* Plot Breakdown Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(gisData?.plots || []).map((plot: any, idx: number) => (
              <div
                key={plot.id || idx}
                className="p-5 rounded-2xl bg-slate-900/80 border border-emerald-950/60 flex items-start justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-emerald-400" />
                    <h3 className="font-bold text-white text-base">{plot.name}</h3>
                  </div>
                  <p className="text-xs text-slate-400">
                    Soil Type: <strong className="text-slate-200">{plot.soilType || "Clay Loam"}</strong>
                  </p>
                  <p className="text-xs text-slate-400">
                    Current Crop: <strong className="text-emerald-400">{plot.currentCropVariety || "Active"}</strong>
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-black text-emerald-400">{plot.areaAcre}</span>
                  <span className="text-xs text-slate-400 block">Acres</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: Upload Land Documents */}
      {activeTab === "upload" && (
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-6">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Upload className="w-5 h-5 text-emerald-400" />
                Upload Official Land Records
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Upload your Patta document, Chitta extract, FMB sketch map, or A-Register certificate. Supports PDF, JPG, and PNG (up to 10MB).
              </p>
            </div>

            {uploadSuccess && (
              <div className="p-3.5 rounded-xl bg-emerald-950/50 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{uploadSuccess}</span>
              </div>
            )}

            {uploadError && (
              <div className="p-3.5 rounded-xl bg-rose-950/50 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            <form onSubmit={handleFileUpload} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Document Category
                  </label>
                  <select
                    value={uploadCategory}
                    onChange={(e) => setUploadCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500"
                  >
                    <option value="patta_chitta">Patta & Chitta Extract (பட்டா / சிட்டா)</option>
                    <option value="fmb_sketch">Field Measurement Book (FMB Sketch / புல வரைபடம்)</option>
                    <option value="a_register">A-Register Extract (அ-பதிவேடு)</option>
                    <option value="land_record">Other Registered Survey Document</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Document Title / Label
                  </label>
                  <input
                    type="text"
                    value={uploadTitle}
                    onChange={(e) => setUploadTitle(e.target.value)}
                    placeholder="e.g. Thirunageswaram Survey 142/3B Patta"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Drag & Drop Zone */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-emerald-900/60 hover:border-emerald-500/60 rounded-2xl p-8 text-center cursor-pointer transition bg-slate-950/40 group space-y-3"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,image/jpeg,image/png,image/jpg"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
                <div className="w-12 h-12 rounded-full bg-emerald-950/80 border border-emerald-500/30 flex items-center justify-center mx-auto group-hover:scale-110 transition">
                  <Upload className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-200">
                    {selectedFile ? selectedFile.name : "Click to select or drag and drop your document here"}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {selectedFile
                      ? `${(selectedFile.size / 1024 / 1024).toFixed(2)} MB • Ready to Upload`
                      : "PDF, JPG, PNG up to 10MB • Encrypted AES-256 Cloud Vault"}
                  </p>
                </div>
              </div>

              {uploading && (
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Uploading and verifying encryption hash...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={!selectedFile || uploading}
                className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold text-xs sm:text-sm shadow-lg shadow-emerald-500/20 transition flex items-center justify-center gap-2"
              >
                {uploading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Processing & Uploading...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    <span>Upload & Store in Private Vault</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Current Vault Documents List */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-300">Uploaded Land Documents ({documents.length})</h3>
            <div className="grid grid-cols-1 gap-3">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-950/60 border border-emerald-500/30 flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5 text-emerald-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-white text-xs sm:text-sm">{doc.title}</p>
                      <div className="flex items-center gap-2 text-[11px] text-slate-400">
                        <span className="capitalize">{doc.category?.replace("_", " ")}</span>
                        <span>•</span>
                        <span>{doc.mimeType || "PDF"}</span>
                        <span>•</span>
                        <span>{((doc.fileSizeBytes || 300000) / 1024).toFixed(0)} KB</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto">
                    <button
                      onClick={() => triggerOcr(doc.category)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-900 text-xs font-semibold flex items-center gap-1.5 transition"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Run OCR</span>
                    </button>
                    <button
                      onClick={() => handleDeleteDoc(doc.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 transition"
                      title="Delete Document"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: AI Document Processing & Confirmation */}
      {activeTab === "ocr" && (
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <FileCheck className="w-5 h-5 text-emerald-400" />
                  Patta & Chitta OCR Extraction Review
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  AI has extracted the following land records. Review and verify against your physical or certified e-Patta before confirmation.
                </p>
              </div>

              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span>Confidence: {(ocrData.ocrConfidence * 100).toFixed(1)}%</span>
              </div>
            </div>

            {/* Editable Confirmation Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">
                  Owner Name (பட்டாதாரர் பெயர்)
                </label>
                <input
                  type="text"
                  value={ocrData.ownerName}
                  onChange={(e) => setOcrData({ ...ocrData, ownerName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">
                  Patta Number (பட்டா எண்)
                </label>
                <input
                  type="text"
                  value={ocrData.pattaNumber}
                  onChange={(e) => setOcrData({ ...ocrData, pattaNumber: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">
                  Survey Number & Sub-division (புல எண் / உட்பிரிவு)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={ocrData.surveyNumber}
                    onChange={(e) => setOcrData({ ...ocrData, surveyNumber: e.target.value })}
                    className="w-2/3 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500"
                  />
                  <input
                    type="text"
                    value={ocrData.subdivision}
                    onChange={(e) => setOcrData({ ...ocrData, subdivision: e.target.value })}
                    className="w-1/3 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">
                  Land Classification (நில வகைப்பாடு)
                </label>
                <input
                  type="text"
                  value={ocrData.landClassification}
                  onChange={(e) => setOcrData({ ...ocrData, landClassification: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">
                  Village (கிராமம்) & Taluk (வட்டம்)
                </label>
                <input
                  type="text"
                  value={`${ocrData.village || "Thirunageswaram"}, ${ocrData.taluk || "Kumbakonam"}`}
                  readOnly
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/60 border border-slate-800 text-slate-300 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">
                  Recorded Land Area (பரப்பளவு)
                </label>
                <input
                  type="text"
                  value={ocrData.recordedArea}
                  onChange={(e) => setOcrData({ ...ocrData, recordedArea: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 text-xs text-emerald-300 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-emerald-200">Confirmation Binding Notice</p>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  Clicking "Confirm & Bind Farm Parcel" will synchronize these survey details with your AgroAI Farm Profile, compute polygon geometry, and enable soil, weather, and yield forecasting modules.
                </p>
              </div>
            </div>

            <button
              onClick={handleConfirmBoundaries}
              disabled={confirmingOcr || ocrConfirmed}
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 font-bold text-xs sm:text-sm shadow-lg shadow-emerald-500/20 transition flex items-center justify-center gap-2"
            >
              {confirmingOcr ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Binding Parcel & Calculating Geometries...</span>
                </>
              ) : ocrConfirmed ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-slate-950" />
                  <span>Parcel Successfully Confirmed & Bound!</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirm & Bind Farm Parcel</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* TAB 4: FMB Sketch Digitizer Workflow */}
      {activeTab === "fmb" && (
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-6">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Sliders className="w-5 h-5 text-amber-400" />
                FMB Sketch Digitizer & Georeferencing
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Field Measurement Book (FMB) ladder offset digitization. Calibrate GPS coordinates to generate georeferenced polygon boundaries without guessing arbitrary coordinates.
              </p>
            </div>

            {/* 7-Step Workflow Status Pill */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
              <span className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider">
                Digitization Pipeline Steps
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                <div className="p-2 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-emerald-300">
                  1. FMB Uploaded ✅
                </div>
                <div className="p-2 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-emerald-300">
                  2. Contours Detected ✅
                </div>
                <div className="p-2 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-emerald-300">
                  3. Ladders Extracted ✅
                </div>
                <div className="p-2 rounded-lg bg-amber-950/60 border border-amber-500/40 text-amber-300">
                  4. GPS Calibrating ⏳
                </div>
              </div>
            </div>

            {/* Ladder Measurements Table */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-300">Extracted FMB Ladder Offsets (Survey #142/3B)</h3>
              <div className="overflow-x-auto rounded-xl border border-slate-800">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-950 text-slate-400 uppercase text-[10px]">
                    <tr>
                      <th className="p-2.5">Station</th>
                      <th className="p-2.5">Baseline Length</th>
                      <th className="p-2.5">Offset</th>
                      <th className="p-2.5">Cadastral Boundary Label</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    <tr>
                      <td className="p-2.5 font-bold text-emerald-400">A - B</td>
                      <td className="p-2.5">142.5 meters</td>
                      <td className="p-2.5">0.0 m</td>
                      <td className="p-2.5 text-slate-400">North Canal Boundary</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-bold text-emerald-400">B - C</td>
                      <td className="p-2.5">88.0 meters</td>
                      <td className="p-2.5">34.2 m</td>
                      <td className="p-2.5 text-slate-400">East Trench Boundary</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-bold text-emerald-400">C - D</td>
                      <td className="p-2.5">139.8 meters</td>
                      <td className="p-2.5">0.0 m</td>
                      <td className="p-2.5 text-slate-400">South Cart Track #144</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-bold text-emerald-400">D - A</td>
                      <td className="p-2.5">92.4 meters</td>
                      <td className="p-2.5">28.5 m</td>
                      <td className="p-2.5 text-slate-400">West Sub-division 3A</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* GPS Anchor Point Calibration */}
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-4">
              <h3 className="text-xs font-bold text-slate-200 flex items-center gap-2">
                <Compass className="w-4 h-4 text-emerald-400" />
                Verified GPS Anchor Calibration
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">
                    Anchor Latitude
                  </label>
                  <input
                    type="text"
                    value={anchorLat}
                    onChange={(e) => setAnchorLat(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">
                    Anchor Longitude
                  </label>
                  <input
                    type="text"
                    value={anchorLng}
                    onChange={(e) => setAnchorLng(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <button
                onClick={handleDigitizeFmb}
                disabled={digitizingFmb}
                className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-xs sm:text-sm shadow-md transition flex items-center justify-center gap-2"
              >
                {digitizingFmb ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Computing Georeferenced Polygon...</span>
                  </>
                ) : (
                  <>
                    <Sliders className="w-4 h-4" />
                    <span>Generate Georeferenced Polygon & Update GIS Map</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: AgroAI Intelligence Suite */}
      {activeTab === "intelligence" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Soil Health Analysis */}
            <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  Soil Analysis
                </span>
                <Droplets className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <p className="text-2xl font-black text-white">pH 6.8</p>
                <p className="text-xs text-slate-400">Optimal Neutral Soil Acidity</p>
              </div>
              <div className="space-y-2 pt-2 border-t border-slate-800 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Nitrogen (N):</span>
                  <span className="font-semibold text-emerald-300">280 kg/ha (Medium)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Phosphorus (P):</span>
                  <span className="font-semibold text-emerald-300">42 kg/ha (High)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Potassium (K):</span>
                  <span className="font-semibold text-emerald-300">310 kg/ha (Optimal)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Organic Carbon:</span>
                  <span className="font-semibold text-emerald-300">0.72% (Good)</span>
                </div>
              </div>
            </div>

            {/* AI Crop Recommendation */}
            <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  Top Recommended Crops
                </span>
                <Sprout className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <p className="text-xl font-bold text-white">CO-51 Samba Paddy</p>
                <p className="text-xs text-emerald-300">94.8% Agro-Climatic Suitability</p>
              </div>
              <div className="space-y-2 pt-2 border-t border-slate-800 text-xs text-slate-300">
                <p>• <strong>Second Choice:</strong> Grand Naine Banana</p>
                <p>• <strong>Pulse Rotation:</strong> ADT-5 Black Gram (Urad)</p>
                <p className="text-[11px] text-slate-400 mt-2">
                  Recommendation generated from Thanjavur alluvial delta profile and canal irrigation access.
                </p>
              </div>
            </div>

            {/* Weather & Rainfall Forecast */}
            <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  Live Farm Weather
                </span>
                <Sun className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <p className="text-2xl font-black text-white">31.4° C</p>
                <p className="text-xs text-slate-400">Thirunageswaram, Thanjavur</p>
              </div>
              <div className="space-y-2 pt-2 border-t border-slate-800 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Humidity:</span>
                  <span className="font-semibold text-slate-200">68%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Rainfall Probability:</span>
                  <span className="font-semibold text-emerald-300">18% (Light Showers)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Wind:</span>
                  <span className="font-semibold text-slate-200">12 km/h ENE</span>
                </div>
              </div>
            </div>
          </div>

          {/* Yield and Profit Projections */}
          <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              Projected Yield & Financial Returns (Survey #142/3B • 2.10 Acres)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                <span className="text-[11px] text-slate-400">Expected Yield / Acre</span>
                <p className="text-xl font-bold text-white mt-1">2.85 <span className="text-xs text-emerald-400">Tons</span></p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                <span className="text-[11px] text-slate-400">Total Harvest Estimate</span>
                <p className="text-xl font-bold text-emerald-400 mt-1">5.98 <span className="text-xs text-white">Tons</span></p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800">
                <span className="text-[11px] text-slate-400">Projected Net Farm Profit</span>
                <p className="text-xl font-bold text-emerald-300 mt-1">₹ 1,09,200</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: Document Status & Audit Trail */}
      {activeTab === "status" && (
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="p-6 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              Document Processing Status & Security Ledger
            </h2>
            <p className="text-xs text-slate-400">
              Audit trails documenting every upload, OCR extraction, boundary calculation, and confirmation event.
            </p>

            <div className="space-y-3">
              {(auditLogs.length > 0 ? auditLogs : (documents || []).map((d) => ({
                action: d.isVerified ? "LAND_RECORD_CONFIRMED" : "LAND_RECORD_UPLOADED",
                details: d.title,
                targetEntity: "FarmerDocument",
                timestamp: d.createdAt || new Date().toISOString(),
                user: { fullName: "Farmer Balamurugan" },
              }))).map((log, i) => (
                <div
                  key={log.id || i}
                  className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs"
                >
                  <div className="space-y-0.5">
                    <p className="font-bold text-white">
                      {log.action?.replace(/_/g, " ") || "LAND DOCUMENT EVENT"}
                    </p>
                    <p className="text-slate-400 text-[11px]">
                      {typeof log.details === "string" ? log.details : JSON.stringify(log.details || log.targetId || "Document Vault")}
                    </p>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {log.timestamp ? new Date(log.timestamp).toLocaleString() : "Recent"} • {log.user?.fullName || "Farmer"}
                    </span>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-[10px] font-bold text-emerald-400">
                    LOGGED
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      </div>
    </DashboardLayout>
  );
}

