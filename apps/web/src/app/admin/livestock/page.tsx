"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Building2,
  Plus,
  Edit,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Users,
  Search,
  Filter,
  Calendar,
  DollarSign,
  FileText,
  X,
  Send,
} from "lucide-react";
import { api } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AdminControlCenterHeader } from "@/components/admin/AdminControlCenterHeader";

export default function AdminLivestockPage() {
  const { language } = useI18n();
  const isTamil = language === "ta";

  const [activeTab, setActiveTab] = useState<"schemes" | "applications" | "benchmarks">("schemes");

  const [schemes, setSchemes] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  // Form State for Scheme Add/Edit
  const [editingScheme, setEditingScheme] = useState<any>(null);
  const [formCode, setFormCode] = useState("");
  const [formNameEn, setFormNameEn] = useState("");
  const [formNameTa, setFormNameTa] = useState("");
  const [formDept, setFormDept] = useState("Department of Animal Husbandry, Govt of Tamil Nadu");
  const [formCategory, setFormCategory] = useState("Cow");
  const [formType, setFormType] = useState("Subsidy");
  const [formMaxBenefit, setFormMaxBenefit] = useState("50000");
  const [formSubsidyPercent, setFormSubsidyPercent] = useState("50");
  const [formUrl, setFormUrl] = useState("https://ahd.tn.gov.in");
  const [formStatus, setFormStatus] = useState("Open");

  // Filter & Search states
  const [schemeSearch, setSchemeSearch] = useState("");
  const [schemeCategoryFilter, setSchemeCategoryFilter] = useState("all");
  const [appSearch, setAppSearch] = useState("");
  const [appStatusFilter, setAppStatusFilter] = useState("all");

  // Application Review State
  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewStatus, setReviewStatus] = useState("UNDER_REVIEW");
  const [reviewRemarks, setReviewRemarks] = useState("");
  const [updatingApp, setUpdatingApp] = useState(false);
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [schemesRes, appsRes] = await Promise.all([
        api.get("/livestock/schemes"),
        api.get("/livestock/admin/applications"),
      ]);
      if (schemesRes?.schemes) setSchemes(schemesRes.schemes);
      if (appsRes?.applications) setApplications(appsRes.applications);
    } catch (err) {
      console.error("Failed to load admin livestock data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleSaveScheme = async (e: React.FormEvent) => {
    e.preventDefault();
    const newScheme = {
      id: editingScheme ? editingScheme.id : `sch-${Date.now()}`,
      code: formCode || `TN-LIVESTOCK-${Math.floor(100 + Math.random() * 900)}`,
      nameEn: formNameEn,
      nameTa: formNameTa || formNameEn,
      governmentLevel: "State (Tamil Nadu)",
      department: formDept,
      category: formCategory,
      assistanceType: formType,
      financialBenefitMaxInr: Number(formMaxBenefit),
      benefitSummary: `${formSubsidyPercent}% subsidy up to ₹${Number(formMaxBenefit).toLocaleString("en-IN")}`,
      subsidyPercentage: Number(formSubsidyPercent),
      eligibilityCriteria: {
        districts: ["All 38 Districts of Tamil Nadu"],
        maxAnnualIncome: 120000,
        genderPriority: "Priority for Women Beneficiaries",
        landholding: "Small & Marginal Farmers",
        socialCategory: "All Categories",
        ageRange: "18+ years",
      },
      requiredDocuments: ["Aadhaar Card", "Ration Card", "Bank Passbook", "Cattle Tag Proof"],
      applicationProcess: "Apply through local Veterinary Dispensary or online e-Sevai portal.",
      officialPortalUrl: formUrl,
      applicationDates: {
        status: formStatus,
        openingDate: "2026-04-01",
        closingDate: "2026-12-31",
        note: "Published via Admin Console.",
      },
      contactDetails: "TNAHD Helpline: 1962",
      officialSource: "Tamil Nadu Animal Husbandry Policy Note",
      lastVerifiedDate: new Date().toISOString().split("T")[0],
      verificationStatus: "VERIFIED",
    };

    try {
      if (editingScheme?.dbId || editingScheme?.id) {
        await api.put(`/schemes/${editingScheme.dbId || editingScheme.id}`, {
          nameEn: newScheme.nameEn,
          nameTa: newScheme.nameTa,
          department: newScheme.department,
          category: "Livestock & Allied",
          financialBenefitMaxInr: newScheme.financialBenefitMaxInr,
          benefitSummary: newScheme.benefitSummary,
          officialPortalUrl: newScheme.officialPortalUrl,
        });
      } else {
        await api.post("/schemes", {
          code: newScheme.code,
          nameEn: newScheme.nameEn,
          nameTa: newScheme.nameTa,
          department: newScheme.department,
          category: "Livestock & Allied",
          descriptionEn: newScheme.benefitSummary,
          descriptionTa: newScheme.nameTa,
          financialBenefitMaxInr: newScheme.financialBenefitMaxInr,
          benefitSummary: newScheme.benefitSummary,
          eligibilitySummary: "Small & Marginal Farmers owning livestock",
          requiredDocuments: newScheme.requiredDocuments,
          officialPortalUrl: newScheme.officialPortalUrl,
          verificationSource: newScheme.officialSource,
        });
      }

      await fetchAdminData();
      setModalOpen(false);
      setEditingScheme(null);
      alert("Scheme successfully saved to PostgreSQL database!");
    } catch (err: any) {
      // Fallback update in state if offline
      if (editingScheme) {
        setSchemes(schemes.map((s) => (s.id === editingScheme.id ? newScheme : s)));
      } else {
        setSchemes([newScheme, ...schemes]);
      }
      setModalOpen(false);
      setEditingScheme(null);
    }
  };

  const handleEditClick = (scheme: any) => {
    setEditingScheme(scheme);
    setFormCode(scheme.code);
    setFormNameEn(scheme.nameEn);
    setFormNameTa(scheme.nameTa);
    setFormDept(scheme.department);
    setFormCategory(scheme.category);
    setFormType(scheme.assistanceType);
    setFormMaxBenefit(String(scheme.financialBenefitMaxInr));
    setFormSubsidyPercent(String(scheme.subsidyPercentage));
    setFormUrl(scheme.officialPortalUrl);
    setFormStatus(scheme.applicationDates.status);
    setModalOpen(true);
  };

  const handleReviewAppClick = (app: any) => {
    setSelectedApp(app);
    setReviewStatus(app.status || "UNDER_REVIEW");
    setReviewRemarks(app.officerRemarks || "");
    setReviewModalOpen(true);
  };

  const handleSaveAppStatus = async (newStatus?: string) => {
    if (!selectedApp) return;
    const targetStatus = newStatus || reviewStatus;
    try {
      setUpdatingApp(true);
      await api.patch(`/livestock/admin/applications/${selectedApp.id}/status`, {
        status: targetStatus,
        officerRemarks: reviewRemarks,
      });
      setActionSuccessMsg(`Application ${selectedApp.trackingNumber || selectedApp.id} updated to ${targetStatus}!`);
      setTimeout(() => setActionSuccessMsg(null), 4000);
      setReviewModalOpen(false);
      setSelectedApp(null);
      await fetchAdminData();
    } catch (err: any) {
      alert("Failed to update status: " + (err.message || err));
    } finally {
      setUpdatingApp(false);
    }
  };

  const handleDeleteScheme = async (id: string, code: string) => {
    if (!confirm(`Are you sure you want to unpublish scheme ${code}?`)) return;
    try {
      await api.delete(`/livestock/admin/schemes/${id}`);
      setActionSuccessMsg(`Scheme ${code} removed from active registry.`);
      setTimeout(() => setActionSuccessMsg(null), 3000);
      await fetchAdminData();
    } catch (err: any) {
      alert("Failed to remove scheme: " + (err.message || err));
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-10">
        {/* Admin Navigation Hub */}
        <AdminControlCenterHeader activeTab="livestock" />

        {/* Action Header Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-xs font-bold text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              <span>Livestock Beneficiary Subsidies & Schemes</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white">
              Livestock Schemes & Beneficiary Application Governance
            </h1>
            <p className="text-xs text-slate-400 max-w-2xl">
              Configure official government subsidies, manage eligibility thresholds, and inspect & verify farmer scheme applications.
            </p>
          </div>

          <button
            onClick={() => {
              setEditingScheme(null);
              setFormCode("");
              setFormNameEn("");
              setFormNameTa("");
              setModalOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm shadow-md transition self-start sm:self-auto cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Publish New Scheme</span>
          </button>
        </div>

      {actionSuccessMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center gap-2 shadow-sm">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{actionSuccessMsg}</span>
        </div>
      )}

      {/* KPI Metric Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active Schemes</div>
          <div className="text-2xl font-black text-white mt-1">{schemes.length}</div>
          <div className="text-[11px] text-emerald-400 mt-0.5">TN Animal Husbandry</div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Applications Logged</div>
          <div className="text-2xl font-black text-amber-400 mt-1">{applications.length}</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Across 38 TN Districts</div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Disbursed / Sanctioned</div>
          <div className="text-2xl font-black text-emerald-400 mt-1">
            {applications.filter((a) => a.status === "DISBURSED" || a.status === "VERIFIED_ELIGIBLE").length}
          </div>
          <div className="text-[11px] text-emerald-300 mt-0.5">Subsidy Grants Released</div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Under Action / Review</div>
          <div className="text-2xl font-black text-cyan-400 mt-1">
            {applications.filter((a) => a.status === "UNDER_REVIEW" || a.status === "FIELD_VERIFICATION_PENDING").length}
          </div>
          <div className="text-[11px] text-cyan-300 mt-0.5">Awaiting Field Inspection</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-3 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab("schemes")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
            activeTab === "schemes"
              ? "bg-emerald-600/20 text-emerald-400 border border-emerald-500/40"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Active Government Schemes ({schemes.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("applications")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
            activeTab === "applications"
              ? "bg-emerald-600/20 text-emerald-400 border border-emerald-500/40"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Farmer Application Ledger ({applications.length})</span>
        </button>
      </div>

      {/* TAB 1: SCHEMES TABLE */}
      {activeTab === "schemes" && (
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search scheme code or name..."
                value={schemeSearch}
                onChange={(e) => setSchemeSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Category:</span>
              <select
                value={schemeCategoryFilter}
                onChange={(e) => setSchemeCategoryFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300"
              >
                <option value="all">All Livestock Categories</option>
                <option value="Cow">Cow / Dairy</option>
                <option value="Goat">Goat & Sheep</option>
                <option value="Poultry">Country Chicken</option>
                <option value="Infrastructure">Shed & Infrastructure</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px]">
                <tr>
                  <th className="p-3">Code & Category</th>
                  <th className="p-3">Scheme Name</th>
                  <th className="p-3">Department</th>
                  <th className="p-3">Max Benefit / Subsidy</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {schemes
                  .filter((s) => {
                    if (schemeCategoryFilter !== "all" && s.category !== schemeCategoryFilter) return false;
                    if (schemeSearch && !s.nameEn?.toLowerCase().includes(schemeSearch.toLowerCase()) && !s.code?.toLowerCase().includes(schemeSearch.toLowerCase())) return false;
                    return true;
                  })
                  .map((s) => (
                  <tr key={s.id} className="hover:bg-slate-800/30 transition">
                    <td className="p-3">
                      <span className="font-mono font-bold text-emerald-400 block">{s.code}</span>
                      <span className="text-[10px] text-slate-500">{s.category} • {s.assistanceType}</span>
                    </td>
                    <td className="p-3">
                      <p className="font-bold text-white">{s.nameEn}</p>
                      <p className="text-[11px] text-emerald-400">{s.nameTa}</p>
                    </td>
                    <td className="p-3 text-slate-400 text-[11px]">
                      {s.department?.slice(0, 40)}...
                    </td>
                    <td className="p-3 font-semibold text-emerald-300">
                      ₹{s.financialBenefitMaxInr?.toLocaleString("en-IN")} ({s.subsidyPercentage}%)
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-500/30">
                        {s.applicationDates?.status || "Open"}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleEditClick(s)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
                          title="Edit Scheme Details"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteScheme(s.id, s.code)}
                          className="p-1.5 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/10 transition cursor-pointer"
                          title="Unpublish / Delete Scheme"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: APPLICATIONS LEDGER */}
      {activeTab === "applications" && (
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search tracking ID, applicant, or district..."
                value={appSearch}
                onChange={(e) => setAppSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400">Status:</span>
              <select
                value={appStatusFilter}
                onChange={(e) => setAppStatusFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300"
              >
                <option value="all">All Verification Statuses</option>
                <option value="UNDER_REVIEW">Under Review</option>
                <option value="FIELD_VERIFICATION_PENDING">Field Verification</option>
                <option value="VERIFIED_ELIGIBLE">Verified Eligible</option>
                <option value="DISBURSED">Disbursed</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px]">
                <tr>
                  <th className="p-3">Tracking ID</th>
                  <th className="p-3">Applicant Name</th>
                  <th className="p-3">Mobile Contact</th>
                  <th className="p-3">District</th>
                  <th className="p-3">Target Scheme</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Date</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {applications
                  .filter((app) => {
                    if (appStatusFilter !== "all" && app.status !== appStatusFilter) return false;
                    if (appSearch) {
                      const q = appSearch.toLowerCase();
                      const matchName = app.applicantName?.toLowerCase().includes(q);
                      const matchTrack = app.trackingNumber?.toLowerCase().includes(q);
                      const matchDist = app.district?.toLowerCase().includes(q);
                      if (!matchName && !matchTrack && !matchDist) return false;
                    }
                    return true;
                  })
                  .map((app) => (
                  <tr key={app.id} className="hover:bg-slate-800/30 transition">
                    <td className="p-3 font-mono font-bold text-emerald-400">
                      {app.trackingNumber || app.id}
                    </td>
                    <td className="p-3 font-semibold text-white">
                      {app.applicantName}
                    </td>
                    <td className="p-3 font-mono text-slate-300">
                      {app.mobileNumber}
                    </td>
                    <td className="p-3 text-slate-300">
                      {app.district || "Thanjavur"}
                    </td>
                    <td className="p-3 font-bold text-amber-400">
                      {app.schemeCode}
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        app.status === "DISBURSED"
                          ? "bg-emerald-950 text-emerald-300 border border-emerald-500/30"
                          : app.status === "VERIFIED_ELIGIBLE"
                          ? "bg-blue-950 text-blue-300 border border-blue-500/30"
                          : app.status === "FIELD_VERIFICATION_PENDING"
                          ? "bg-purple-950 text-purple-300 border border-purple-500/30"
                          : app.status === "REJECTED"
                          ? "bg-red-950 text-red-300 border border-red-500/30"
                          : "bg-amber-950 text-amber-300 border border-amber-500/30"
                      }`}>
                        {app.status}
                      </span>
                    </td>
                    <td className="p-3 text-slate-400 text-[11px]">
                      {app.submittedAt?.split("T")[0]}
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => handleReviewAppClick(app)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-slate-950 text-[11px] font-bold transition cursor-pointer"
                      >
                        Inspect & Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* BENEFICIARY APPLICATION REVIEW & ACTION MODAL */}
      {reviewModalOpen && selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-white text-base flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  Beneficiary Application Governance
                </h3>
                <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                  Tracking ID: {selectedApp.trackingNumber || selectedApp.id}
                </p>
              </div>
              <button
                onClick={() => setReviewModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-xs">
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Applicant</span>
                <span className="font-bold text-white">{selectedApp.applicantName}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Mobile Phone</span>
                <span className="font-mono text-emerald-400">{selectedApp.mobileNumber}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-bold">District / Block</span>
                <span className="text-slate-200">{selectedApp.district}</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] uppercase font-bold">Target Scheme</span>
                <span className="font-bold text-amber-400">{selectedApp.schemeCode}</span>
              </div>
              {selectedApp.notes && (
                <div className="col-span-2 pt-2 border-t border-slate-800 text-slate-300 text-[11px]">
                  <strong className="text-slate-400 block text-[10px] uppercase">Farmer Notes:</strong>
                  {selectedApp.notes}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-300">Set Verification Status</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  { id: "UNDER_REVIEW", label: "Under Review", color: "border-amber-500/50 text-amber-300 bg-amber-950/40" },
                  { id: "FIELD_VERIFICATION_PENDING", label: "Field Inspection", color: "border-purple-500/50 text-purple-300 bg-purple-950/40" },
                  { id: "VERIFIED_ELIGIBLE", label: "Verified Eligible", color: "border-blue-500/50 text-blue-300 bg-blue-950/40" },
                  { id: "DISBURSED", label: "Disbursed / Done", color: "border-emerald-500/50 text-emerald-300 bg-emerald-950/40" },
                  { id: "REJECTED", label: "Reject Application", color: "border-red-500/50 text-red-300 bg-red-950/40" },
                ].map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setReviewStatus(st.id)}
                    className={`p-2 rounded-xl text-[11px] font-bold border transition text-center cursor-pointer ${
                      reviewStatus === st.id ? st.color + " ring-2 ring-emerald-500" : "border-slate-800 bg-slate-950 text-slate-400 hover:text-white"
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-300">Officer Inspection Remarks</label>
              <textarea
                rows={3}
                value={reviewRemarks}
                onChange={(e) => setReviewRemarks(e.target.value)}
                placeholder="Enter field verification findings, Aadhaar/Patta check details, or reason for sanction..."
                className="w-full p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setReviewModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleSaveAppStatus()}
                disabled={updatingApp}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition shadow-md cursor-pointer"
              >
                {updatingApp ? "Saving..." : "Commit Status to Database"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SCHEME ADD / EDIT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-white text-base">
                {editingScheme ? "Edit Government Scheme" : "Publish Official Livestock Scheme"}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveScheme} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Scheme Code</label>
                  <input
                    type="text"
                    required
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    placeholder="e.g. TN-FREE-COW"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Target Animal</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  >
                    <option value="Cow">Cow / Dairy</option>
                    <option value="Goat/Sheep">Goat & Sheep</option>
                    <option value="Poultry">Hen & Poultry</option>
                    <option value="Multi-Livestock">Multi-Livestock</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Scheme Title (English)</label>
                <input
                  type="text"
                  required
                  value={formNameEn}
                  onChange={(e) => setFormNameEn(e.target.value)}
                  placeholder="e.g. Tamil Nadu Free Milch Cow Distribution Scheme"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Scheme Title (Tamil)</label>
                <input
                  type="text"
                  value={formNameTa}
                  onChange={(e) => setFormNameTa(e.target.value)}
                  placeholder="e.g. விலையில்லா கறவை மாடுகள் வழங்கும் திட்டம்"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Assistance Type</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  >
                    <option value="Free Animal">Free Animal</option>
                    <option value="Subsidy">Subsidy</option>
                    <option value="Infrastructure">Infrastructure</option>
                    <option value="Insurance">Insurance</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Max Benefit (₹)</label>
                  <input
                    type="number"
                    value={formMaxBenefit}
                    onChange={(e) => setFormMaxBenefit(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Subsidy %</label>
                  <input
                    type="number"
                    value={formSubsidyPercent}
                    onChange={(e) => setFormSubsidyPercent(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Official Portal URL</label>
                <input
                  type="url"
                  value={formUrl}
                  onChange={(e) => setFormUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition shadow-lg mt-2"
              >
                Save & Update Scheme in Registry
              </button>
            </form>
          </div>
        </div>
      )}
      </div>
    </DashboardLayout>
  );
}

