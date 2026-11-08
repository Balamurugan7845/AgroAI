"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AdminControlCenterHeader } from "@/components/admin/AdminControlCenterHeader";
import { apiRequest } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import {
  Landmark,
  Plus,
  Filter,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldCheck,
  Building2,
  X,
  FileText,
  AlertTriangle,
  RotateCcw
} from "lucide-react";

interface Scheme {
  id: number;
  slug: string;
  name_en: string;
  name_ta: string;
  department_en: string;
  government_level: string;
  category: string;
  status: string;
  version: number;
  verification_status: string;
  last_verified_date: string;
}

export default function AdminSchemesCMSPage() {
  const { user } = useAuth();
  const [schemes, setSchemes] = useState<Scheme[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // New Scheme Form State
  const [form, setForm] = useState({
    slug: "",
    name_en: "",
    name_ta: "",
    summary_en: "",
    summary_ta: "",
    department_en: "Department of Agriculture, Govt of Tamil Nadu",
    department_ta: "வேளாண்மைத் துறை, தமிழ்நாடு அரசு",
    government_level: "State",
    category: "Farmer Financial Assistance",
    benefit_type: "Direct Benefit Transfer",
    benefit_details_en: "",
    benefit_details_ta: "",
    official_source_name: "Government of Tamil Nadu Circular",
    official_source_url: "https://agrisnet.tn.gov.in"
  });

  useEffect(() => {
    loadAdminSchemes();
  }, [statusFilter]);

  const loadAdminSchemes = async () => {
    setLoading(true);
    try {
      const data = await apiRequest(`/admin/schemes?status_filter=${statusFilter}`);
      setSchemes(data);
    } catch (err) {
      console.error("Failed to load admin schemes", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateScheme = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiRequest("/admin/schemes", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          target_beneficiaries: ["Small & Marginal Farmers"],
          eligibility_criteria: { min_land_acres: 0.1, max_land_acres: 10.0 },
          required_documents: [{ id: "doc_patta", name: "Patta / Chitta", required: true }]
        })
      });
      setShowCreateModal(false);
      loadAdminSchemes();
    } catch (err: any) {
      alert(err.message || "Failed to create scheme");
    } finally {
      setSubmitting(false);
    }
  };

  const transitionState = async (schemeId: number, targetStatus: string) => {
    const reason = prompt(`Enter notes for transitioning scheme to '${targetStatus}':`, "Verified against official circular");
    if (reason === null) return;

    try {
      await apiRequest(`/admin/schemes/${schemeId}/transition`, {
        method: "POST",
        body: JSON.stringify({ target_status: targetStatus, review_notes: reason })
      });
      loadAdminSchemes();
    } catch (err: any) {
      alert(err.message || "Failed to transition scheme");
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-16">
        {/* Admin Navigation Hub */}
        <AdminControlCenterHeader activeTab="schemes" />

        {/* Action Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Link href="/admin/dashboard" className="text-xs font-semibold text-emerald-700 hover:underline">
                &larr; Admin Dashboard
              </Link>
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 mt-1">
              Agricultural Scheme Content & Publication CMS
            </h1>
            <p className="text-xs text-slate-500">
              Manage verified scheme records through the strict governance lifecycle: Draft &rarr; Under Review &rarr; Approved &rarr; Published.
            </p>
          </div>
          <Link
            href="/admin/schemes/new"
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#168653] to-[#00F5A0] text-slate-950 font-black text-xs shadow-md hover:opacity-95 transition-all flex items-center gap-1.5 self-start sm:self-auto cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Scheme Draft</span>
          </Link>
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {["all", "draft", "under_review", "approved", "published", "archived"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize shrink-0 transition-all ${
                statusFilter === st
                  ? "bg-slate-900 text-white dark:bg-emerald-600 shadow-xs"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
              }`}
            >
              {st.replace("_", " ")}
            </button>
          ))}
        </div>

        {/* CMS Table */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
          <div className="relative overflow-x-auto overflow-y-auto max-h-[540px] scrollbar-thin scrollbar-thumb-emerald-700/40 scrollbar-track-transparent">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="sticky top-0 z-10 bg-slate-50 dark:bg-slate-800 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200 dark:border-slate-800 shadow-xs backdrop-blur-sm">
                <tr>
                  <th className="py-3 px-4 bg-slate-50 dark:bg-slate-800">Scheme Name</th>
                  <th className="py-3 px-3 bg-slate-50 dark:bg-slate-800">Government</th>
                  <th className="py-3 px-3 bg-slate-50 dark:bg-slate-800">Category</th>
                  <th className="py-3 px-3 bg-slate-50 dark:bg-slate-800">Workflow State</th>
                  <th className="py-3 px-3 bg-slate-50 dark:bg-slate-800">Version</th>
                  <th className="py-3 px-4 text-right bg-slate-50 dark:bg-slate-800">Workflow Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-500">
                      Loading schemes catalog...
                    </td>
                  </tr>
                ) : schemes.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-500">
                      No schemes found with status '{statusFilter}'.
                    </td>
                  </tr>
                ) : (
                  schemes.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                      <td className="py-3 px-4">
                        <strong className="text-slate-900 dark:text-slate-100 block text-sm">
                          {s.name_en}
                        </strong>
                        <span className="text-[11px] text-slate-500 block truncate max-w-sm">
                          {s.department_en}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          s.government_level === "Central" ? "bg-blue-100 text-blue-800" : "bg-emerald-100 text-emerald-800"
                        }`}>
                          {s.government_level}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-medium">{s.category}</td>
                      <td className="py-3 px-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                          s.status === "published"
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                            : s.status === "under_review"
                            ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                            : s.status === "approved"
                            ? "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300"
                            : "bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200"
                        }`}>
                          {s.status.replace("_", " ")}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono">v{s.version}</td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {s.status === "draft" && (
                            <button
                              onClick={() => transitionState(s.id, "under_review")}
                              className="px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-700 hover:bg-amber-500/20 text-xs font-semibold"
                            >
                              Submit Review
                            </button>
                          )}
                          {s.status === "under_review" && (
                            <button
                              onClick={() => transitionState(s.id, "approved")}
                              className="px-2.5 py-1 rounded-lg bg-purple-500/10 text-purple-700 hover:bg-purple-500/20 text-xs font-semibold"
                            >
                              Approve
                            </button>
                          )}
                          {s.status === "approved" && (
                            <button
                              onClick={() => transitionState(s.id, "published")}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-semibold"
                            >
                              Publish Live
                            </button>
                          )}
                          {s.status === "published" && (
                            <button
                              onClick={() => transitionState(s.id, "archived")}
                              className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-medium"
                            >
                              Archive
                            </button>
                          )}
                          <Link
                            href={`/schemes/${s.id}`}
                            className="p-1 rounded-lg text-slate-400 hover:text-emerald-600"
                            title="Preview Dossier"
                          >
                            <FileText className="w-4 h-4" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Create Scheme Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  Create New Scheme Draft (v1)
                </h3>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="p-1 rounded-lg text-slate-400 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateScheme} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Unique Slug Identifier
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. tn-kuruvai-package-2026"
                      value={form.slug}
                      onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase().replace(/\s+/g, "-") })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Government Level
                    </label>
                    <select
                      value={form.government_level}
                      onChange={(e) => setForm({ ...form, government_level: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    >
                      <option value="State">Government of Tamil Nadu (State)</option>
                      <option value="Central">Government of India (Central)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Scheme Name (English)
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. Kuruvai Cultivation Special Package"
                      value={form.name_en}
                      onChange={(e) => setForm({ ...form, name_en: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Scheme Name (Tamil)
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="எ.கா. குறுவை சாகுபடி சிறப்பு தொகுப்பு திட்டம்"
                      value={form.name_ta}
                      onChange={(e) => setForm({ ...form, name_ta: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Summary (English)
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={form.summary_en}
                    onChange={(e) => setForm({ ...form, summary_en: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Summary (Tamil)
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={form.summary_ta}
                    onChange={(e) => setForm({ ...form, summary_ta: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Official Source Name
                    </label>
                    <input
                      required
                      type="text"
                      value={form.official_source_name}
                      onChange={(e) => setForm({ ...form, official_source_name: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Official Source Circular URL
                    </label>
                    <input
                      required
                      type="url"
                      value={form.official_source_url}
                      onChange={(e) => setForm({ ...form, official_source_url: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-semibold hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                  >
                    {submitting ? "Creating Draft..." : "Save Scheme Draft"}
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
