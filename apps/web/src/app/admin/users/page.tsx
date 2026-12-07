"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AdminControlCenterHeader } from "@/components/admin/AdminControlCenterHeader";
import { apiRequest } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import {
  Users,
  ShieldCheck,
  ShieldAlert,
  ArrowLeft,
  Search,
  CheckCircle2,
  Lock,
  UserX,
  UserCheck,
  KeyRound,
  Filter,
  RefreshCw,
  Mail,
  Phone,
  MapPin,
  Calendar,
  X,
  FileCheck2
} from "lucide-react";

interface UserRecord {
  id: string;
  email: string;
  fullName: string;
  phoneNumber?: string;
  role: string;
  isActive: boolean;
  isSuspended: boolean;
  suspensionReason?: string;
  district: string;
  registeredAt: string;
  lastLoginAt: string;
}

const ROLES = [
  { value: "all", label: "All Roles" },
  { value: "farmer", label: "Farmer (Primary Cultivator)" },
  { value: "expert", label: "Agricultural Officer / Expert" },
  { value: "content_manager", label: "Content Manager" },
  { value: "support_staff", label: "Support Staff" },
  { value: "admin", label: "Platform Administrator" },
  { value: "super_admin", label: "Super Administrator" }
];

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [notification, setNotification] = useState<string | null>(null);

  // Suspension Modal
  const [selectedUserForSuspend, setSelectedUserForSuspend] = useState<UserRecord | null>(null);
  const [suspendReason, setSuspendReason] = useState("");

  useEffect(() => {
    loadUsers();
  }, [roleFilter, statusFilter]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      let url = "/admin/users?";
      if (roleFilter !== "all") url += `role=${roleFilter}&`;
      if (statusFilter !== "all") url += `status=${statusFilter}&`;
      const data = await apiRequest(url);
      setUsers(data || []);
    } catch (err) {
      console.error("Failed to load users", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    if (!confirm(`Are you sure you want to change this user's role to '${newRole}'?`)) return;
    try {
      await apiRequest(`/admin/users/${userId}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role: newRole }),
      });
      setNotification(`User role updated to ${newRole}`);
      await loadUsers();
      setTimeout(() => setNotification(null), 3000);
    } catch (err: any) {
      alert(err.message || "Failed to update role");
    }
  };

  const handleToggleSuspension = async () => {
    if (!selectedUserForSuspend) return;
    const willSuspend = !selectedUserForSuspend.isSuspended;
    try {
      await apiRequest(`/admin/users/${selectedUserForSuspend.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          isSuspended: willSuspend,
          suspensionReason: willSuspend ? suspendReason || "Violation of community standards" : "",
        }),
      });
      setNotification(`User account ${willSuspend ? "suspended" : "restored"}.`);
      setSelectedUserForSuspend(null);
      setSuspendReason("");
      await loadUsers();
      setTimeout(() => setNotification(null), 3000);
    } catch (err: any) {
      alert(err.message || "Failed to change status");
    }
  };

  const filteredUsers = users.filter((u) => {
    const q = search.toLowerCase();
    return (
      u.fullName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.district?.toLowerCase().includes(q)
    );
  });

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-20">
        {/* Admin Navigation Hub */}
        <AdminControlCenterHeader activeTab="users" />

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#168653]/15 text-[#00F5A0] dark:text-[#86B94A] text-xs font-bold mb-1.5">
              <Users className="w-3.5 h-3.5" />
              Role-Based Access Control • Identity Administration
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] tracking-tight">
              User Directory & Account Governance
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1 max-w-3xl">
              Inspect user verification status, manage granular role assignments, and enforce account suspension policies.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/admin/roles"
              className="px-4 py-2 text-xs font-bold rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text-primary)] hover:border-[#168653] flex items-center gap-2 transition-colors"
            >
              <KeyRound className="w-4 h-4 text-[#168653]" />
              Manage RBAC Matrix
            </Link>
          </div>
        </div>

        {notification && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-[#00F5A0] text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#00F5A0]" />
            {notification}
          </div>
        )}

        {/* Filters Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-[var(--text-secondary)]" />
            <input
              type="text"
              placeholder="Search user name, email, or district..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs text-[var(--text-primary)]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs text-[var(--text-primary)]"
            >
              {ROLES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs text-[var(--text-primary)]"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active Only</option>
              <option value="suspended">Suspended Only</option>
            </select>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl shadow-xs overflow-hidden">
          <div className="relative overflow-x-auto overflow-y-auto max-h-[540px] scrollbar-thin scrollbar-thumb-emerald-700/40 scrollbar-track-transparent">
            <table className="w-full text-xs border-collapse">
              <thead className="sticky top-0 z-10 bg-[var(--surface-muted)] shadow-xs backdrop-blur-sm">
                <tr className="border-b border-[var(--border)] text-[var(--text-secondary)] text-[11px] bg-[var(--surface-muted)]">
                  <th className="text-left py-3 px-4 font-semibold bg-[var(--surface-muted)]">User Identity</th>
                  <th className="text-left py-3 px-4 font-semibold bg-[var(--surface-muted)]">District</th>
                  <th className="text-left py-3 px-4 font-semibold bg-[var(--surface-muted)]">Assigned Role</th>
                  <th className="text-center py-3 px-4 font-semibold bg-[var(--surface-muted)]">Account Status</th>
                  <th className="text-left py-3 px-4 font-semibold bg-[var(--surface-muted)]">Last Active</th>
                  <th className="text-right py-3 px-4 font-semibold bg-[var(--surface-muted)]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]/60">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-[var(--surface-muted)] transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-[var(--text-primary)]">{u.fullName}</div>
                      <div className="text-[10px] text-[var(--text-secondary)] flex items-center gap-2 mt-0.5">
                        <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{u.email}</span>
                        {u.phoneNumber && <span>• {u.phoneNumber}</span>}
                      </div>
                    </td>

                    <td className="py-3 px-4 text-[var(--text-secondary)]">
                      {u.district || "Tamil Nadu"}
                    </td>

                    <td className="py-3 px-4">
                      <select
                        value={u.role.toLowerCase()}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                        className="px-2.5 py-1 rounded-lg border border-[var(--border)] bg-white dark:bg-[#101A15] text-[11px] font-bold text-[var(--text-primary)]"
                      >
                        <option value="farmer">Farmer</option>
                        <option value="expert">Expert</option>
                        <option value="content_manager">Content Manager</option>
                        <option value="support_staff">Support Staff</option>
                        <option value="admin">Administrator</option>
                        <option value="super_admin">Super Administrator</option>
                      </select>
                    </td>

                    <td className="py-3 px-4 text-center">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        u.isSuspended
                          ? "bg-red-500/15 text-red-500 border border-red-500/30"
                          : "bg-emerald-500/15 text-emerald-600 dark:text-[#00F5A0] border border-emerald-500/30"
                      }`}>
                        {u.isSuspended ? "SUSPENDED" : "ACTIVE"}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-[10px] text-[var(--text-secondary)]">
                      {new Date(u.lastLoginAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setSelectedUserForSuspend(u)}
                        className={`px-3 py-1 rounded-lg text-[10px] font-bold border transition-colors cursor-pointer ${
                          u.isSuspended
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-[#00F5A0] border-emerald-500/30 hover:bg-emerald-500/20"
                            : "bg-red-500/10 text-red-500 border-red-500/30 hover:bg-red-500/20"
                        }`}
                      >
                        {u.isSuspended ? "Restore User" : "Suspend Access"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Suspend / Restore Confirmation Modal */}
        {selectedUserForSuspend && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 shadow-2xl max-w-md w-full space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  {selectedUserForSuspend.isSuspended ? "Restore Account Access" : "Suspend User Account"}
                </h3>
                <button
                  onClick={() => setSelectedUserForSuspend(null)}
                  className="p-1 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-muted)]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-[var(--text-secondary)]">
                {selectedUserForSuspend.isSuspended
                  ? `Are you sure you want to restore full login and API privileges for ${selectedUserForSuspend.fullName}?`
                  : `Suspending ${selectedUserForSuspend.fullName} will immediately revoke their active sessions and block API tokens.`}
              </p>

              {!selectedUserForSuspend.isSuspended && (
                <div>
                  <label className="block text-xs font-semibold mb-1 text-[var(--text-primary)]">
                    Reason for Suspension (Audit Log)
                  </label>
                  <textarea
                    rows={3}
                    placeholder="e.g. Unverified agricultural advisory broadcast or fraudulent documents."
                    value={suspendReason}
                    onChange={(e) => setSuspendReason(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs text-[var(--text-primary)]"
                  />
                </div>
              )}

              <div className="pt-2 flex justify-end gap-2">
                <button
                  onClick={() => setSelectedUserForSuspend(null)}
                  className="px-4 py-2 rounded-xl border border-[var(--border)] text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleToggleSuspension}
                  className={`px-4 py-2 rounded-xl text-xs font-bold text-white ${
                    selectedUserForSuspend.isSuspended ? "bg-[#168653]" : "bg-red-600 hover:bg-red-700"
                  }`}
                >
                  {selectedUserForSuspend.isSuspended ? "Confirm Restoration" : "Confirm Suspension"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
