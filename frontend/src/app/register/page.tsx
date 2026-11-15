"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { useI18n } from "@/lib/i18n";
import { api } from "@/lib/api-client";
import { signInWithGoogle } from "@/lib/supabase";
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
  const { language, t } = useI18n();
  const isTamil = language === "ta";

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState("");
  const [prefLang, setPrefLang] = useState("en");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // Password Strength Score (0 to 4)
  const passwordStrength = React.useMemo(() => {
    let score = 0;
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
    if (/[0-9]/.test(password) || /[^A-Za-z0-9]/.test(password)) score++;
    return score;
  }, [password]);

  const handleGoogleSignUp = async () => {
    setError(null);
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
    } catch (err: any) {
      setError(err?.message || "Could not launch Google sign up.");
      setGoogleLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters long (12+ characters recommended).");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match. Please verify both fields.");
      return;
    }
    if (!termsAccepted) {
      setError("You must agree to the Terms of Service and Privacy Policy to continue.");
      return;
    }

    setLoading(true);

    try {
      const data = await api.post<any>("/auth/register", {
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
                {isTamil ? "புதிய உழவர் கணக்கு பதிவு" : "Create Farmer Account"}
              </h1>
            </div>

            <div className="relative inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#168653]/15 text-[#168653] dark:text-[#34D399] border border-[#168653]/30 overflow-hidden shadow-2xs">
              <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/20 dark:via-[#00F5A0]/20 to-transparent animate-verify-shimmer" />
              <ShieldCheck className="w-3 h-3 text-[#168653] dark:text-[#34D399] animate-verify-check shrink-0" />
              <span>{isTamil ? "அங்கீகரிக்கப்பட்ட உழவர் சேர்க்கை" : "Verified Agri Enrollment"}</span>
            </div>

            <p className="text-xs text-[var(--text-secondary)] mt-2 font-medium">
              {isTamil
                ? "பயிர் ஆலோசனை, லாபக் கணிப்பு மற்றும் பண்ணை திட்டமிடலுக்கு AgroAI-ல் இணையுங்கள்"
                : "Join AgroAI for precision crop recommendation, profit intelligence & farm governance"}
            </p>
          </div>

          {/* Existing account shortcut */}
          <div className="mb-5 p-3.5 rounded-2xl bg-[var(--surface-muted)]/80 border border-[var(--border)] text-xs transition-all hover:border-[#168653]/40">
            <div className="flex items-center justify-between font-bold text-[var(--text-primary)] mb-1">
              <span className="flex items-center gap-1.5 text-xs text-[#168653] dark:text-[#34D399]">
                <ShieldCheck className="w-3.5 h-3.5" />
                {isTamil ? "ஏற்கனவே கணக்கு உள்ளதா?" : "Existing Account?"}
              </span>
              <Link
                href="/login"
                className="text-[#168653] dark:text-[#34D399] font-bold hover:underline inline-flex items-center gap-1"
              >
                {isTamil ? "உள்நுழைக →" : "Sign In →"}
              </Link>
            </div>
            <p className="text-[11px] text-[var(--text-secondary)]">
              {isTamil
                ? "உங்கள் AgroAI மின்னஞ்சல் மற்றும் கடவுச்சொல்லைப் பயன்படுத்தி உள்நுழையவும்."
                : "Sign in with the email address and password associated with your AgroAI account."}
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
                  minLength={8}
                  placeholder="At least 8-12 characters"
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

              {/* Password Strength Indicator */}
              {password && (
                <div className="mt-2 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <div className="flex-1 h-1.5 rounded-full bg-[var(--border)] overflow-hidden flex gap-1">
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
                      {passwordStrength <= 1
                        ? "Weak"
                        : passwordStrength === 2
                        ? "Fair"
                        : passwordStrength === 3
                        ? "Good"
                        : "Strong"}
                    </span>
                  </div>
                  <p className="text-[10px] text-[var(--text-secondary)]">
                    Use 8+ characters with uppercase letters, numbers and special symbols.
                  </p>
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-xs font-bold text-[var(--text-primary)] mb-1.5">
                Confirm Password
              </label>
              <div className="relative group">
                <Lock className="w-4 h-4 text-[var(--text-secondary)] absolute left-3.5 top-3 pointer-events-none transition-colors group-focus-within:text-[#168653]" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  placeholder="Re-enter your password"
                  className={`w-full pl-10 pr-3 py-2.5 text-sm rounded-xl border bg-[var(--surface)] text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/50 focus:outline-none focus:ring-2 transition-all shadow-2xs ${
                    confirmPassword && confirmPassword !== password
                      ? "border-red-500 focus:ring-red-500/20"
                      : "border-[var(--border)] focus:ring-[#168653]/30 focus:border-[#168653]"
                  }`}
                />
              </div>
              {confirmPassword && confirmPassword !== password && (
                <p className="text-[10px] text-red-500 font-semibold mt-1">Passwords do not match.</p>
              )}
            </div>

            {/* Terms and Privacy Policy Acceptance */}
            <div className="pt-1">
              <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[var(--text-secondary)] select-none">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="w-4 h-4 mt-0.5 rounded border-[var(--border)] accent-[#168653] cursor-pointer shrink-0"
                />
                <span className="leading-snug">
                  I agree to the{" "}
                  <Link href="/about" className="text-[#168653] dark:text-[#34D399] font-bold hover:underline">
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link href="/about" className="text-[#168653] dark:text-[#34D399] font-bold hover:underline">
                    Privacy Policy
                  </Link>
                  .
                </span>
              </label>
            </div>

            {/* Preferred Language Segmented Selector */}
            <div>
              <label className="block text-xs font-bold text-[var(--text-primary)] mb-1.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Languages className="w-3.5 h-3.5 text-[#168653]" />
                  {isTamil ? "விருப்பமான மொழி" : "Preferred Language"}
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
                  <span>தமிழ்</span>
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
                  <span>{isTamil ? "பதிவு செய்யப்படுகிறது..." : "Enrolling Farmer..."}</span>
                </>
              ) : (
                <>
                  <span>{isTamil ? "உழவர் கணக்கு பதிவை முடிக்கவும்" : "Complete Farmer Registration"}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          {/* Social Divider & Google OAuth Sign-Up */}
          <div className="mt-4 relative z-20">
            <div className="relative flex items-center justify-center my-3">
              <div className="border-t border-[var(--border)] w-full" />
              <span className="bg-[var(--surface)] px-3 text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                {isTamil ? "அல்லது இதன் மூலம் பதிவு செய்க" : "Or Sign Up With"}
              </span>
              <div className="border-t border-[var(--border)] w-full" />
            </div>

            <button
              type="button"
              onClick={handleGoogleSignUp}
              disabled={googleLoading || loading}
              className="w-full py-2.5 px-4 rounded-2xl border border-[var(--border)] hover:bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs font-bold transition-all flex items-center justify-center gap-2.5 shadow-2xs hover:border-[#168653]/40 cursor-pointer active:scale-95 disabled:opacity-50"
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
              <span>{isTamil ? "Google கணக்கு மூலம் பதிவு செய்க" : "Sign up with Google"}</span>
            </button>
          </div>

          {/* Privacy & Agronomy Security Guarantee */}
          <div className="mt-5 pt-4 border-t border-[var(--border)] flex items-center justify-center gap-2 text-[11px] text-[var(--text-secondary)]">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#168653] shrink-0" />
            <span>
              {isTamil
                ? "பாதுகாக்கப்பட்ட உழவர் தரவு & பட்டா ஆவண தனியுரிமை"
                : "End-to-end encrypted farmer data & Patta privacy"}
            </span>
          </div>

          <div className="mt-3 text-center text-xs text-[var(--text-secondary)]">
            {isTamil ? "ஏற்கனவே கணக்கு உள்ளதா?" : "Already registered?"}{" "}
            <a
              href="/login"
              className="font-bold text-[#168653] dark:text-[#34D399] hover:underline cursor-pointer"
            >
              {isTamil ? "உள்நுழைக" : "Sign In to AgroAI"}
            </a>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
