"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useAuth } from "@/lib/auth-context";
import { apiRequest } from "@/lib/api-client";
import {
  Shield,
  ShieldCheck,
  Smartphone,
  KeyRound,
  Lock,
  History,
  Laptop,
  CheckCircle2,
  AlertCircle,
  Copy,
  Download,
  Trash2,
  RefreshCw,
  Eye,
  EyeOff,
  ArrowRight,
  ExternalLink,
  SlidersHorizontal,
  X,
  AlertTriangle,
} from "lucide-react";

interface SecuritySettings {
  twoFactorEnabled: boolean;
  twoFactorMethod: string;
  requireMfaForSensitiveActions: boolean;
  loginNotificationEmail: boolean;
  remainingRecoveryCodes: number;
  updatedAt: string;
}

interface UserSessionItem {
  id: string;
  device: string;
  browser: string;
  ipAddress: string;
  lastActive: string;
  createdAt: string;
  isCurrent: boolean;
}

interface AuditLogItem {
  id: string;
  eventType: string;
  eventStatus: string;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
}

export default function SecuritySettingsPage() {
  const { user } = useAuth();

  const [settings, setSettings] = useState<SecuritySettings | null>(null);
  const [sessions, setSessions] = useState<UserSessionItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Password Update State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  // 2FA Enrollment Modal State
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [enrollData, setEnrollData] = useState<{
    secret: string;
    otpAuthUri: string;
    qrCodeDataUrl: string;
  } | null>(null);
  const [verifyCode, setVerifyCode] = useState("");
  const [enrollError, setEnrollError] = useState<string | null>(null);
  const [enrollLoading, setEnrollLoading] = useState(false);

  // Recovery Codes Modal
  const [showRecoveryModal, setShowRecoveryModal] = useState(false);
  const [displayedRecoveryCodes, setDisplayedRecoveryCodes] = useState<string[]>([]);
  const [copiedCodes, setCopiedCodes] = useState(false);

  // Disable 2FA Modal
  const [showDisableModal, setShowDisableModal] = useState(false);
  const [disableCode, setDisableCode] = useState("");
  const [disableError, setDisableError] = useState<string | null>(null);
  const [disableLoading, setDisableLoading] = useState(false);

  // Global Notification
  const [bannerNotice, setBannerNotice] = useState<string | null>(null);

  const fetchSecurityData = async () => {
    try {
      setLoading(true);
      const [settingsRes, sessionsRes, logsRes] = await Promise.all([
        apiRequest<SecuritySettings>("/auth/security/settings"),
        apiRequest<UserSessionItem[]>("/auth/security/sessions"),
        apiRequest<AuditLogItem[]>("/auth/security/audit-logs"),
      ]);

      if (settingsRes) setSettings(settingsRes);
      if (sessionsRes) setSessions(sessionsRes);
      if (logsRes) setAuditLogs(logsRes);
    } catch (err: any) {
      console.warn("Could not load security settings:", err?.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSecurityData();
  }, []);

  // Password Strength
  const passwordStrength = React.useMemo(() => {
    let score = 0;
    if (newPassword.length >= 8) score++;
    if (newPassword.length >= 12) score++;
    if (/[A-Z]/.test(newPassword) && /[a-z]/.test(newPassword)) score++;
    if (/[0-9]/.test(newPassword) || /[^A-Za-z0-9]/.test(newPassword)) score++;
    return score;
  }, [newPassword]);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }

    setPasswordLoading(true);
    try {
      await apiRequest("/auth/password/change", {
        method: "POST",
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      setPasswordSuccess("Your account password has been updated. A security notification was emailed.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      fetchSecurityData();
      setTimeout(() => setPasswordSuccess(null), 5000);
    } catch (err: any) {
      setPasswordError(err?.message || "Failed to change password. Verify your current password.");
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleStartEnrollment = async () => {
    setEnrollError(null);
    setVerifyCode("");
    setEnrollLoading(true);
    try {
      const data = await apiRequest<any>("/auth/mfa/enroll", { method: "POST" });
      setEnrollData(data);
      setShowEnrollModal(true);
    } catch (err: any) {
      setBannerNotice(err?.message || "Could not initialize TOTP enrollment.");
    } finally {
      setEnrollLoading(false);
    }
  };

  const handleConfirmEnrollment = async () => {
    setEnrollError(null);
    if (!verifyCode || verifyCode.trim().length !== 6) {
      setEnrollError("Please enter the 6-digit code from your authenticator app.");
      return;
    }

    setEnrollLoading(true);
    try {
      const res = await apiRequest<any>("/auth/mfa/verify", {
        method: "POST",
        body: JSON.stringify({ token: verifyCode.trim() }),
      });

      setShowEnrollModal(false);
      setDisplayedRecoveryCodes(res.recoveryCodes || []);
      setShowRecoveryModal(true);
      fetchSecurityData();
      setBannerNotice("Two-Factor Authentication successfully activated!");
      setTimeout(() => setBannerNotice(null), 4000);
    } catch (err: any) {
      setEnrollError(err?.message || "Invalid 6-digit code. Please verify the current code in your app.");
    } finally {
      setEnrollLoading(false);
    }
  };

  const handleDisableMfa = async () => {
    setDisableError(null);
    if (!disableCode) {
      setDisableError("Please enter your current authenticator code or backup recovery code.");
      return;
    }

    setDisableLoading(true);
    try {
      await apiRequest("/auth/mfa/disable", {
        method: "POST",
        body: JSON.stringify({ code: disableCode.trim() }),
      });

      setShowDisableModal(false);
      setDisableCode("");
      fetchSecurityData();
      setBannerNotice("Two-Factor Authentication has been disabled.");
      setTimeout(() => setBannerNotice(null), 4000);
    } catch (err: any) {
      setDisableError(err?.message || "Invalid verification code.");
    } finally {
      setDisableLoading(false);
    }
  };

  const handleRevokeSession = async (sessionId: string) => {
    try {
      await apiRequest("/auth/security/sessions/revoke", {
        method: "POST",
        body: JSON.stringify({ sessionId }),
      });
      fetchSecurityData();
    } catch (err: any) {
      setBannerNotice(err?.message || "Could not revoke session.");
    }
  };

  const handleRevokeOtherSessions = async () => {
    try {
      await apiRequest("/auth/security/sessions/revoke-others", {
        method: "POST",
      });
      fetchSecurityData();
      setBannerNotice("Signed out of all other devices successfully.");
      setTimeout(() => setBannerNotice(null), 4000);
    } catch (err: any) {
      setBannerNotice(err?.message || "Could not revoke other sessions.");
    }
  };

  const downloadRecoveryCodes = () => {
    const text = `AgroAI Account Emergency Backup Recovery Codes\nAccount: ${user?.email}\nGenerated: ${new Date().toISOString()}\n\nEach code can only be used once:\n\n${displayedRecoveryCodes.map((c, i) => `${i + 1}. ${c}`).join("\n")}\n\nKeep these codes in a secure offline location.`;
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `agroai-recovery-codes-${user?.email || "account"}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-5xl w-full mx-auto pb-16">
        {/* Breadcrumb & Navigation */}
        <div className="flex items-center justify-between gap-4 pb-2 border-b border-[var(--border)]">
          <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <Link href="/settings" className="hover:text-[var(--text-primary)]">
              Settings
            </Link>
            <span>/</span>
            <span className="font-bold text-[var(--text-primary)]">Account Security &amp; 2FA</span>
          </div>

          <Link
            href="/settings"
            className="text-xs font-semibold text-[#168653] dark:text-[#00F5A0] hover:underline"
          >
            &larr; Back to Platform Settings
          </Link>
        </div>

        {/* Global Notification Banner */}
        {bannerNotice && (
          <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-[#00F5A0] text-xs font-semibold flex items-center gap-2 shadow-xs animate-fade-in">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-[#168653]" />
            <span>{bannerNotice}</span>
          </div>
        )}

        {/* Header Hero */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 sm:p-8 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#168653] via-[#00F5A0] to-[#D9F99D]" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#168653]/15 text-[#168653] dark:text-[#34D399] text-xs font-bold mb-2">
                <ShieldCheck className="w-3.5 h-3.5" />
                Enterprise Security &amp; Multi-Factor Protection
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-[var(--text-primary)]">
                Security Control Center
              </h1>
              <p className="text-xs text-[var(--text-secondary)] mt-1 max-w-xl">
                Protect your agricultural landholdings, livestock records, and financial intelligence with Google Authenticator TOTP and cryptographic session control.
              </p>
            </div>

            <div className="flex items-center gap-3 self-start sm:self-auto">
              <div className="p-3 rounded-2xl bg-[var(--surface-muted)] border border-[var(--border)] text-center min-w-[120px]">
                <span className="text-[10px] font-bold uppercase text-[var(--text-secondary)] block">
                  2FA Status
                </span>
                <span
                  className={`text-xs font-black inline-flex items-center gap-1 mt-0.5 ${
                    settings?.twoFactorEnabled
                      ? "text-emerald-600 dark:text-[#00F5A0]"
                      : "text-amber-600 dark:text-amber-400"
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      settings?.twoFactorEnabled ? "bg-[#00F5A0]" : "bg-amber-500"
                    }`}
                  />
                  {settings?.twoFactorEnabled ? "Active & Protected" : "Disabled"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 2-Column Grid: 2FA & Password */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card 1: Two-Factor Authentication (2FA) */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-[#168653]/15 text-[#168653] dark:text-[#00F5A0] flex items-center justify-center">
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-sm font-black text-[var(--text-primary)]">
                      Authenticator App (TOTP)
                    </h2>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      Google Authenticator, Microsoft Authenticator, Authy
                    </p>
                  </div>
                </div>

                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    settings?.twoFactorEnabled
                      ? "bg-emerald-500/15 text-emerald-600 dark:text-[#00F5A0]"
                      : "bg-slate-500/15 text-slate-600 dark:text-slate-400"
                  }`}
                >
                  {settings?.twoFactorEnabled ? "Enrolled" : "Not Enrolled"}
                </span>
              </div>

              <p className="text-xs text-[var(--text-secondary)] leading-relaxed mb-4">
                When two-factor authentication is active, logging in requires entering a dynamic 6-digit verification code generated by your authenticator app on your phone.
              </p>

              {settings?.twoFactorEnabled && (
                <div className="p-3 rounded-2xl bg-[var(--surface-muted)] border border-[var(--border)] mb-4 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--text-secondary)]">Remaining Backup Codes:</span>
                    <span className="font-bold text-[var(--text-primary)]">
                      {settings.remainingRecoveryCodes} of 8
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--text-secondary)]">Assurance Level:</span>
                    <span className="font-bold text-emerald-600 dark:text-[#00F5A0]">
                      AAL2 (High Assurance)
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-[var(--border)] flex flex-wrap gap-2">
              {settings?.twoFactorEnabled ? (
                <>
                  <button
                    type="button"
                    onClick={() => setShowDisableModal(true)}
                    className="px-4 py-2 rounded-xl border border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-500/10 text-xs font-bold transition-all cursor-pointer"
                  >
                    Disable 2FA
                  </button>
                  <button
                    type="button"
                    onClick={handleStartEnrollment}
                    disabled={enrollLoading}
                    className="px-4 py-2 rounded-xl bg-[var(--surface-muted)] hover:bg-[var(--border)] text-xs font-bold text-[var(--text-primary)] transition-all cursor-pointer"
                  >
                    Re-enroll Device
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleStartEnrollment}
                  disabled={enrollLoading}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#123B2A] to-[#168653] hover:from-[#168653] hover:to-[#10B981] text-white text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Enable Authenticator App</span>
                </button>
              )}
            </div>
          </div>

          {/* Card 2: Password Update */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 shadow-sm">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-black text-[var(--text-primary)]">
                  Change Password
                </h2>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  Update your local authentication passphrase
                </p>
              </div>
            </div>

            {passwordSuccess && (
              <div className="mb-3 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-[#00F5A0] text-xs font-semibold flex items-center gap-1.5 animate-fade-in">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>{passwordSuccess}</span>
              </div>
            )}

            {passwordError && (
              <div className="mb-3 p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-semibold flex items-center gap-1.5 animate-fade-in">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{passwordError}</span>
              </div>
            )}

            <form onSubmit={handlePasswordChange} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-[var(--text-primary)] mb-1">
                  Current Password
                </label>
                <input
                  type={showPassword ? "text" : "password"}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#168653]/30"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[var(--text-primary)] mb-1">
                  New Password
                </label>
                <input
                  type={showPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 8-12 characters"
                  required
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#168653]/30"
                />

                {newPassword && (
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <div className="flex-1 h-1 rounded-full bg-[var(--border)] overflow-hidden flex gap-0.5">
                      <div
                        className={`h-full transition-all duration-300 ${
                          passwordStrength <= 1
                            ? "w-1/4 bg-red-500"
                            : passwordStrength === 2
                            ? "w-2/4 bg-amber-500"
                            : passwordStrength === 3
                            ? "w-3/4 bg-blue-500"
                            : "w-full bg-[#168653]"
                        }`}
                      />
                    </div>
                    <span className="text-[10px] font-bold text-[var(--text-secondary)]">
                      {passwordStrength <= 1 ? "Weak" : passwordStrength === 2 ? "Fair" : passwordStrength === 3 ? "Good" : "Strong"}
                    </span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[var(--text-primary)] mb-1">
                  Confirm New Password
                </label>
                <input
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  required
                  className="w-full px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#168653]/30"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-semibold cursor-pointer"
                >
                  {showPassword ? "Hide Passwords" : "Show Passwords"}
                </button>

                <button
                  type="submit"
                  disabled={passwordLoading || !currentPassword || !newPassword}
                  className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white font-bold text-xs transition-all cursor-pointer disabled:opacity-50"
                >
                  {passwordLoading ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Card 3: Active Sessions & Devices */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Laptop className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-black text-[var(--text-primary)]">
                  Active Sessions &amp; Device Management
                </h2>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  Review logged-in browsers and revoke suspicious or inactive devices
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleRevokeOtherSessions}
              className="px-3.5 py-1.5 rounded-xl border border-[var(--border)] hover:bg-red-500/10 hover:border-red-500/30 text-red-600 dark:text-red-400 text-xs font-bold transition-all cursor-pointer self-start sm:self-auto"
            >
              Sign Out All Other Devices
            </button>
          </div>

          <div className="space-y-2.5">
            {sessions.map((sess) => (
              <div
                key={sess.id}
                className="p-3.5 rounded-2xl bg-[var(--surface-muted)] border border-[var(--border)] flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--text-secondary)]">
                    <Laptop className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[var(--text-primary)]">
                        {sess.device} &bull; {sess.browser.split("/")[0]}
                      </span>
                      {sess.isCurrent && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-[#00F5A0] text-[10px] font-black">
                          This Device
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      IP: {sess.ipAddress} &bull; Active: {new Date(sess.lastActive).toLocaleString()}
                    </p>
                  </div>
                </div>

                {!sess.isCurrent && (
                  <button
                    type="button"
                    onClick={() => handleRevokeSession(sess.id)}
                    className="p-1.5 rounded-lg hover:bg-red-500/10 text-red-500 transition-colors cursor-pointer"
                    title="Sign Out Session"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Card 4: Security Audit Trail */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[var(--border)]">
            <div className="w-10 h-10 rounded-2xl bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-black text-[var(--text-primary)]">
                Security Audit Log
              </h2>
              <p className="text-[11px] text-[var(--text-secondary)]">
                Immutable cryptographic log of logins, 2FA challenges, and password modifications
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] text-[var(--text-secondary)]">
                  <th className="pb-2 font-bold">Event Type</th>
                  <th className="pb-2 font-bold">Status</th>
                  <th className="pb-2 font-bold">IP Address</th>
                  <th className="pb-2 font-bold">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {auditLogs.slice(0, 8).map((log) => (
                  <tr key={log.id} className="text-[var(--text-primary)]">
                    <td className="py-2.5 font-bold font-mono text-[11px]">
                      {log.eventType}
                    </td>
                    <td className="py-2.5">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          log.eventStatus === "SUCCESS"
                            ? "bg-emerald-500/15 text-emerald-600 dark:text-[#00F5A0]"
                            : log.eventStatus === "CHALLENGED"
                            ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                            : "bg-red-500/15 text-red-600"
                        }`}
                      >
                        {log.eventStatus}
                      </span>
                    </td>
                    <td className="py-2.5 font-mono text-[11px] text-[var(--text-secondary)]">
                      {log.ipAddress || "127.0.0.1"}
                    </td>
                    <td className="py-2.5 text-[var(--text-secondary)]">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════
            MODAL 1: TOTP Authenticator App Enrollment
           ════════════════════════════════════════════════════════════ */}
        {showEnrollModal && enrollData && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 shadow-2xl space-y-4 animate-scale-in">
              <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-5 h-5 text-[#168653]" />
                  <h3 className="text-base font-black text-[var(--text-primary)]">
                    Set Up Authenticator App
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowEnrollModal(false)}
                  className="p-1 rounded-lg hover:bg-[var(--surface-muted)] text-[var(--text-secondary)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <p className="text-[var(--text-secondary)]">
                  Scan this QR code with <b>Google Authenticator</b>, <b>Microsoft Authenticator</b>, or <b>Authy</b>.
                </p>

                {/* QR Code Container */}
                <div className="bg-white p-3 rounded-2xl border border-slate-200 w-fit mx-auto shadow-sm">
                  <img
                    src={enrollData.qrCodeDataUrl}
                    alt="2FA TOTP QR Code"
                    className="w-48 h-48 mx-auto"
                  />
                </div>

                {/* Manual Setup Key */}
                <div>
                  <label className="block text-[10px] font-bold uppercase text-[var(--text-secondary)] mb-1">
                    Or Enter Key Manually (Time-based):
                  </label>
                  <div className="p-2.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] flex items-center justify-between font-mono font-bold text-xs">
                    <span className="tracking-wider select-all text-[#168653] dark:text-[#00F5A0]">
                      {enrollData.secret}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigator.clipboard.writeText(enrollData.secret)}
                      className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                      title="Copy Key"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Verification Code Input */}
                <div className="pt-2">
                  <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                    Enter the 6-Digit Code from your App:
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={verifyCode}
                    onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, ""))}
                    placeholder="000000"
                    className="w-full text-center tracking-[6px] text-lg font-mono font-bold py-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#168653]/30"
                  />
                </div>

                {enrollError && (
                  <p className="text-red-500 font-semibold text-xs animate-fade-in">{enrollError}</p>
                )}
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowEnrollModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmEnrollment}
                  disabled={enrollLoading || verifyCode.length !== 6}
                  className="px-5 py-2 rounded-xl bg-[#168653] hover:bg-[#123B2A] text-white text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
                >
                  {enrollLoading ? "Verifying..." : "Verify & Activate"}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════
            MODAL 2: Single-Use Recovery Codes
           ════════════════════════════════════════════════════════════ */}
        {showRecoveryModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 shadow-2xl space-y-4 animate-scale-in">
              <div className="flex items-center gap-2 pb-3 border-b border-[var(--border)] text-[#168653]">
                <KeyRound className="w-5 h-5" />
                <h3 className="text-base font-black text-[var(--text-primary)]">
                  Save Your Emergency Recovery Codes
                </h3>
              </div>

              <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  These single-use codes are your only way back into your account if you lose your authenticator phone. <b>They are shown only once!</b>
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 p-3 rounded-2xl bg-[var(--surface-muted)] border border-[var(--border)] font-mono text-xs font-bold text-center">
                {displayedRecoveryCodes.map((c, i) => (
                  <div key={i} className="py-1.5 px-2 rounded-lg bg-[var(--surface)] border border-[var(--border)]">
                    {c}
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={downloadRecoveryCodes}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border)] hover:bg-[var(--surface-muted)] text-xs font-bold cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download (.txt)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(displayedRecoveryCodes.join("\n"));
                      setCopiedCodes(true);
                      setTimeout(() => setCopiedCodes(false), 2500);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border)] hover:bg-[var(--surface-muted)] text-xs font-bold cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copiedCodes ? "Copied!" : "Copy All"}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShowRecoveryModal(false)}
                  className="px-5 py-2 rounded-xl bg-[#168653] text-white text-xs font-bold cursor-pointer"
                >
                  I Have Saved Them
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════
            MODAL 3: Disable 2FA Confirmation
           ════════════════════════════════════════════════════════════ */}
        {showDisableModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 shadow-2xl space-y-4 animate-scale-in">
              <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
                <div className="flex items-center gap-2 text-red-500">
                  <AlertTriangle className="w-5 h-5" />
                  <h3 className="text-base font-black text-[var(--text-primary)]">
                    Disable Two-Factor Authentication
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDisableModal(false)}
                  className="p-1 rounded-lg hover:bg-[var(--surface-muted)] text-[var(--text-secondary)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-[var(--text-secondary)]">
                Disabling 2FA lowers your account security. Please verify your current authenticator code or enter a recovery code to proceed:
              </p>

              <div>
                <input
                  type="text"
                  value={disableCode}
                  onChange={(e) => setDisableCode(e.target.value)}
                  placeholder="Enter 6-digit code or recovery code"
                  className="w-full text-center font-mono py-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] text-sm font-bold focus:outline-none focus:ring-2 focus:ring-red-500/30"
                />
                {disableError && (
                  <p className="text-red-500 font-semibold text-xs mt-1">{disableError}</p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowDisableModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-[var(--text-secondary)] cursor-pointer"
                >
                  Keep 2FA
                </button>
                <button
                  type="button"
                  onClick={handleDisableMfa}
                  disabled={disableLoading || !disableCode}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  {disableLoading ? "Disabling..." : "Disable Protection"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
