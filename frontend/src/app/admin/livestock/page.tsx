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

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-slate-900 border border-slate-800 shadow-xl">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-xs font-bold text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
            <span>Admin Governance Console</span>
          </div>
          <h1 className="text-2xl font-extrabold text-white">
            Livestock Schemes & Beneficiary Application Governance
          </h1>
          <p className="text-xs text-slate-400">
            Configure official government subsidies, manage eligibility thresholds, and track farmer scheme applications.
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
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm shadow-md transition self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Publish New Scheme</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-3 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab("schemes")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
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
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition ${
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
                {schemes.map((s) => (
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
                      {s.department.slice(0, 40)}...
                    </td>
                    <td className="p-3 font-semibold text-emerald-300">
                      ₹{s.financialBenefitMaxInr.toLocaleString("en-IN")} ({s.subsidyPercentage}%)
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-500/30">
                        {s.applicationDates.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => handleEditClick(s)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                        title="Edit Scheme Details"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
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
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {applications.map((app) => (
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
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-emerald-300">
                        {app.status}
                      </span>
                    </td>
                    <td className="p-3 text-slate-400 text-[11px]">
                      {app.submittedAt?.split("T")[0]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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
  );
}

