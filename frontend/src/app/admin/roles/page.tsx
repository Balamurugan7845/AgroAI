"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AdminControlCenterHeader } from "@/components/admin/AdminControlCenterHeader";
import { apiRequest } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import {
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Lock,
  ArrowLeft,
  Users,
  Search,
  KeyRound,
  FileCheck2,
  Save,
  Plus,
  Trash2,
  RotateCcw,
  Sparkles,
  X,
  Layers,
  AlertCircle
} from "lucide-react";

interface RoleData {
  role: string;
  description: string;
  permission_count: number;
  permissions: string[];
}

interface RolesResponse {
  roles: RoleData[];
  available_permissions: string[];
}

const PROTECTED_CORE_ROLES = ["super_admin", "admin", "farmer", "expert", "content_manager", "support_staff"];

export default function AdminRolesPage() {
  const { user } = useAuth();
  const [data, setData] = useState<RolesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] = useState<string>("super_admin");
  const [searchQuery, setSearchQuery] = useState("");
  const [rolePermissions, setRolePermissions] = useState<Record<string, string[]>>({});
  const [roleDescriptions, setRoleDescriptions] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  // New Role Modal
  const [showNewRoleModal, setShowNewRoleModal] = useState(false);
  const [newRoleName, setNewRoleName] = useState("");
  const [newRoleDesc, setNewRoleDesc] = useState("");
  const [isCreatingRole, setIsCreatingRole] = useState(false);

  useEffect(() => {
    loadRoles();
  }, []);

  const loadRoles = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<RolesResponse>("/admin/roles");
      const availablePerms = res?.available_permissions || (res as any)?.all_permissions || [];
      const rolesList = res?.roles || [];
      setData({
        roles: rolesList,
        available_permissions: availablePerms,
      });

      const permMap: Record<string, string[]> = {};
      const descMap: Record<string, string> = {};
      rolesList.forEach((r) => {
        permMap[r.role] = Array.isArray(r.permissions) ? [...r.permissions] : [];
        descMap[r.role] = r.description || "";
      });
      setRolePermissions(permMap);
      setRoleDescriptions(descMap);

      if (rolesList.length > 0) {
        // If current selectedRole doesn't exist in rolesList, set to first one
        if (!rolesList.some((r) => r.role === selectedRole)) {
          setSelectedRole(rolesList[0].role);
        }
      }
    } catch (err: any) {
      setError(err.message || "Failed to load roles and permissions matrix.");
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePermission = (perm: string) => {
    const current = rolePermissions[selectedRole] || [];
    const exists = current.includes(perm);
    const updated = exists ? current.filter((p) => p !== perm) : [...current, perm];

    setRolePermissions({
      ...rolePermissions,
      [selectedRole]: updated,
    });
  };

  const handleGrantAll = () => {
    if (!data) return;
    const allPerms = data.available_permissions || (data as any)?.all_permissions || [];
    setRolePermissions({
      ...rolePermissions,
      [selectedRole]: [...allPerms],
    });
  };

  const handleRevokeAll = () => {
    setRolePermissions({
      ...rolePermissions,
      [selectedRole]: [],
    });
  };

  const handleResetDefaults = async () => {
    if (!confirm("Are you sure you want to reset all role permissions to recommended platform defaults?")) return;
    setSaving(true);
    setNotification(null);
    try {
      const res = await apiRequest<RolesResponse>("/admin/roles/reset-defaults", {
        method: "POST",
      });
      const availablePerms = res?.available_permissions || (res as any)?.all_permissions || [];
      const rolesList = res?.roles || [];
      setData({
        roles: rolesList,
        available_permissions: availablePerms,
      });

      const permMap: Record<string, string[]> = {};
      const descMap: Record<string, string> = {};
      rolesList.forEach((r) => {
        permMap[r.role] = Array.isArray(r.permissions) ? [...r.permissions] : [];
        descMap[r.role] = r.description || "";
      });
      setRolePermissions(permMap);
      setRoleDescriptions(descMap);

      setNotification("All RBAC roles have been reset to verified platform defaults.");
      setTimeout(() => setNotification(null), 4000);
    } catch (err: any) {
      alert(err.message || "Failed to reset role defaults");
    } finally {
      setSaving(false);
    }
  };

  const handleSavePermissions = async () => {
    setSaving(true);
    setNotification(null);
    try {
      const perms = rolePermissions[selectedRole] || [];
      await apiRequest<any>(`/admin/roles/${selectedRole}/permissions`, {
        method: "PUT",
        body: JSON.stringify({
          permissions: perms,
          description: roleDescriptions[selectedRole],
        }),
      });

      setNotification(`Permissions for ${selectedRole.replace("_", " ")} saved successfully (${perms.length} active).`);
      setTimeout(() => setNotification(null), 4000);
      await loadRoles();
    } catch (err: any) {
      alert(err.message || "Failed to save permissions");
    } finally {
      setSaving(false);
    }
  };

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleName.trim()) return;

    setIsCreatingRole(true);
    try {
      const res = await apiRequest<any>("/admin/roles", {
        method: "POST",
        body: JSON.stringify({
          role: newRoleName,
          description: newRoleDesc || "Custom system role",
          permissions: ["predictions.view", "farms.read", "schemes.view", "crops.view"],
        }),
      });

      setShowNewRoleModal(false);
      setNewRoleName("");
      setNewRoleDesc("");
      setNotification(`New role "${res.role}" created successfully.`);
      setTimeout(() => setNotification(null), 4000);
      await loadRoles();
      setSelectedRole(res.role);
    } catch (err: any) {
      alert(err.message || "Failed to create role");
    } finally {
      setIsCreatingRole(false);
    }
  };

  const handleDeleteRole = async (roleToDelete: string) => {
    if (!confirm(`Are you sure you want to delete the role "${roleToDelete}"?`)) return;

    try {
      await apiRequest(`/admin/roles/${roleToDelete}`, { method: "DELETE" });
      setNotification(`Role "${roleToDelete}" has been deleted.`);
      setTimeout(() => setNotification(null), 4000);
      await loadRoles();
      setSelectedRole("super_admin");
    } catch (err: any) {
      alert(err.message || "Failed to delete role");
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="py-24 text-center">
          <div className="w-10 h-10 border-3 border-[#168653] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs font-semibold text-slate-500 dark:text-emerald-200/70">Loading RBAC permissions matrix...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !data) {
    return (
      <DashboardLayout>
        <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-rose-200 dark:border-rose-900/40 max-w-lg mx-auto mt-12 space-y-3">
          <Lock className="w-10 h-10 text-rose-500 mx-auto" />
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">Access Restricted</h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">{error}</p>
          <Link
            href="/admin/dashboard"
            className="inline-block mt-3 px-4 py-2 rounded-xl bg-[#168653] hover:bg-[#126b42] text-white text-xs font-semibold transition-colors"
          >
            Return to Admin Dashboard
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const activePermissions = rolePermissions[selectedRole] || [];
  const activeDesc = roleDescriptions[selectedRole] || "";
  const isProtectedRole = PROTECTED_CORE_ROLES.includes(selectedRole);

  const availablePermsList = data.available_permissions || (data as any)?.all_permissions || [];
  const filteredPermissions = availablePermsList.filter((p: string) =>
    (p || "").toLowerCase().includes((searchQuery || "").toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-7xl mx-auto pb-16">
        {/* Admin Navigation Hub */}
        <AdminControlCenterHeader activeTab="roles" />

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-[#0F2F1D] via-[#133E26] to-[#0A1F13] text-white p-6 rounded-2xl shadow-xl border border-[#168653]/30">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Link
                href="/admin/dashboard"
                className="text-[#00F5A0] hover:text-[#00F5A0]/80 text-xs font-semibold flex items-center gap-1 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Admin
              </Link>
              <span className="text-emerald-700">&bull;</span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#00F5A0]/15 text-[#00F5A0] border border-[#00F5A0]/30">
                RBAC Security Registry
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Role-Based Access Control (RBAC)</h1>
            <p className="text-emerald-100/80 text-xs mt-1 max-w-2xl leading-relaxed">
              Configure systemic capabilities, authorize route privileges, and control role-based operational permissions across all AgroAI modules.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setShowNewRoleModal(true)}
              className="px-3.5 py-2 rounded-xl bg-[#00F5A0] hover:bg-[#00d68b] text-[#0F2F1D] text-xs font-bold transition-all flex items-center gap-1.5 shadow-md shadow-[#00F5A0]/20 cursor-pointer active:scale-95"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Add Custom Role</span>
            </button>
            <Link
              href="/admin/users"
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/20 transition-all flex items-center gap-1.5"
            >
              <Users className="w-3.5 h-3.5" />
              <span>User Directory</span>
            </Link>
          </div>
        </div>

        {/* Success Alert Notification */}
        {notification && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-[#00F5A0] text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#00F5A0] shrink-0" />
            <span>{notification}</span>
          </div>
        )}

        {/* Roles Selector Cards */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-emerald-200/60 uppercase tracking-wider px-1">
            <span>System Roles Directory</span>
            <span className="text-[11px] font-semibold text-slate-400 dark:text-emerald-200/40">{data.roles.length} Roles Active</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {data.roles.map((r) => {
              const isSelected = selectedRole === r.role;
              const count = (rolePermissions[r.role] || []).length;
              return (
                <button
                  key={r.role}
                  onClick={() => setSelectedRole(r.role)}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer relative overflow-hidden ${
                    isSelected
                      ? "bg-[#168653] text-white border-[#00F5A0] shadow-lg ring-2 ring-[#00F5A0]/30"
                      : "bg-white dark:bg-[var(--surface)] border-slate-200 dark:border-[var(--border)] hover:border-[#168653]/60 text-slate-700 dark:text-slate-200"
                  }`}
                >
                  <div className="font-bold text-xs capitalize truncate">
                    {r.role.replace("_", " ")}
                  </div>
                  <div
                    className={`text-[11px] mt-1 font-semibold ${
                      isSelected ? "text-emerald-100" : "text-slate-400 dark:text-emerald-200/60"
                    }`}
                  >
                    {count} permissions
                  </div>
                  {isSelected && (
                    <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#00F5A0] animate-pulse" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Role Control & Permissions Matrix */}
        <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[var(--surface)] border border-slate-200 dark:border-[var(--border)] shadow-xs space-y-5">
          {/* Action Ribbon */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-[var(--border)]">
            <div>
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#00F5A0]" />
                <h2 className="text-lg font-black text-slate-900 dark:text-white capitalize flex items-center gap-2">
                  <span>{selectedRole.replace("_", " ")}</span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#168653]/20 text-[#00F5A0] border border-[#168653]/40 font-mono">
                    {activePermissions.length} / {availablePermsList.length} Granted
                  </span>
                </h2>
              </div>
              <p className="text-xs text-slate-500 dark:text-emerald-200/70 mt-1 max-w-xl">
                {activeDesc}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleGrantAll}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[var(--border)] text-xs font-semibold text-slate-700 dark:text-emerald-100 hover:bg-slate-50 dark:hover:bg-[var(--surface-muted)] cursor-pointer transition-colors"
              >
                Grant All
              </button>
              <button
                type="button"
                onClick={handleRevokeAll}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[var(--border)] text-xs font-semibold text-slate-700 dark:text-emerald-100 hover:bg-slate-50 dark:hover:bg-[var(--surface-muted)] cursor-pointer transition-colors"
              >
                Revoke All
              </button>
              <button
                type="button"
                onClick={handleResetDefaults}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[var(--border)] text-xs font-semibold text-slate-700 dark:text-emerald-100 hover:bg-slate-50 dark:hover:bg-[var(--surface-muted)] cursor-pointer transition-colors flex items-center gap-1"
                title="Reset all roles to recommended system defaults"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#00F5A0]" />
                <span>Reset Defaults</span>
              </button>
              {!isProtectedRole && (
                <button
                  type="button"
                  onClick={() => handleDeleteRole(selectedRole)}
                  className="px-3 py-1.5 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30 text-xs font-bold hover:bg-rose-500/25 cursor-pointer flex items-center gap-1 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Role</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleSavePermissions}
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#168653] to-[#1aa164] hover:from-[#1aa164] hover:to-[#00F5A0] hover:text-[#0F2F1D] text-white text-xs font-bold shadow-md shadow-[#168653]/30 transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? "Saving..." : "Save Role Matrix"}</span>
              </button>
            </div>
          </div>

          {/* Search bar */}
          <div className="flex items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search capability or resource prefix (e.g. farms, market, schemes, ai)..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white text-xs border border-slate-200 dark:border-[var(--border)] font-medium focus:outline-hidden focus:border-[#00F5A0]"
              />
            </div>
            <span className="text-[11px] text-slate-400 font-semibold hidden sm:inline">
              Click any tile to toggle permission
            </span>
          </div>

          {/* Interactive Permission Tiles Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {filteredPermissions.map((perm) => {
              const isGranted = activePermissions.includes(perm);

              return (
                <div
                  key={perm}
                  onClick={() => handleTogglePermission(perm)}
                  className={`p-3.5 rounded-xl border text-xs cursor-pointer transition-all flex items-center justify-between gap-2 select-none ${
                    isGranted
                      ? "bg-emerald-500/10 dark:bg-[#168653]/25 border-emerald-500/40 text-emerald-950 dark:text-[#00F5A0] shadow-2xs hover:border-[#00F5A0]"
                      : "bg-slate-50/50 dark:bg-[var(--surface-muted)]/50 border-slate-200/80 dark:border-[var(--border)] text-slate-400 opacity-60 hover:opacity-90"
                  }`}
                >
                  <div className="font-mono text-[11px] font-bold truncate">
                    {perm}
                  </div>
                  {isGranted ? (
                    <CheckCircle2 className="w-4 h-4 text-[#168653] dark:text-[#00F5A0] shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Modal: Create Custom Role */}
        {showNewRoleModal && (
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
            <div className="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-2xl max-w-md w-full p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[var(--border)]">
                <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#00F5A0]" />
                  Create Custom Role
                </h3>
                <button
                  onClick={() => setShowNewRoleModal(false)}
                  className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-[var(--surface-muted)] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateRole} className="space-y-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-emerald-100 mb-1">
                    Role Identifier (e.g. extension_officer, field_auditor)
                  </label>
                  <input
                    type="text"
                    required
                    value={newRoleName}
                    onChange={(e) => setNewRoleName(e.target.value)}
                    placeholder="e.g. agronomist_lead"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white font-medium focus:outline-hidden focus:border-[#00F5A0]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-emerald-100 mb-1">
                    Role Description
                  </label>
                  <textarea
                    rows={3}
                    value={newRoleDesc}
                    onChange={(e) => setNewRoleDesc(e.target.value)}
                    placeholder="Describe the operational scope and administrative responsibilities of this role..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white font-medium resize-none focus:outline-hidden focus:border-[#00F5A0]"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2 border-t border-slate-100 dark:border-[var(--border)]">
                  <button
                    type="button"
                    onClick={() => setShowNewRoleModal(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[var(--border)] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[var(--surface-muted)] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isCreatingRole}
                    className="px-4 py-2 rounded-xl bg-[#00F5A0] hover:bg-[#00d68b] text-[#0F2F1D] font-bold shadow-md cursor-pointer disabled:opacity-50 transition-colors"
                  >
                    {isCreatingRole ? "Creating..." : "Register Role"}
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
