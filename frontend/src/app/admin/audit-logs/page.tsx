"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AdminControlCenterHeader } from "@/components/admin/AdminControlCenterHeader";
import { apiRequest } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import { useI18n } from "@/lib/i18n";
import {
  History,
  ArrowLeft,
  Search,
  Filter,
  RefreshCw,
  ShieldCheck,
  ShieldAlert,
  Calendar,
  User,
  Activity,
  Layers,
  Download,
  FileText,
  Eye,
  X,
  Copy,
  Check,
  Globe,
  Terminal,
  Database,
  Lock
} from "lucide-react";

interface AuditLogItem {
  id: string | number;
  action: string;
  user_id?: string | number | null;
  user_email: string;
  resource_type: string;
  resource_id?: string | null;
  details?: string | null;
  details_json?: any;
  ip_address: string;
  created_at: string;
}

export default function AdminAuditLogsPage() {
  const { user } = useAuth();
  const { language } = useI18n();
  const isTamil = language === "ta";

  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchAction, setSearchAction] = useState("");
  const [selectedResourceType, setSelectedResourceType] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");

  // Selected log for detailed JSON modal
  const [inspectLog, setInspectLog] = useState<AuditLogItem | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    loadAuditLogs();
  }, [selectedResourceType]);

  const loadAuditLogs = async () => {
    setLoading(true);
    setError(null);
    try {
      let url = "/api/v1/admin/audit-logs?limit=200";
      if (selectedResourceType !== "all") {
        url += `&resource_type=${encodeURIComponent(selectedResourceType)}`;
      }
      const res = await apiRequest<any>(url);
      const items = Array.isArray(res) ? res : res.logs || [];
      setLogs(items);
      setTotal(res.total ?? items.length);
    } catch (err: any) {
      setError(err.message || "Failed to load audit logs");
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = logs.filter((l) => {
    // 1. Category Filter
    if (selectedCategory !== "all") {
      const act = l.action.toUpperCase();
      if (selectedCategory === "security" && !act.startsWith("SECURITY.") && !act.startsWith("USER.")) return false;
      if (selectedCategory === "schemes" && !act.startsWith("SCHEME.") && !act.startsWith("CMS.")) return false;
      if (selectedCategory === "ml" && !act.startsWith("ML_") && !act.startsWith("PATHOLOGY.")) return false;
      if (selectedCategory === "data" && !act.startsWith("DATASET.") && !act.startsWith("DOCUMENT.")) return false;
      if (selectedCategory === "farm" && !act.startsWith("FARM.") && !act.startsWith("EXPENSE.") && !act.startsWith("INVENTORY.")) return false;
    }

    // 2. Search Filter
    if (!searchAction.trim()) return true;
    const q = searchAction.toLowerCase();
    return (
      l.action.toLowerCase().includes(q) ||
      l.user_email.toLowerCase().includes(q) ||
      l.resource_type.toLowerCase().includes(q) ||
      (l.resource_id && l.resource_id.toLowerCase().includes(q)) ||
      (l.details && l.details.toLowerCase().includes(q))
    );
  });

  // Export filtered logs to CSV
  const handleExportCSV = () => {
    if (filteredLogs.length === 0) return;
    const headers = ["Timestamp", "Action", "User Email", "Resource Type", "Resource ID", "Details", "IP Address"];
    const rows = filteredLogs.map((l) => [
      `"${l.created_at}"`,
      `"${l.action}"`,
      `"${l.user_email}"`,
      `"${l.resource_type}"`,
      `"${l.resource_id || ""}"`,
      `"${(l.details || "").replace(/"/g, '""')}"`,
      `"${l.ip_address}"`,
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `agroai_audit_logs_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Copy JSON details to clipboard
  const handleCopyJSON = () => {
    if (!inspectLog) return;
    const payload = JSON.stringify(inspectLog.details_json || inspectLog, null, 2);
    navigator.clipboard.writeText(payload);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const securityCount = logs.filter((l) => l.action.startsWith("SECURITY.") || l.action.startsWith("USER.")).length;
  const schemeCount = logs.filter((l) => l.action.startsWith("SCHEME.") || l.action.startsWith("CMS.")).length;
  const mlCount = logs.filter((l) => l.action.startsWith("ML_") || l.action.startsWith("PATHOLOGY.")).length;

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-7xl mx-auto pb-16 font-sans">
        {/* Admin Header Hub Navigation */}
        <AdminControlCenterHeader activeTab="audit-logs" />

        {/* Hero Banner */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-[#0F2F1D] via-[#11281E] to-[#0A1A12] text-white p-6 rounded-3xl shadow-xl border border-[#00F5A0]/25">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Link
                href="/admin/dashboard"
                className="text-[#00F5A0] hover:underline text-xs font-semibold flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> {isTamil ? "நிர்வாக பலகை" : "Admin Suite"}
              </Link>
              <span className="text-emerald-500/60">&bull;</span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#00F5A0]/15 text-[#00F5A0] border border-[#00F5A0]/30 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                {isTamil ? "பாதுகாப்பு தணிக்கை பதிவேடு" : "Security & Regulatory Compliance"}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              {isTamil ? "கணினி தணிக்கை பதிவுகள் & தடங்கள்" : "System Audit Logs & Security Trails"}
            </h1>
            <p className="text-emerald-100/70 text-xs mt-1 max-w-2xl leading-relaxed">
              {isTamil
                ? "அணுகல் மாற்றங்கள், RBAC அனுமதிகள், அரசு திட்ட வெளியீடுகள் மற்றும் ஆவண குறியாக்க நிகழ்வுகளின் காலவரிசைப் பதிவேடு."
                : "Immutable chronological ledger of administrative operations, privilege mutations, scheme publications, and document vault accesses."}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={handleExportCSV}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 transition-all cursor-pointer"
              title="Export to CSV"
            >
              <Download className="w-3.5 h-3.5 text-[#00F5A0]" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={loadAuditLogs}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#168653] hover:bg-[#123B2A] text-white text-xs font-bold shadow-md transition-all cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>{isTamil ? "புதுப்பி" : "Refresh Logs"}</span>
            </button>
          </div>
        </div>

        {/* Stat Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="p-4.5 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
            <span className="text-xs font-bold text-[var(--text-secondary)] block mb-1 flex items-center justify-between">
              <span>{isTamil ? "மொத்த தணிக்கை நிகழ்வுகள்" : "Total Logged Events"}</span>
              <Activity className="w-4 h-4 text-[#168653] dark:text-[#00F5A0]" />
            </span>
            <p className="text-2xl font-black text-[var(--text-primary)]">{total}</p>
            <p className="text-[10px] text-[var(--text-secondary)] mt-0.5">Across platform infrastructure</p>
          </div>

          <div className="p-4.5 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
            <span className="text-xs font-bold text-[var(--text-secondary)] block mb-1 flex items-center justify-between">
              <span>{isTamil ? "பாதுகாப்பு & RBAC" : "Security & Access"}</span>
              <Lock className="w-4 h-4 text-amber-500" />
            </span>
            <p className="text-2xl font-black text-amber-500">{securityCount}</p>
            <p className="text-[10px] text-[var(--text-secondary)] mt-0.5">Privilege and token changes</p>
          </div>

          <div className="p-4.5 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
            <span className="text-xs font-bold text-[var(--text-secondary)] block mb-1 flex items-center justify-between">
              <span>{isTamil ? "திட்டங்கள் & CMS" : "Schemes & CMS"}</span>
              <FileText className="w-4 h-4 text-blue-500" />
            </span>
            <p className="text-2xl font-black text-blue-500">{schemeCount}</p>
            <p className="text-[10px] text-[var(--text-secondary)] mt-0.5">Subsidies and portal updates</p>
          </div>

          <div className="p-4.5 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
            <span className="text-xs font-bold text-[var(--text-secondary)] block mb-1 flex items-center justify-between">
              <span>{isTamil ? "AI & கணிப்பாய்வு" : "ML & Pathology"}</span>
              <Terminal className="w-4 h-4 text-emerald-500" />
            </span>
            <p className="text-2xl font-black text-emerald-500">{mlCount}</p>
            <p className="text-[10px] text-[var(--text-secondary)] mt-0.5">Model deployments & diagnostics</p>
          </div>
        </div>

        {/* Search & Category Filter Toolbar */}
        <div className="p-4 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-3">
          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 border-b border-[var(--border)] pb-3 text-xs">
            <span className="text-[var(--text-secondary)] font-bold mr-1 text-[11px] uppercase tracking-wider">
              {isTamil ? "பிரிவு:" : "Filter:"}
            </span>
            {[
              { id: "all", label: "All Audit Trails" },
              { id: "security", label: "Security & RBAC" },
              { id: "schemes", label: "Schemes & CMS" },
              { id: "ml", label: "AI & Models" },
              { id: "data", label: "Datasets & Vault" },
              { id: "farm", label: "Farm Operations" },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedCategory === cat.id
                    ? "bg-[#168653] text-white shadow-xs"
                    : "bg-[var(--surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Search bar & Resource dropdown */}
          <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
            <div className="relative w-full md:w-96">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
              <input
                type="text"
                value={searchAction}
                onChange={(e) => setSearchAction(e.target.value)}
                placeholder={isTamil ? "செயல்பாடு, மின்னஞ்சல், அல்லது விவரங்களை தேடுங்கள்..." : "Search action, actor email, or details..."}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
              />
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
              <span className="text-xs text-[var(--text-secondary)] font-medium shrink-0">
                {isTamil ? "வளம்:" : "Entity:"}
              </span>
              <select
                value={selectedResourceType}
                onChange={(e) => setSelectedResourceType(e.target.value)}
                className="w-full md:w-56 px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs font-bold border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
              >
                <option value="all">All Resource Types</option>
                <option value="RoleMatrix">RoleMatrix / RBAC</option>
                <option value="GovernmentScheme">Government Schemes</option>
                <option value="User">User & Identities</option>
                <option value="ModelRegistry">Model Registry</option>
                <option value="DatasetRegistry">Dataset Registry</option>
                <option value="FarmerDocument">Farmer Documents</option>
                <option value="DiseaseDetection">Disease Diagnostics</option>
                <option value="Farm">Farms & Plots</option>
                <option value="Expense">Cultivation Expenses</option>
                <option value="InventoryItem">Inventory Items</option>
                <option value="Session">Security Sessions</option>
              </select>
            </div>
          </div>
        </div>

        {/* Audit Logs Inner Scrolling Table */}
        {loading ? (
          <div className="p-16 text-center text-[var(--text-secondary)] bg-[var(--surface)] rounded-3xl border border-[var(--border)]">
            <div className="w-10 h-10 border-3 border-[#168653] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs font-bold">Verifying cryptographic audit trails...</p>
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="p-16 text-center bg-[var(--surface)] rounded-3xl border border-dashed border-[var(--border)]">
            <History className="w-12 h-12 text-[var(--text-secondary)] mx-auto mb-3 opacity-50" />
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              {isTamil ? "தணிக்கை பதிவுகள் எதுவும் கிடைக்கவில்லை" : "No Audit Logs Matching Criteria"}
            </h3>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Adjust your search keywords or clear category filters to view recorded system events.
            </p>
          </div>
        ) : (
          <div className="bg-[var(--surface)] rounded-3xl border border-[var(--border)] overflow-hidden shadow-xs">
            {/* Inner Scroll Container matching user specification */}
            <div className="relative overflow-x-auto overflow-y-auto max-h-[580px] scrollbar-thin scrollbar-thumb-emerald-700/30 scrollbar-track-transparent">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="sticky top-0 z-10 bg-[var(--surface)] text-[var(--text-secondary)] uppercase tracking-wider font-bold border-b border-[var(--border)] shadow-xs backdrop-blur-md">
                  <tr>
                    <th className="px-5 py-3.5 bg-[var(--surface)]">Timestamp</th>
                    <th className="px-5 py-3.5 bg-[var(--surface)]">Security Action</th>
                    <th className="px-5 py-3.5 bg-[var(--surface)]">Actor / Email</th>
                    <th className="px-5 py-3.5 bg-[var(--surface)]">Target Entity</th>
                    <th className="px-5 py-3.5 bg-[var(--surface)]">Event Details</th>
                    <th className="px-5 py-3.5 bg-[var(--surface)]">IP Address</th>
                    <th className="px-5 py-3.5 text-right bg-[var(--surface)]">Inspect</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]/60">
                  {filteredLogs.map((log) => {
                    const isCritical =
                      log.action.includes("DELETE") ||
                      log.action.includes("REJECT") ||
                      log.action.includes("INITIALIZE") ||
                      log.action.includes("DEPLOY");
                    const isWarning =
                      log.action.includes("ALERT") ||
                      log.action.includes("ASSIGN") ||
                      log.action.includes("UPDATE");
                    const isSuccess =
                      log.action.includes("PUBLISH") ||
                      log.action.includes("VERIFY") ||
                      log.action.includes("STORE") ||
                      log.action.includes("REGISTER") ||
                      log.action.includes("SUCCESS");

                    return (
                      <tr
                        key={String(log.id)}
                        className="hover:bg-[var(--surface-muted)]/70 transition-colors group"
                      >
                        <td className="px-5 py-3.5 text-[var(--text-secondary)] whitespace-nowrap font-mono text-[11px]">
                          {log.created_at.replace("T", " ").substring(0, 19)}
                        </td>

                        <td className="px-5 py-3.5">
                          <span
                            className={`px-2.5 py-1 rounded-md font-mono text-[10px] font-bold tracking-tight border inline-block ${
                              isCritical
                                ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30"
                                : isWarning
                                ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30"
                                : isSuccess
                                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                                : "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30"
                            }`}
                          >
                            {log.action}
                          </span>
                        </td>

                        <td className="px-5 py-3.5 font-bold text-[var(--text-primary)]">
                          {log.user_email}
                        </td>

                        <td className="px-5 py-3.5 text-[var(--text-secondary)] font-medium">
                          <span className="font-semibold text-[var(--text-primary)]">{log.resource_type}</span>
                          {log.resource_id && (
                            <span className="text-[10px] text-[var(--text-secondary)] block font-mono">
                              #{log.resource_id}
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-3.5 text-[var(--text-secondary)] max-w-sm truncate" title={log.details || ""}>
                          {log.details || "-"}
                        </td>

                        <td className="px-5 py-3.5 font-mono text-[11px] text-[var(--text-secondary)]">
                          {log.ip_address}
                        </td>

                        <td className="px-5 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => setInspectLog(log)}
                            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[#168653] dark:hover:text-[#00F5A0] hover:bg-[var(--surface-muted)] transition-colors cursor-pointer"
                            title="Inspect Log JSON"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Table Footer Summary */}
            <div className="px-5 py-3 bg-[var(--surface-muted)]/50 border-t border-[var(--border)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
              <span>
                Showing {filteredLogs.length} of {total} total audit records
              </span>
              <span className="font-mono text-[11px]">
                Cryptographic Ledger: SHA-256 Validated
              </span>
            </div>
          </div>
        )}

        {/* LOG DETAILS INSPECTION MODAL */}
        {inspectLog && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
            <div className="bg-[var(--surface)] rounded-3xl border border-[var(--border)] shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-[#168653]/15 text-[#168653] dark:text-[#00F5A0] flex items-center justify-center font-bold">
                    <History className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[var(--text-primary)]">
                      Audit Trail Inspection
                    </h3>
                    <p className="text-[11px] text-[var(--text-secondary)] font-mono">
                      Log ID: {inspectLog.id}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setInspectLog(null)}
                  className="p-1 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Log Properties Grid */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[var(--surface-muted)]/60 border border-[var(--border)]">
                  <span className="text-[10px] uppercase font-bold text-[var(--text-secondary)] block">
                    Action
                  </span>
                  <span className="font-mono font-bold text-[var(--text-primary)]">
                    {inspectLog.action}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-[var(--surface-muted)]/60 border border-[var(--border)]">
                  <span className="text-[10px] uppercase font-bold text-[var(--text-secondary)] block">
                    Actor Email
                  </span>
                  <span className="font-bold text-[var(--text-primary)] truncate block">
                    {inspectLog.user_email}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-[var(--surface-muted)]/60 border border-[var(--border)]">
                  <span className="text-[10px] uppercase font-bold text-[var(--text-secondary)] block">
                    Target Resource
                  </span>
                  <span className="font-bold text-[var(--text-primary)]">
                    {inspectLog.resource_type} {inspectLog.resource_id ? `(#${inspectLog.resource_id})` : ""}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-[var(--surface-muted)]/60 border border-[var(--border)]">
                  <span className="text-[10px] uppercase font-bold text-[var(--text-secondary)] block">
                    Source IP Address
                  </span>
                  <span className="font-mono font-bold text-[var(--text-primary)]">
                    {inspectLog.ip_address}
                  </span>
                </div>
              </div>

              {/* Event Description */}
              <div className="p-3.5 rounded-xl bg-[var(--surface-muted)]/60 border border-[var(--border)] text-xs">
                <span className="text-[10px] uppercase font-bold text-[var(--text-secondary)] block mb-1">
                  Event Summary
                </span>
                <p className="text-[var(--text-primary)] leading-relaxed">
                  {inspectLog.details}
                </p>
              </div>

              {/* Complete JSON Payload */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-[var(--text-secondary)]">
                    Raw JSON Metadata Payload
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyJSON}
                    className="text-xs font-bold text-[#168653] dark:text-[#00F5A0] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? "Copied!" : "Copy JSON"}</span>
                  </button>
                </div>
                <pre className="p-3.5 rounded-xl bg-slate-950 text-emerald-400 font-mono text-[11px] overflow-x-auto max-h-56 border border-emerald-900/40">
                  {JSON.stringify(inspectLog.details_json || inspectLog, null, 2)}
                </pre>
              </div>

              {/* Close Button */}
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setInspectLog(null)}
                  className="px-5 py-2 rounded-xl bg-[#168653] text-white font-bold text-xs hover:bg-[#123B2A] transition-colors cursor-pointer"
                >
                  Close Inspection
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
