"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sprout, ArrowLeft, Mail, CheckCircle2, ShieldCheck } from "lucide-react";
import { api } from "@/lib/api-client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const data = await api.post<{ reset_token: string }>("/auth/forgot-password", {
        email: email.trim(),
      });
      if (!data?.reset_token) {
        throw new Error("The server did not create a reset link.");
      }
      sessionStorage.setItem("agroai_reset_token", data.reset_token);
      window.location.assign(`/reset-password?token=${encodeURIComponent(data.reset_token)}`);
    } catch (err) {
      setLoading(false);
      setError(err instanceof Error ? err.message : "Unable to create a password reset link.");
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F9F5] dark:bg-[#101A15] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link href="/" className="inline-flex items-center gap-2 mb-4">
          <div className="w-10 h-10 rounded-xl bg-[#168653] flex items-center justify-center text-white shadow-xs">
            <Sprout className="w-6 h-6" />
          </div>
          <span className="text-2xl font-bold tracking-tight text-[#18251D] dark:text-[#F2F6F1]">AgroAI</span>
        </Link>
        <h2 className="text-xl font-bold tracking-tight text-[#18251D] dark:text-[#F2F6F1]">
          Reset your password
        </h2>
        <p className="mt-1 text-xs text-[#66746A] dark:text-[#A7B5AA]">
          Enter your registered email address to receive password reset instructions.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white dark:bg-[#19271F] py-8 px-6 shadow-sm border border-[#E3EAE2] dark:border-[#304438] sm:rounded-2xl sm:px-10">
          {submitted ? (
            <div className="space-y-4 text-center">
              <div className="w-12 h-12 rounded-full bg-[#168653]/15 text-[#168653] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-[#18251D] dark:text-[#F2F6F1]">Check your inbox</h3>
              <p className="text-xs text-[#66746A] dark:text-[#A7B5AA]">
                If an account exists for <span className="font-semibold text-[#18251D] dark:text-[#F2F6F1]">{email}</span>, you will receive a secure password reset link.
              </p>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#168653] hover:underline pt-2"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs">
                  {error}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-[#18251D] dark:text-[#F2F6F1] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#66746A] dark:text-[#A7B5AA]">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="farmer@agroai.org"
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-[#E3EAE2] dark:border-[#304438] bg-white dark:bg-[#101A15] text-[#18251D] dark:text-[#F2F6F1] focus:ring-2 focus:ring-[#168653] outline-hidden"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-xl bg-[#168653] hover:bg-[#123B2A] text-white text-xs font-semibold transition-colors cursor-pointer shadow-xs disabled:opacity-50"
              >
                {loading ? "Sending link..." : "Send Reset Link"}
              </button>

              <div className="text-center pt-2">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1 text-xs text-[#66746A] dark:text-[#A7B5AA] hover:text-[#168653]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Return to Login
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
