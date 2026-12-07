"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth-context";
import { apiRequest } from "@/lib/api-client";
import { ShieldCheck, AlertCircle, ArrowRight } from "lucide-react";

export default function AuthCallbackPage() {
  const router = useRouter();
  const { login } = useAuth();
  const loginRef = useRef(login);
  const hasStartedRef = useRef(false);
  useEffect(() => {
    loginRef.current = login;
  }, [login]);
  const [status, setStatus] = useState<"loading" | "success" | "mfa" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState<string>("");

  useEffect(() => {
    if (hasStartedRef.current) return;
    hasStartedRef.current = true;

    async function handleOAuthExchange() {
      try {
        if (!supabase) {
          throw new Error("Supabase authentication is not active in this environment.");
        }

        // PKCE redirects return a one-time authorization code. Exchange it before
        // reading the session because URL detection is disabled on this client.
        const callbackUrl = new URL(window.location.href);
        const queryParams = callbackUrl.searchParams;
        const hashParams = new URLSearchParams(callbackUrl.hash.slice(1));
        const oauthError =
          queryParams.get("error_description") ||
          hashParams.get("error_description") ||
          queryParams.get("error") ||
          hashParams.get("error");

        if (oauthError) {
          throw new Error(oauthError);
        }

        const code = queryParams.get("code");
        let session: Session | null = null;

        if (code) {
          const { data, error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) throw error;
          session = data.session;
          window.history.replaceState({}, document.title, callbackUrl.pathname);
        } else {
          const { data, error } = await supabase.auth.getSession();
          if (error) throw error;
          session = data.session;
        }

        if (!session?.user) {
          throw new Error("No active Google OAuth session detected. Please try signing in again.");
        }

        const supaUser = session.user;
        const email = supaUser.email;
        if (!email) {
          throw new Error("No verified email address returned from Google.");
        }

        const fullName =
          supaUser.user_metadata?.full_name ||
          supaUser.user_metadata?.name ||
          email.split("@")[0];
        const avatarUrl =
          supaUser.user_metadata?.avatar_url ||
          supaUser.user_metadata?.picture ||
          null;

        // Exchange with backend AgroAI PostgreSQL database
        const backendResult = await apiRequest<any>("/auth/google", {
          method: "POST",
          body: JSON.stringify({
            email,
            fullName,
            avatarUrl,
            supabaseAuthId: supaUser.id,
          }),
        });

        // Check if user has Two-Factor Authentication enabled
        if (backendResult?.mfa_required) {
          setStatus("mfa");
          sessionStorage.setItem("agroai_mfa_token", backendResult.mfa_token);
          sessionStorage.setItem("agroai_mfa_user", JSON.stringify(backendResult.user));
          setTimeout(() => {
            router.push(`/auth/mfa?token=${encodeURIComponent(backendResult.mfa_token)}`);
          }, 1200);
          return;
        }

        if (backendResult?.access_token && backendResult?.user) {
          setStatus("success");
          loginRef.current(backendResult.access_token, backendResult.user);

          const roleStr = String(backendResult.user.role || "").toLowerCase();
          const targetPath = roleStr.includes("admin") ? "/admin/dashboard" : "/dashboard";

          setTimeout(() => {
            window.location.assign(targetPath);
          }, 1000);
          return;
        }

        throw new Error("Invalid response received from AgroAI authentication server.");
      } catch (err: any) {
        setStatus("error");
        setErrorMessage(err?.message || "Google authentication failed. Please try again.");
      }
    }

    handleOAuthExchange();
  }, [router]);

  return (
    <div className="min-h-screen bg-[var(--background)] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-[var(--surface)] border border-[var(--border)] rounded-3xl p-8 shadow-2xl text-center relative overflow-hidden backdrop-blur-md">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#168653] via-[#00F5A0] to-[#D9F99D]" />

        <div className="relative inline-flex items-center justify-center mb-5">
          <div className="w-16 h-16 rounded-2xl bg-white dark:bg-[#101B14] border border-[var(--border)] p-2.5 shadow-md flex items-center justify-center">
            <Image
              src="/logo.png"
              alt="AgroAI Logo"
              width={56}
              height={56}
              priority
              className="object-contain"
            />
          </div>
        </div>

        {status === "loading" && (
          <div className="space-y-4">
            <div className="w-10 h-10 border-3 border-[#168653] border-t-transparent rounded-full animate-spin mx-auto" />
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              Verifying Google Account...
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Establishing cryptographic session with AgroAI and verifying farmer identity credentials.
            </p>
          </div>
        )}

        {status === "mfa" && (
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-500 flex items-center justify-center mx-auto text-xl font-bold">
              🔐
            </div>
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              Two-Factor Challenge Required
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Your Google account is enrolled with Two-Factor Authentication. Redirecting to verification terminal...
            </p>
          </div>
        )}

        {status === "success" && (
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto">
              <ShieldCheck className="w-7 h-7 text-[#168653]" />
            </div>
            <h2 className="text-lg font-black text-[var(--text-primary)]">
              Authentication Confirmed!
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Welcome back to AgroAI. Redirecting you to your agricultural workspace...
            </p>
          </div>
        )}

        {status === "error" && (
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-red-500/15 text-red-500 flex items-center justify-center mx-auto">
              <AlertCircle className="w-7 h-7 text-red-500" />
            </div>
            <h2 className="text-lg font-bold text-red-600 dark:text-red-400">
              Sign-In Failed
            </h2>
            <p className="text-xs text-[var(--text-secondary)] bg-red-500/5 p-3 rounded-xl border border-red-500/20">
              {errorMessage}
            </p>
            <button
              onClick={() => router.push("/login")}
              className="w-full py-2.5 rounded-xl bg-[#168653] hover:bg-[#123B2A] text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Back to Login</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
