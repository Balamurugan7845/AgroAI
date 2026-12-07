"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useAuth } from "@/lib/auth-context";
import { apiRequest } from "@/lib/api-client";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import {
  ShieldCheck,
  AlertCircle,
  KeyRound,
  Mail,
  ArrowRight,
  ArrowLeft,
  Smartphone,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

export default function MfaChallengePage() {
  const router = useRouter();
  const { login } = useAuth();

  const [mfaToken, setMfaToken] = useState<string>("");
  const [code, setCode] = useState<string>("");
  const [useRecoveryCode, setUseRecoveryCode] = useState<boolean>(false);
  const [emailOtpSent, setEmailOtpSent] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token") || sessionStorage.getItem("agroai_mfa_token") || "";
    if (!token) {
      setError("No active MFA verification challenge detected. Please return to login.");
    }
    setMfaToken(token);
  }, []);

  const handleVerify = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError(null);

    const cleanCode = code.trim();
    if (!cleanCode) {
      setError("Please enter your verification code.");
      return;
    }

    if (!mfaToken) {
      setError("MFA challenge token missing. Please return to login.");
      return;
    }

    setLoading(true);

    try {
      const data = await apiRequest<any>("/auth/mfa/challenge", {
        method: "POST",
        body: JSON.stringify({
          mfa_token: mfaToken,
          code: cleanCode,
          device: "Web Browser",
          browser: navigator.userAgent,
        }),
      });

      if (data && data.access_token && data.user) {
        sessionStorage.removeItem("agroai_mfa_token");
        sessionStorage.removeItem("agroai_mfa_user");
        login(data.access_token, data.user);

        const roleStr = String(data.user.role || "").toLowerCase();
        const destination = roleStr.includes("admin") ? "/admin/dashboard" : "/dashboard";
        window.location.assign(destination);
        return;
      }

      throw new Error("Invalid verification response from authentication server.");
    } catch (err: any) {
      setError(err?.message || "Invalid two-factor authentication code. Please try again.");
      setLoading(false);
    }
  };

  const handleRequestEmailOtp = async () => {
    setError(null);
    setLoading(true);
    try {
      // Decode user from session if available
      let userObj: any = null;
      try {
        userObj = JSON.parse(sessionStorage.getItem("agroai_mfa_user") || "{}");
      } catch (_) {}

      await apiRequest("/auth/mfa/email-otp/request", {
        method: "POST",
        body: JSON.stringify({
          userId: userObj?.id,
          email: userObj?.email,
        }),
      });

      setEmailOtpSent(true);
      setLoading(false);
    } catch (err: any) {
      setError(err?.message || "Could not dispatch Email OTP.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--text-primary)] flex flex-col font-sans relative overflow-x-hidden">
      <Header />

      <main className="flex-1 flex items-center justify-center p-4 py-12 relative z-20">
        <div className="w-full max-w-md bg-[var(--surface)] rounded-3xl border border-[var(--border)] shadow-2xl p-6 sm:p-8 backdrop-blur-md relative overflow-hidden animate-page-enter">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#168653] via-[#00F5A0] to-[#D9F99D]" />

          {/* Icon Header */}
          <div className="text-center mb-6">
            <div className="relative inline-flex items-center justify-center mb-3">
              <div className="w-14 h-14 rounded-2xl bg-[#168653]/15 text-[#168653] dark:text-[#00F5A0] flex items-center justify-center shadow-xs">
                {useRecoveryCode ? <KeyRound className="w-7 h-7" /> : <Smartphone className="w-7 h-7" />}
              </div>
            </div>

            <h1 className="text-2xl font-black text-[var(--text-primary)] tracking-tight">
              {useRecoveryCode ? "Backup Recovery Code" : "Two-Factor Verification"}
            </h1>

            <div className="mt-1 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#168653]/15 text-[#168653] dark:text-[#34D399]">
              <ShieldCheck className="w-3 h-3" />
              <span>Multi-Factor Security Active</span>
            </div>

            <p className="text-xs text-[var(--text-secondary)] mt-2 font-medium">
              {useRecoveryCode
                ? "Enter one of your 8-character single-use emergency backup recovery codes."
                : "Enter the 6-digit verification code from your Google Authenticator or Microsoft Authenticator app."}
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs flex items-center gap-2 animate-fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          {emailOtpSent && (
            <div className="mb-4 p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-[#00F5A0] text-xs flex items-center gap-2 animate-fade-in">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[#168653]" />
              <span>A 6-digit OTP code has been dispatched to your registered email address.</span>
            </div>
          )}

          <form onSubmit={handleVerify} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[var(--text-primary)] mb-1.5">
                {useRecoveryCode ? "Recovery Code (e.g. 8A2F-9C31)" : "6-Digit Security Code"}
              </label>
              <div className="relative">
                <input
                  type="text"
                  maxLength={useRecoveryCode ? 10 : 6}
                  value={code}
                  onChange={(e) => {
                    const val = useRecoveryCode ? e.target.value.toUpperCase() : e.target.value.replace(/\D/g, "");
                    setCode(val);
                    if (!useRecoveryCode && val.length === 6) {
                      setTimeout(() => {
                        handleVerify();
                      }, 200);
                    }
                  }}
                  autoFocus
                  placeholder={useRecoveryCode ? "8A2F-9C31" : "000000"}
                  className="w-full text-center tracking-[8px] text-xl font-mono py-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/30 focus:outline-none focus:ring-2 focus:ring-[#168653]/30 focus:border-[#168653] transition-all font-bold"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !code}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#123B2A] to-[#168653] hover:from-[#168653] hover:to-[#10B981] text-white font-black text-sm shadow-md hover:shadow-lg transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Verifying Code...</span>
                </>
              ) : (
                <>
                  <span>Verify &amp; Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Alternative Verification Options */}
          <div className="mt-5 pt-4 border-t border-[var(--border)] space-y-2.5 text-xs text-center">
            <div>
              <button
                type="button"
                onClick={() => {
                  setUseRecoveryCode(!useRecoveryCode);
                  setCode("");
                  setError(null);
                }}
                className="text-[#168653] dark:text-[#34D399] font-bold hover:underline cursor-pointer"
              >
                {useRecoveryCode ? "← Use Authenticator App Code" : "Lost access to authenticator? Use Recovery Code"}
              </button>
            </div>

            <div>
              <button
                type="button"
                onClick={handleRequestEmailOtp}
                disabled={loading}
                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1 font-semibold cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Send one-time code to my registered email</span>
              </button>
            </div>

            <div className="pt-2">
              <Link
                href="/login"
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 inline-flex items-center gap-1 text-[11px] font-semibold"
              >
                <ArrowLeft className="w-3 h-3" />
                <span>Back to Sign In</span>
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
