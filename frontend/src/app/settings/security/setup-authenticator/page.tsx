"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { apiRequest } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import { useI18n } from "@/lib/i18n";
import {
  Smartphone,
  ShieldCheck,
  Key,
  Copy,
  Check,
  ArrowLeft,
  Download,
  AlertTriangle,
  CheckCircle2,
  Lock,
  RefreshCw,
  Sparkles,
  ShieldAlert,
} from "lucide-react";

interface EnrollResponse {
  id?: string;
  type?: string;
  secret: string;
  qrCodeDataUrl: string;
  uri: string;
}

export default function SetupAuthenticatorPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { language } = useI18n();

  const [loading, setLoading] = useState(true);
  const [enrollData, setEnrollData] = useState<EnrollResponse | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [verifyCode, setVerifyCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  const [copiedSecret, setCopiedSecret] = useState(false);
  const [copiedCodes, setCopiedCodes] = useState(false);

  // Success state: show recovery codes
  const [isActivated, setIsActivated] = useState(false);
  const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);

  const fetchEnrollment = async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await apiRequest<EnrollResponse>("/auth/mfa/enroll", {
        method: "POST",
      });
      if (data && data.secret && data.qrCodeDataUrl) {
        setEnrollData(data);
      } else {
        throw new Error("Invalid enrollment payload received from security server.");
      }
    } catch (err: any) {
      setLoadError(err?.message || "Failed to initialize Authenticator enrollment. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnrollment();
  }, []);

  const handleCopySecret = () => {
    if (enrollData?.secret) {
      navigator.clipboard.writeText(enrollData.secret);
      setCopiedSecret(true);
      setTimeout(() => setCopiedSecret(false), 2200);
    }
  };

  const handleConfirmVerification = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setVerifyError(null);

    const cleanCode = verifyCode.trim();
    if (cleanCode.length !== 6) {
      setVerifyError(
        language === "ta"
          ? "தயவுசெய்து உங்கள் அங்கீகார செயலியில் தோன்றும் 6-இலக்க குறியீட்டை உள்ளிடவும்."
          : "Please enter the complete 6-digit code from your authenticator app."
      );
      return;
    }

    setVerifying(true);
    try {
      const res = await apiRequest<any>("/auth/mfa/verify", {
        method: "POST",
        body: JSON.stringify({ token: cleanCode }),
      });

      setRecoveryCodes(res.recoveryCodes || []);
      setIsActivated(true);
    } catch (err: any) {
      setVerifyError(
        err?.message ||
          (language === "ta"
            ? "தவறான 6-இலக்க குறியீடு. உங்கள் தொலைபேசி நேரத்தை சரிபார்த்து மீண்டும் முயற்சிக்கவும்."
            : "Invalid 6-digit verification code. Please check your app clock and try again.")
      );
    } finally {
      setVerifying(false);
    }
  };

  const handleCopyAllRecoveryCodes = () => {
    if (recoveryCodes.length > 0) {
      navigator.clipboard.writeText(recoveryCodes.join("\n"));
      setCopiedCodes(true);
      setTimeout(() => setCopiedCodes(false), 2200);
    }
  };

  const handleDownloadRecoveryCodes = () => {
    const textContent = `AgroAI Backup Recovery Codes\nUser: ${user?.email || "Farmer"}\nGenerated: ${new Date().toISOString()}\n\nEach code can be used ONCE to log in if you lose access to your authenticator app:\n\n${recoveryCodes.map((c, i) => `${i + 1}. ${c}`).join("\n")}\n\nKeep these codes strictly private and secure.`;
    const blob = new Blob([textContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `agroai-recovery-codes-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout requireAuth={true} showSidebar={true}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 font-sans">
        {/* Navigation Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
          <div className="flex items-center gap-2">
            <Link href="/settings" className="hover:text-[var(--text-primary)] transition-colors">
              {language === "ta" ? "அமைப்புகள்" : "Settings"}
            </Link>
            <span>/</span>
            <Link href="/settings/security" className="hover:text-[var(--text-primary)] transition-colors">
              {language === "ta" ? "கணக்கு பாதுகாப்பு" : "Account Security & 2FA"}
            </Link>
            <span>/</span>
            <span className="font-bold text-[var(--text-primary)]">
              {language === "ta" ? "அங்கீகார செயலி அமைத்தல்" : "Set Up Authenticator App"}
            </span>
          </div>

          <Link
            href="/settings/security"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#168653] dark:text-[#00F5A0] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{language === "ta" ? "பாதுகாப்பு மையத்திற்கு திரும்பு" : "Back to Security Settings"}</span>
          </Link>
        </div>

        {/* ========================================================================= */}
        {/* VIEW A: SUCCESS SCREEN (RECOVERY CODES)                                    */}
        {/* ========================================================================= */}
        {isActivated ? (
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 sm:p-8 shadow-xl space-y-6 animate-in fade-in zoom-in-95 duration-200">
            <div className="text-center max-w-lg mx-auto space-y-2">
              <div className="w-16 h-16 rounded-full bg-emerald-500/15 border-2 border-emerald-500/40 text-emerald-600 dark:text-[#00F5A0] flex items-center justify-center mx-auto shadow-sm">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h1 className="text-2xl font-black text-[var(--text-primary)]">
                {language === "ta" ? "இரு-காரணி அங்கீகாரம் இயக்கப்பட்டது!" : "Two-Factor Authentication Active!"}
              </h1>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {language === "ta"
                  ? "உங்கள் AgroAI கணக்கு இப்போது TOTP அங்கீகார செயலி மூலம் பாதுகாக்கப்படுகிறது. உங்கள் மீட்பு குறியீடுகளை உடனே பாதுகாப்பாக சேமிக்கவும்."
                  : "Your AgroAI account is now cryptographically secured with Authenticator TOTP. Save your backup recovery codes below."}
              </p>
            </div>

            {/* Warning Box */}
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-200 text-xs flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 shrink-0 text-amber-600 mt-0.5" />
              <div className="space-y-1">
                <strong className="block font-bold">
                  {language === "ta" ? "முக்கிய அறிவிப்பு: இந்த குறியீடுகள் மீண்டும் காட்டப்படாது!" : "Important: These single-use codes are shown ONLY ONCE!"}
                </strong>
                <p className="text-[11px] leading-relaxed">
                  {language === "ta"
                    ? "உங்கள் தொலைபேசி தொலைந்துபோனால் அல்லது செயலி நீக்கப்பட்டால், உங்கள் கணக்கில் மீண்டும் நுழைய இந்த குறியீடுகள் மட்டுமே ஒரே வழி."
                    : "If you ever lose access to your phone or authenticator app, these one-time codes are the only way to recover your account."}
                </p>
              </div>
            </div>

            {/* Recovery Codes Grid */}
            <div className="p-5 rounded-2xl bg-[var(--surface-muted)] border border-[var(--border)] space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  {language === "ta" ? "மீட்புக் குறியீடுகள் (10 ஒற்றைப் பயன்பாட்டு குறியீடுகள்)" : "Backup Recovery Codes (10 Single-Use Codes)"}
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-[#00F5A0] font-bold">
                  8-Character SHA-256
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 font-mono text-center font-bold text-xs">
                {recoveryCodes.map((code, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-[var(--border)] text-slate-900 dark:text-white select-all shadow-2xs"
                  >
                    {code}
                  </div>
                ))}
              </div>

              {/* Actions */}
              <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyAllRecoveryCodes}
                    className="px-3.5 py-2 rounded-xl border border-[var(--border)] bg-white dark:bg-slate-900 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
                  >
                    {copiedCodes ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedCodes ? (language === "ta" ? "நகலெடுக்கப்பட்டது!" : "Copied!") : (language === "ta" ? "அனைத்தையும் நகலெடு" : "Copy All Codes")}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadRecoveryCodes}
                    className="px-3.5 py-2 rounded-xl border border-[var(--border)] bg-white dark:bg-slate-900 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{language === "ta" ? ".TXT கோப்பாக பதிவிறக்கு" : "Download as .txt"}</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => router.push("/settings/security")}
                  className="px-5 py-2 rounded-xl bg-[#168653] hover:bg-[#123B2A] text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
                >
                  {language === "ta" ? "பாதுகாப்பு மையத்திற்கு செல்" : "Done & Return to Security Settings"}
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* ========================================================================= */
          /* VIEW B: SETUP STEPS SCREEN                                                */
          /* ========================================================================= */
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-6 sm:p-8 shadow-sm space-y-8 relative overflow-hidden">
            {/* Top Decorative Gradient */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#168653] via-[#00F5A0] to-[#D9F99D]" />

            {/* Header */}
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#168653]/15 text-[#168653] dark:text-[#34D399] text-xs font-bold mb-2">
                <Smartphone className="w-3.5 h-3.5" />
                <span>{language === "ta" ? "படிநிலை இரு-காரணி அங்கீகாரம் (TOTP)" : "Time-Based One-Time Password (TOTP)"}</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-[var(--text-primary)]">
                {language === "ta" ? "அங்கீகார செயலியை அமைத்தல்" : "Set Up Authenticator App"}
              </h1>
              <p className="text-xs text-[var(--text-secondary)] mt-1 max-w-2xl leading-relaxed">
                {language === "ta"
                  ? "உங்கள் மொபைல் போனில் Google Authenticator அல்லது Microsoft Authenticator செயலியை இணைப்பதன் மூலம் உங்கள் விவசாய தரவுகள் மற்றும் நில பதிவேடுகளைப் பாதுகாக்கவும்."
                  : "Protect your agricultural telemetry, land records, and farm finances by pairing your mobile device with Google Authenticator, Microsoft Authenticator, or Authy."}
              </p>
            </div>

            {loading ? (
              <div className="py-20 flex flex-col items-center justify-center space-y-3">
                <div className="w-10 h-10 border-3 border-[#168653] border-t-transparent rounded-full animate-spin" />
                <p className="text-xs font-semibold text-[var(--text-secondary)]">
                  {language === "ta" ? "பாதுகாப்பான TOTP குறியீட்டை உருவாக்குகிறது..." : "Generating cryptographic TOTP keypair & QR code..."}
                </p>
              </div>
            ) : loadError ? (
              <div className="p-6 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs space-y-3">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5" />
                  <strong className="text-sm font-bold">Enrollment Error</strong>
                </div>
                <p>{loadError}</p>
                <button
                  type="button"
                  onClick={fetchEnrollment}
                  className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 transition-colors cursor-pointer"
                >
                  Retry Setup
                </button>
              </div>
            ) : enrollData ? (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                {/* Left Side: Step 1 & Step 2 */}
                <div className="md:col-span-7 space-y-6">
                  {/* Step 1 */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-[#168653] text-white flex items-center justify-center text-xs font-bold">
                        1
                      </span>
                      <h2 className="text-sm font-bold text-[var(--text-primary)]">
                        {language === "ta" ? "அங்கீகார செயலியைப் பதிவிறக்கவும்" : "Install an Authenticator App"}
                      </h2>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] pl-8 leading-relaxed">
                      {language === "ta"
                        ? "உங்கள் தொலைபேசியில் கூகுள் ப்ளே ஸ்டோர் அல்லது ஆப் ஸ்டோரிலிருந்து Google Authenticator அல்லது Microsoft Authenticator செயலியைப் பதிவிறக்கவும்."
                        : "Download and install a compatible TOTP authenticator app on your smartphone if you haven't already:"}
                    </p>
                    <div className="pl-8 flex flex-wrap gap-2 pt-1">
                      <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[var(--surface-muted)] border border-[var(--border)] text-[var(--text-primary)]">
                        Google Authenticator
                      </span>
                      <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[var(--surface-muted)] border border-[var(--border)] text-[var(--text-primary)]">
                        Microsoft Authenticator
                      </span>
                      <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[var(--surface-muted)] border border-[var(--border)] text-[var(--text-primary)]">
                        Twilio Authy
                      </span>
                    </div>
                  </div>

                  {/* Step 2 */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-[#168653] text-white flex items-center justify-center text-xs font-bold">
                        2
                      </span>
                      <h2 className="text-sm font-bold text-[var(--text-primary)]">
                        {language === "ta" ? "QR குறியீட்டை ஸ்கேன் செய்யவும்" : "Scan the QR Code"}
                      </h2>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] pl-8 leading-relaxed">
                      {language === "ta"
                        ? "உங்கள் செயலியைத் திறந்து (+) பொத்தானை அழுத்தி, வலதுபுறம் உள்ள QR குறியீட்டை ஸ்கேன் செய்யவும்."
                        : "Open your authenticator app, tap the (+) button to add an account, and scan the QR code shown here."}
                    </p>

                    {/* Manual Secret Key */}
                    <div className="pl-8 space-y-1.5 pt-2">
                      <span className="text-[11px] font-bold text-[var(--text-secondary)] block">
                        {language === "ta" ? "அல்லது கைமுறையாக ரகசிய குறியீட்டை உள்ளிடவும்:" : "Cannot scan? Enter setup key manually:"}
                      </span>
                      <div className="p-3 rounded-2xl bg-[var(--surface-muted)] border border-[var(--border)] flex items-center justify-between gap-2">
                        <span className="font-mono text-xs sm:text-sm font-bold tracking-wider select-all text-[#168653] dark:text-[#00F5A0] truncate">
                          {enrollData.secret}
                        </span>
                        <button
                          type="button"
                          onClick={handleCopySecret}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white dark:bg-slate-900 border border-[var(--border)] hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1 shrink-0 cursor-pointer shadow-2xs"
                        >
                          {copiedSecret ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedSecret ? (language === "ta" ? "நகலெடுக்கப்பட்டது" : "Copied") : (language === "ta" ? "நகலெடு" : "Copy Key")}</span>
                        </button>
                      </div>
                      <p className="text-[10px] text-[var(--text-secondary)]">
                        Account: <strong className="text-[var(--text-primary)]">AgroAI ({user?.email || "Farmer"})</strong> | Type: Time-based (TOTP)
                      </p>
                    </div>
                  </div>
                </div>

                {/* Right Side: QR Code & Step 3 Verification */}
                <div className="md:col-span-5 p-5 sm:p-6 rounded-3xl bg-[var(--surface-muted)] border border-[var(--border)] space-y-5 flex flex-col items-center text-center">
                  {/* QR Code Container */}
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-md">
                    <img
                      src={enrollData.qrCodeDataUrl}
                      alt="AgroAI 2FA TOTP QR Code"
                      className="w-44 h-44 sm:w-48 sm:h-48 mx-auto"
                    />
                  </div>

                  {/* Step 3 */}
                  <div className="w-full space-y-3">
                    <div className="flex items-center justify-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#168653] text-white flex items-center justify-center text-[11px] font-bold">
                        3
                      </span>
                      <h3 className="text-xs sm:text-sm font-bold text-[var(--text-primary)]">
                        {language === "ta" ? "6-இலக்க குறியீட்டை உள்ளிடவும்" : "Enter the 6-Digit App Code"}
                      </h3>
                    </div>

                    <form onSubmit={handleConfirmVerification} className="space-y-3">
                      <div>
                        <input
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          maxLength={6}
                          value={verifyCode}
                          onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, ""))}
                          placeholder="000 000"
                          className="w-full text-center tracking-[8px] text-xl font-mono font-black py-3 rounded-2xl border border-[var(--border)] bg-white dark:bg-slate-900 text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#168653]/40 shadow-inner"
                        />
                      </div>

                      {verifyError && (
                        <p className="text-red-500 font-semibold text-xs animate-fade-in text-left">
                          {verifyError}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={verifying || verifyCode.trim().length !== 6}
                        className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#123B2A] to-[#168653] hover:from-[#168653] hover:to-[#10B981] text-white text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {verifying ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            <span>{language === "ta" ? "சரிபார்க்கிறது..." : "Verifying & Activating..."}</span>
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="w-4 h-4" />
                            <span>{language === "ta" ? "சரிபார்த்து 2FA இயக்கு" : "Verify & Activate 2FA"}</span>
                          </>
                        )}
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
