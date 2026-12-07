"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, CheckCircle2, ArrowRight, RefreshCw } from "lucide-react";

export default function VerifyEmailPage() {
  const [isResent, setIsResent] = useState(false);

  const handleResend = () => {
    setIsResent(true);
    setTimeout(() => setIsResent(false), 5000);
  };

  return (
    <div className="min-h-screen bg-[var(--background)] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 shadow-sm text-center">
        <div className="w-12 h-12 rounded-2xl bg-[#168653]/15 text-[#168653] flex items-center justify-center mx-auto mb-3">
          <Mail className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-black text-[var(--text-primary)]">
          Check Your Email
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-2 leading-relaxed">
          We have dispatched a verification link to your email address. Click the link inside to activate full farmer and agricultural expert capabilities.
        </p>

        {isResent ? (
          <div className="my-6 p-3 rounded-xl bg-green-500/10 border border-green-500/30 text-green-700 dark:text-green-300 text-xs font-semibold flex items-center justify-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-[#168653]" />
            A new verification email has been dispatched.
          </div>
        ) : (
          <div className="my-6">
            <button
              onClick={handleResend}
              className="px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--background)] hover:bg-[var(--surface-muted)] text-xs font-semibold text-[var(--text-primary)] transition-colors cursor-pointer"
            >
              Didn't receive email? Click to Resend
            </button>
          </div>
        )}

        <div className="pt-4 border-t border-[var(--border)] flex flex-col gap-2">
          <Link
            href="/dashboard"
            className="w-full py-2.5 px-4 rounded-xl bg-[#168653] hover:bg-[#123B2A] text-white text-xs font-bold shadow-sm transition-colors flex items-center justify-center gap-2"
          >
            Continue to Dashboard <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/login"
            className="text-xs font-semibold text-[var(--text-secondary)] hover:text-[#168653] pt-2"
          >
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

