"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { useI18n } from "@/lib/i18n";
import { api } from "@/lib/api-client";
import { signInWithGoogle } from "@/lib/supabase";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import {
  Lock,
  Mail,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  Eye,
  EyeOff,
  Sparkles,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const { user, login, logout } = useAuth();
  const { language, t } = useI18n();
  const isTamil = language === "ta";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [activeRoleKey, setActiveRoleKey] = useState<string>("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setError(null);
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
    } catch (err: any) {
      setError(err?.message || "Could not launch Google authentication.");
      setGoogleLoading(false);
    }
  };

  const performLogin = async (loginEmail: string, loginPass: string, targetPath?: string) => {
    const emailTrimmed = (loginEmail || "").toLowerCase().trim();
    const pass = loginPass || "";

    if (!emailTrimmed || !pass) {
      setError("Please enter your email and password.");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const data = await api.post<any>("/auth/login", {
        email: emailTrimmed,
        password: pass,
      });

      // Two-Factor Authentication Enrolled: Route to MFA Challenge
      if (data && data.mfa_required && data.mfa_token) {
        sessionStorage.setItem("agroai_mfa_token", data.mfa_token);
        if (data.user) {
          sessionStorage.setItem("agroai_mfa_user", JSON.stringify(data.user));
        }
        router.push(`/auth/mfa?token=${encodeURIComponent(data.mfa_token)}`);
        return;
      }

      if (data && data.access_token && data.user) {
        if (rememberMe) {
          localStorage.setItem("agroai_remember_email", emailTrimmed);
        } else {
          localStorage.removeItem("agroai_remember_email");
        }
        login(data.access_token, data.user);
        const roleStr = String(data.user.role || "").toLowerCase();
        const destination = targetPath || (roleStr.includes("admin") ? "/admin/dashboard" : "/dashboard");
        router.push(destination);
        window.location.href = destination;
        return;
      }
      throw new Error("Invalid response received from authentication server.");
    } catch (err: any) {
      const msg = err?.message || "Invalid email or password. Please register or verify your credentials.";
      setError(msg);
      setLoading(false);
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    performLogin(email, password);
  };

  const handleRoleClick = (roleEmail: string, rolePass: string, dest: string) => {
    setEmail(roleEmail);
    setPassword(rolePass);
    setActiveRoleKey(roleEmail);
    performLogin(roleEmail, rolePass, dest);
  };

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--text-primary)] flex flex-col font-sans relative overflow-x-hidden selection:bg-[#168653]/30">
      {/* Background Animated Ambient Glow Blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -right-40 w-96 h-96 bg-[#168653]/15 rounded-full blur-3xl animate-pulse"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 -left-40 w-96 h-96 bg-[#00F5A0]/10 rounded-full blur-3xl animate-pulse"
        style={{ animationDelay: "1.5s" }}
      />

      <Header />

      <main className="flex-1 flex items-center justify-center p-4 py-8 sm:py-12 relative z-20 pointer-events-auto">
        <div className="w-full max-w-md bg-[var(--surface)] rounded-3xl border border-[var(--border)] shadow-2xl p-6 sm:p-8 backdrop-blur-md relative overflow-hidden animate-page-enter z-30 pointer-events-auto">
          {/* Top Decorative Gradient Line */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#168653] via-[#00F5A0] to-[#D9F99D] pointer-events-none" />

          {/* Header Brand */}
          <div className="text-center mb-6">
            <div className="relative inline-flex items-center justify-center mb-3 group">
              <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-white dark:bg-[#101B14] border border-[var(--border)] p-2 shadow-md group-hover:scale-105 transition-all overflow-hidden">
                <Image
                  src="/logo.png"
                  alt="AgroAI Official Logo"
                  width={52}
                  height={52}
                  priority
                  className="object-contain"
                />
              </div>
              <span className="pointer-events-none absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[#10B981] ring-2 ring-[var(--surface)] animate-pulse" />
            </div>

            <h1 className="text-2xl font-black text-[var(--text-primary)] tracking-tight">
              {isTamil ? "AgroAI-ல் உள்நுழையவும்" : "Sign In to AgroAI"}
            </h1>

            <div className="relative mt-1 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#168653]/15 text-[#168653] dark:text-[#34D399] border border-[#168653]/30 overflow-hidden shadow-2xs">
              <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/20 dark:via-[#00F5A0]/20 to-transparent animate-verify-shimmer" />
              <ShieldCheck className="w-3 h-3 text-[#168653] dark:text-[#34D399] animate-verify-check shrink-0" />
              <span>{isTamil ? "பாதுகாப்பான உழவர் & ஊழியர் நுழைவாயில்" : "Secure Farmer & Staff Gateway"}</span>
            </div>

            <p className="text-xs text-[var(--text-secondary)] mt-2 font-medium">
              {isTamil
                ? "உங்கள் தனிப்பயனாக்கப்பட்ட சாகுபடி திட்டங்கள், பயிர் லாப கணிப்பான் மற்றும் AI வழிகாட்டல்களை அணுகவும்"
                : "Access your personalized farm plans, crop profit optimizer, and AI guidance"}
            </p>
          </div>

          {/* Already logged-in notification */}
          {user && (
            <div className="mb-4 p-3 rounded-2xl bg-[#168653]/10 border border-[#168653]/30 text-xs flex items-center justify-between text-[#168653] dark:text-[#34D399]">
              <span className="font-semibold truncate">
                Active: <strong>{user.full_name || user.fullName || user.email}</strong>
              </span>
              <div className="flex items-center gap-2 shrink-0">
                <Link
                  href="/dashboard"
                  className="font-black underline hover:opacity-80 cursor-pointer pointer-events-auto"
                >
                  Go to App &rarr;
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="text-[10px] text-red-500 hover:underline font-bold cursor-pointer pointer-events-auto"
                >
                  (Log Out)
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs flex items-center gap-2 animate-fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4 relative z-30 pointer-events-auto">
            {/* Email Address */}
            <div>
              <label className="block text-xs font-bold text-[var(--text-primary)] mb-1.5">
                {isTamil ? "மின்னஞ்சல் முகவரி" : "Email Address"}
              </label>
              <div className="relative group">
                <Mail className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-3 pointer-events-none transition-colors group-focus-within:text-[#168653]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="farmer@agroai.org"
                  className="w-full pl-10 pr-3 py-2.5 text-sm rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/50 focus:outline-none focus:ring-2 focus:ring-[#168653]/30 focus:border-[#168653] transition-all shadow-2xs pointer-events-auto"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-[var(--text-primary)]">
                  {isTamil ? "கடவுச்சொல்" : "Password"}
                </label>
                <Link
                  href="/forgot-password"
                  className="text-[11px] font-semibold text-[#168653] dark:text-[#34D399] hover:underline cursor-pointer pointer-events-auto z-30 relative"
                >
                  {isTamil ? "கடவுச்சொல் மறந்துவிட்டதா?" : "Forgot password?"}
                </Link>
              </div>
              <div className="relative group">
                <Lock className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-3 pointer-events-none transition-colors group-focus-within:text-[#168653]" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/50 focus:outline-none focus:ring-2 focus:ring-[#168653]/30 focus:border-[#168653] transition-all shadow-2xs pointer-events-auto"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3.5 top-3 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer pointer-events-auto z-30"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between text-xs pt-0.5">
              <label className="flex items-center gap-2 cursor-pointer text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-[var(--border)] accent-[#168653] cursor-pointer"
                />
                <span className="font-semibold text-[11px]">
                  {isTamil ? "இந்த சாதனத்தை நினைவில் கொள்க" : "Remember this device"}
                </span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="relative z-30 w-full py-3 rounded-2xl bg-gradient-to-r from-[#123B2A] to-[#168653] hover:from-[#168653] hover:to-[#10B981] text-white font-black text-sm shadow-md hover:shadow-lg transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer pointer-events-auto active:scale-95"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>{isTamil ? "உள்நுழைகிறது..." : "Signing In..."}</span>
                </>
              ) : (
                <>
                  <span>{isTamil ? "உள்நுழைக" : "Sign In"}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          {/* Social Divider & Google OAuth */}
          <div className="mt-4 relative z-30">
            <div className="relative flex items-center justify-center my-3">
              <div className="border-t border-[var(--border)] w-full" />
              <span className="bg-[var(--surface)] px-3 text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                {isTamil ? "அல்லது இதன் மூலம் தொடரவும்" : "Or Continue With"}
              </span>
              <div className="border-t border-[var(--border)] w-full" />
            </div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={googleLoading || loading}
              className="w-full py-2.5 px-4 rounded-2xl border border-[var(--border)] hover:bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs font-bold transition-all flex items-center justify-center gap-2.5 shadow-2xs hover:border-[#168653]/40 cursor-pointer pointer-events-auto active:scale-95 disabled:opacity-50"
            >
              {googleLoading ? (
                <div className="w-4 h-4 border-2 border-[#168653] border-t-transparent rounded-full animate-spin" />
              ) : (
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
              )}
              <span>{isTamil ? "Google கணக்கு மூலம் உள்நுழைக" : "Continue with Google"}</span>
            </button>
          </div>

          {/* Quick 1-Click Evaluation Logins for All Roles */}
          <div className="mt-5 pt-4 border-t border-[var(--border)] space-y-2 relative z-30 pointer-events-auto">
            <div className="flex items-center justify-between text-[11px] font-bold text-[var(--text-secondary)]">
              <span className="flex items-center gap-1.5 text-[#168653] dark:text-[#34D399]">
                <Sparkles className="w-3.5 h-3.5" />
                {isTamil ? "1-கிளிக் மாதிரி உள்நுழைவு" : "1-Click Quick Demo Sign In"}
              </span>
              <span className="text-[10px] text-[var(--text-secondary)]">
                {isTamil ? "அனைத்து 6 பொறுப்புகள் தயார்" : "All 6 Roles Ready"}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleRoleClick("superadmin@agroai.org", "DemoFarmer123!", "/admin/dashboard")}
                disabled={loading}
                className={`py-2.5 px-2 rounded-xl text-[11px] font-bold border transition-all text-center cursor-pointer pointer-events-auto active:scale-95 shadow-2xs ${
                  activeRoleKey === "superadmin@agroai.org"
                    ? "bg-purple-600 text-white border-purple-500 shadow-md ring-2 ring-purple-500/40"
                    : "bg-purple-500/10 hover:bg-purple-500/20 text-purple-700 dark:text-purple-300 border-purple-500/20"
                }`}
              >
                👑 Super Admin
              </button>
              <button
                type="button"
                onClick={() => handleRoleClick("admin@agroai.org", "DemoFarmer123!", "/admin/dashboard")}
                disabled={loading}
                className={`py-2.5 px-2 rounded-xl text-[11px] font-bold border transition-all text-center cursor-pointer pointer-events-auto active:scale-95 shadow-2xs ${
                  activeRoleKey === "admin@agroai.org"
                    ? "bg-amber-600 text-white border-amber-500 shadow-md ring-2 ring-amber-500/40"
                    : "bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/20"
                }`}
              >
                🛡️ Admin
              </button>
              <button
                type="button"
                onClick={() => handleRoleClick("farmer@agroai.org", "DemoFarmer123!", "/dashboard")}
                disabled={loading}
                className={`py-2.5 px-2 rounded-xl text-[11px] font-bold border transition-all text-center cursor-pointer pointer-events-auto active:scale-95 shadow-2xs ${
                  activeRoleKey === "farmer@agroai.org"
                    ? "bg-[#168653] text-white border-[#168653] shadow-md ring-2 ring-[#168653]/40"
                    : "bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/20"
                }`}
              >
                🌾 Farmer
              </button>
              <button
                type="button"
                onClick={() => handleRoleClick("expert@agroai.org", "DemoFarmer123!", "/experts")}
                disabled={loading}
                className={`py-2.5 px-2 rounded-xl text-[11px] font-bold border transition-all text-center cursor-pointer pointer-events-auto active:scale-95 shadow-2xs ${
                  activeRoleKey === "expert@agroai.org"
                    ? "bg-blue-600 text-white border-blue-500 shadow-md ring-2 ring-blue-500/40"
                    : "bg-blue-500/10 hover:bg-blue-500/20 text-blue-700 dark:text-blue-300 border-blue-500/20"
                }`}
              >
                🔬 Expert
              </button>
              <button
                type="button"
                onClick={() => handleRoleClick("content@agroai.org", "DemoFarmer123!", "/admin/cms")}
                disabled={loading}
                className={`py-2.5 px-2 rounded-xl text-[11px] font-bold border transition-all text-center cursor-pointer pointer-events-auto active:scale-95 shadow-2xs ${
                  activeRoleKey === "content@agroai.org"
                    ? "bg-rose-600 text-white border-rose-500 shadow-md ring-2 ring-rose-500/40"
                    : "bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-500/20"
                }`}
              >
                📝 Content Mgr
              </button>
              <button
                type="button"
                onClick={() => handleRoleClick("support@agroai.org", "DemoFarmer123!", "/community")}
                disabled={loading}
                className={`py-2.5 px-2 rounded-xl text-[11px] font-bold border transition-all text-center cursor-pointer pointer-events-auto active:scale-95 shadow-2xs ${
                  activeRoleKey === "support@agroai.org"
                    ? "bg-teal-600 text-white border-teal-500 shadow-md ring-2 ring-teal-500/40"
                    : "bg-teal-500/10 hover:bg-teal-500/20 text-teal-700 dark:text-teal-300 border-teal-500/20"
                }`}
              >
                🤝 Support Staff
              </button>
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-[var(--border)] text-center text-xs text-[var(--text-secondary)] relative z-30 pointer-events-auto">
            {isTamil ? "கணக்கு இல்லையா?" : "Don't have an account?"}{" "}
            <Link
              href="/register"
              className="font-bold text-[#168653] dark:text-[#34D399] hover:underline cursor-pointer pointer-events-auto inline-block z-30 relative"
            >
              {isTamil ? "விவசாயியாக பதிவு செய்க" : "Register as Farmer"}
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
