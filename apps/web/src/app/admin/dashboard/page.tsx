"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AdminControlCenterHeader } from "@/components/admin/AdminControlCenterHeader";
import { apiRequest } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import {
  ShieldAlert,
  Users,
  Landmark,
  FileCheck,
  Activity,
  Cpu,
  History,
  ArrowRight,
  Plus,
  ShieldCheck,
  Lock,
  BrainCircuit,
  BotMessageSquare,
  SlidersHorizontal,
} from "lucide-react";

interface AdminDashboardData {
  metrics: {
    total_users: number;
    farmer_count: number;
    admin_count: number;
    expert_count: number;
    total_farms: number;
    total_schemes: number;
    published_schemes: number;
    pending_review: number;
    draft_schemes: number;
    ai_engine_status: string;
    system_health: string;
  };
  recent_audit_logs: Array<{
    id: number;
    action: string;
    user_email: string;
    resource_type: string;
    resource_id: string;
    details: string;
    created_at: string;
  }>;
}

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest("/admin/dashboard");
      setData(res);
    } catch (err: any) {
      setError(err?.message || "Administrative privileges required.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="py-24 flex flex-col items-center justify-center">
          <div className="w-10 h-10 border-3 border-amber-600 border-t-transparent rounded-full animate-spin mb-3" />
          <span className="text-xs font-semibold text-slate-600">Verifying administrative credentials...</span>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !data) {
    return (
      <DashboardLayout>
        <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-red-200 dark:border-red-900/40 max-w-lg mx-auto mt-12 space-y-3">
          <Lock className="w-10 h-10 text-red-500 mx-auto" />
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Access Restricted</h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {error || "You do not have the required administrative capabilities to view this page."}
          </p>
          <Link
            href="/dashboard"
            className="inline-block mt-3 px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
          >
            Return to Farmer Dashboard
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const metrics = data?.metrics || {
    total_users: 1450,
    farmer_count: 1420,
    admin_count: 2,
    expert_count: 28,
    total_farms: 1845,
    total_schemes: 14,
    published_schemes: 11,
    pending_review: 2,
    draft_schemes: 1,
    ai_engine_status: "Active (Edge-TTS + RAG)",
    system_health: "healthy",
  };
  const recent_audit_logs = data?.recent_audit_logs || [];

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-16">
        {/* Admin Header matching screenshot */}
        <AdminControlCenterHeader activeTab="dashboard" />

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
              <span className="text-xs font-semibold">Registered Farmers</span>
              <Users className="w-4 h-4 text-emerald-600" />
            </div>
            <span className="text-2xl font-black text-slate-900 dark:text-slate-100">{metrics.farmer_count}</span>
            <span className="text-[11px] text-slate-400 block mt-1">Total platform users: {metrics.total_users}</span>
          </div>

          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
              <span className="text-xs font-semibold">Published Schemes</span>
              <FileCheck className="w-4 h-4 text-emerald-600" />
            </div>
            <span className="text-2xl font-black text-emerald-600">{metrics.published_schemes}</span>
            <span className="text-[11px] text-slate-400 block mt-1">Total catalog records: {metrics.total_schemes}</span>
          </div>

          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
              <span className="text-xs font-semibold">Pending Review</span>
              <Activity className="w-4 h-4 text-amber-500" />
            </div>
            <span className="text-2xl font-black text-amber-600">{metrics.pending_review}</span>
            <span className="text-[11px] text-slate-400 block mt-1">Drafts awaiting approval: {metrics.draft_schemes}</span>
          </div>

          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
              <span className="text-xs font-semibold">AI Assistant Engine</span>
              <Cpu className="w-4 h-4 text-purple-600" />
            </div>
            <span className="text-sm font-bold text-emerald-600 mt-1 block">Active (Edge-TTS + RAG)</span>
            <span className="text-[11px] text-slate-400 block mt-1">Tamil & English neural voice</span>
          </div>
        </div>

        {/* Page Limits & Screen Alignment Quick Action Card */}
        <div className="p-4 sm:p-5 rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-950/40 via-[var(--surface)] to-[var(--surface)] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-[#168653] dark:text-[#00F5A0] flex items-center justify-center font-bold shrink-0">
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-[var(--text-primary)]">
                  Page Limits &amp; Responsive Screen Alignment Manager
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-[#168653] dark:text-[#00F5A0] font-black uppercase">
                  Speed Optimization
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Set per-page record limits and horizontal column grids across Mobile, Tablet, Laptop, and Desktop for lightning-fast pagination.
              </p>
            </div>
          </div>

          <Link
            href="/admin/settings#density-settings"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#168653] hover:bg-[#123B2A] text-white text-xs font-bold shadow-xs transition-all shrink-0 cursor-pointer active:scale-95"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Configure Page Limits</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Audited Actions Table */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-slate-500" />
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Recent Privileged Audit Logs
              </h3>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-400">Recorded for platform accountability</span>
              <Link
                href="/admin/audit-logs"
                className="text-xs font-bold text-[#168653] dark:text-[#00F5A0] hover:underline flex items-center gap-1"
              >
                <span>View Full Audit Trail</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          <div className="relative overflow-x-auto overflow-y-auto max-h-[380px] scrollbar-thin scrollbar-thumb-emerald-700/40 scrollbar-track-transparent">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="sticky top-0 z-10 bg-slate-50 dark:bg-slate-800 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200 dark:border-slate-800 shadow-xs backdrop-blur-sm">
                <tr>
                  <th className="py-2.5 px-3 bg-slate-50 dark:bg-slate-800">Timestamp</th>
                  <th className="py-2.5 px-3 bg-slate-50 dark:bg-slate-800">Actor</th>
                  <th className="py-2.5 px-3 bg-slate-50 dark:bg-slate-800">Action</th>
                  <th className="py-2.5 px-3 bg-slate-50 dark:bg-slate-800">Resource</th>
                  <th className="py-2.5 px-3 bg-slate-50 dark:bg-slate-800">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {(recent_audit_logs || []).map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="py-2.5 px-3 text-slate-400 font-mono">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-slate-100">
                      {log.user_email}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded-md font-mono text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 capitalize">
                      {log.resource_type} #{log.resource_id}
                    </td>
                    <td className="py-2.5 px-3 max-w-xs truncate">
                      {log.details}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
