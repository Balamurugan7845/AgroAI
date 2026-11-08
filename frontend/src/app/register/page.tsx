"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { useI18n } from "@/lib/i18n";
import { api } from "@/lib/api-client";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import {
  Sprout,
  Lock,
  Mail,
  User,
  Phone,
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck,
  CheckCircle2,
  Languages
} from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();
  const { t } = useI18n();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState("");
  const [prefLang, setPrefLang] = useState("en");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // Standard public registration registers directly as 'farmer'
      const data = await api.post("/auth/register", {
        full_name: fullName,
        fullName: fullName,
        email: email.trim(),
        password,
        phone_number: phone,
        phoneNumber: phone,
        role: "FARMER",
        preferred_language: prefLang,
        preferredLanguage: prefLang,
      });
      if (data && data.access_token && data.user) {
        login(data.access_token, data.user);
        window.location.assign("/dashboard");
        return;
      }
      throw new Error("Invalid registration response");
    } catch (err: any) {
      setError(err instanceof Error ? err.message : "Unable to create your account.");
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--text-primary)] flex flex-col font-sans relative overflow-hidden">
      {/* Background Animated Ambient Glow Blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -left-40 w-96 h-96 bg-[#168653]/15 rounded-full blur-3xl animate-pulse"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 -right-40 w-96 h-96 bg-[#00F5A0]/10 rounded-full blur-3xl animate-pulse"
        style={{ animationDelay: "1.5s" }}
      />

      <Header />

      <main className="flex-1 flex items-center justify-center p-4 py-10 relative z-10">
        <div
          className="w-full max-w-md bg-[var(--surface)] rounded-3xl border border-[var(--border)] shadow-2xl p-6 sm:p-8 backdrop-blur-md relative overflow-hidden animate-page-enter"
        >
          {/* Top Decorative Emerald Accents */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#168653] via-[#00F5A0] to-[#D9F99D] pointer-events-none" />

          {/* Header Brand & Animated Sprout */}
          <div className="text-center mb-6">
            <div className="relative inline-flex items-center justify-center mb-3">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#123B2A] to-[#168653] text-white flex items-center justify-center shadow-lg ring-4 ring-[#168653]/20 animate-subtle-float">
                <Sprout className="h-7 w-7 text-white" />
              </div>
              <span className="pointer-events-none absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[#10B981] ring-2 ring-[var(--surface)] animate-pulse" />
            </div>

            <div className="flex items-center justify-center gap-1.5 mb-1">
              <h1 className="text-2xl font-black text-[var(--text-primary)] tracking-tight">
                Create Farmer Account
              </h1>
            </div>

            <div className="relative inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#168653]/15 text-[#168653] dark:text-[#34D399] border border-[#168653]/30 overflow-hidden shadow-2xs">
              <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/20 dark:via-[#00F5A0]/20 to-transparent animate-verify-shimmer" />
              <ShieldCheck className="w-3 h-3 text-[#168653] dark:text-[#34D399] animate-verify-check shrink-0" />
              <span>Verified Agri Enrollment</span>
            </div>

            <p className="text-xs text-[var(--text-secondary)] mt-2 font-medium">
              Join AgroAI for precision crop recommendation, profit intelligence & farm governance
            </p>
          </div>

          {/* Existing account shortcut */}
          <div className="mb-5 p-3.5 rounded-2xl bg-[var(--surface-muted)]/80 border border-[var(--border)] text-xs transition-all hover:border-[#168653]/40">
            <div className="flex items-center justify-between font-bold text-[var(--text-primary)] mb-1">
              <span className="flex items-center gap-1.5 text-xs text-[#168653] dark:text-[#34D399]">
                <ShieldCheck className="w-3.5 h-3.5" />
                Existing Account?
              </span>
              <Link
                href="/login"
                className="text-[#168653] dark:text-[#34D399] font-bold hover:underline inline-flex items-center gap-1"
              >
                Sign In &rarr;
              </Link>
            </div>
            <p className="text-[11px] text-[var(--text-secondary)]">
              Sign in with the email address and password associated with your AgroAI account.
            </p>
          </div>

          {error && (
            <div
              className="mb-4 p-3 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs flex items-center gap-2 animate-fade-in"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-bold text-[var(--text-primary)] mb-1.5">
                Full Name
              </label>
              <div className="relative group">
                <User className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-3 pointer-events-none transition-colors group-focus-within:text-[#168653]" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  placeholder="e.g. Balamurugan Ramanathan"
                  className="w-full pl-10 pr-3 py-2.5 text-sm rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/50 focus:outline-none focus:ring-2 focus:ring-[#168653]/30 focus:border-[#168653] transition-all shadow-2xs"
                />
              </div>
            </div>

            {/* Email Address */}
            <div>
              <label className="block text-xs font-bold text-[var(--text-primary)] mb-1.5">
                Email Address
              </label>
              <div className="relative group">
                <Mail className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-3 pointer-events-none transition-colors group-focus-within:text-[#168653]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="farmer@example.com"
                  className="w-full pl-10 pr-3 py-2.5 text-sm rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/50 focus:outline-none focus:ring-2 focus:ring-[#168653]/30 focus:border-[#168653] transition-all shadow-2xs"
                />
              </div>
            </div>

            {/* Phone Number */}
            <div>
              <label className="block text-xs font-bold text-[var(--text-primary)] mb-1.5">
                Mobile / WhatsApp Number
              </label>
              <div className="relative group">
                <Phone className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-3 pointer-events-none transition-colors group-focus-within:text-[#168653]" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full pl-10 pr-3 py-2.5 text-sm rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/50 focus:outline-none focus:ring-2 focus:ring-[#168653]/30 focus:border-[#168653] transition-all shadow-2xs"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-bold text-[var(--text-primary)] mb-1.5">
                Create Password
              </label>
              <div className="relative group">
                <Lock className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-3 pointer-events-none transition-colors group-focus-within:text-[#168653]" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  placeholder="At least 6 characters"
                  className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/50 focus:outline-none focus:ring-2 focus:ring-[#168653]/30 focus:border-[#168653] transition-all shadow-2xs"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3.5 top-3 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Preferred Language Segmented Selector */}
            <div>
              <label className="block text-xs font-bold text-[var(--text-primary)] mb-1.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Languages className="w-3.5 h-3.5 text-[#168653]" />
                  Preferred Language / விருப்பமான மொழி
                </span>
              </label>
              <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[var(--surface-muted)] border border-[var(--border)] shadow-2xs">
                <button
                  type="button"
                  onClick={() => setPrefLang("en")}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 ${
                    prefLang === "en"
                      ? "bg-[var(--surface)] text-[#168653] shadow-xs border border-[#168653]/30"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <span>🇬🇧</span>
                  <span>English</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPrefLang("ta")}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 ${
                    prefLang === "ta"
                      ? "bg-[var(--surface)] text-[#168653] shadow-xs border border-[#168653]/30"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <span>🇮🇳</span>
                  <span>தமிழ் (Tamil)</span>
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              onClick={handleSubmit}
              disabled={loading}
              className="relative z-20 w-full py-3 rounded-2xl bg-gradient-to-r from-[#123B2A] to-[#168653] hover:from-[#168653] hover:to-[#10B981] text-white font-black text-sm shadow-md hover:shadow-lg transition-all duration-300 disabled:opacity-50 flex items-center justify-center gap-2 mt-4 cursor-pointer active:scale-98"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Enrolling Farmer...</span>
                </>
              ) : (
                <>
                  <span>Complete Farmer Registration</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          {/* Privacy & Agronomy Security Guarantee */}
          <div className="mt-5 pt-4 border-t border-[var(--border)] flex items-center justify-center gap-2 text-[11px] text-[var(--text-secondary)]">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#168653] shrink-0" />
            <span>End-to-end encrypted farmer data & Patta privacy</span>
          </div>

          <div className="mt-3 text-center text-xs text-[var(--text-secondary)]">
            Already registered?{" "}
            <a
              href="/login"
              className="font-bold text-[#168653] dark:text-[#34D399] hover:underline cursor-pointer"
            >
              Sign In to AgroAI
            </a>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
