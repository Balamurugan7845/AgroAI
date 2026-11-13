"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  FileText,
  Send,
} from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { api } from "@/lib/api-client";
import type { SchemeItem } from "@/components/livestock/LivestockSchemeFinder";

export default function LivestockSchemeApplicationPage() {
  const params = useParams();
  const schemeId = String(params.id);
  const [scheme, setScheme] = useState<SchemeItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState<string | null>(null);
  const [applicantName, setApplicantName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [animalCount, setAnimalCount] = useState("2");
  const [district, setDistrict] = useState("Thanjavur");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [trackingNumber, setTrackingNumber] = useState<string | null>(null);

  useEffect(() => {
    const loadScheme = async () => {
      try {
        const response = await api.get<{ schemes: SchemeItem[] }>("/livestock/schemes");
        const selectedScheme = response.schemes?.find((item) => String(item.id) === schemeId);
        if (!selectedScheme) {
          setPageError("This livestock scheme could not be found.");
          return;
        }
        setScheme(selectedScheme);
      } catch (error) {
        setPageError(error instanceof Error ? error.message : "Failed to load scheme details.");
      } finally {
        setLoading(false);
      }
    };

    loadScheme();
  }, [schemeId]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!scheme) return;

    try {
      setSubmitting(true);
      setPageError(null);
      const response = await api.post<{
        success?: boolean;
        application?: { trackingNumber?: string };
      }>("/livestock/schemes/apply", {
        schemeId: scheme.id,
        schemeCode: scheme.code,
        applicantName,
        mobileNumber,
        district,
        animalCount: Number(animalCount),
        notes,
      });

      if (!response.success || !response.application?.trackingNumber) {
        throw new Error("The application could not be submitted. Please try again.");
      }

      setTrackingNumber(response.application.trackingNumber);
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Application submission failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-5 pb-12">
        <Link
          href="/livestock/schemes"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-emerald-300 hover:text-emerald-700 dark:hover:text-emerald-200 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Livestock Schemes
        </Link>

        {loading ? (
          <div className="py-20 text-center text-xs text-slate-500 dark:text-slate-400">
            Loading scheme details...
          </div>
        ) : pageError && !scheme ? (
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-900/60 text-center space-y-2">
            <AlertTriangle className="w-6 h-6 mx-auto text-amber-500" />
            <p className="text-sm font-semibold text-slate-900 dark:text-white">{pageError}</p>
          </div>
        ) : scheme ? (
          <>
            <div className="p-5 rounded-2xl bg-white dark:bg-[#11281E] border border-slate-200 dark:border-[#1E4434] shadow-sm">
              <div className="flex items-start gap-3">
                <span className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 border border-emerald-300 dark:border-emerald-700/60 flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5 text-emerald-700 dark:text-[#00F5A0]" />
                </span>
                <div>
                  <p className="text-[10px] uppercase tracking-wider font-bold text-emerald-700 dark:text-emerald-300">
                    Application / Express Interest
                  </p>
                  <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                    {scheme.nameEn}
                  </h1>
                  <p className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold mt-0.5">
                    {scheme.nameTa}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2">{scheme.department}</p>
                </div>
              </div>
            </div>

            {trackingNumber ? (
              <div className="p-6 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-500/40 space-y-3">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <div>
                    <h2 className="text-base font-bold text-emerald-950 dark:text-emerald-200">
                      Application interest submitted
                    </h2>
                    <p className="text-xs text-emerald-900/80 dark:text-emerald-100/80 mt-1">
                      Your local Veterinary Extension officer will contact you.
                    </p>
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-white/70 dark:bg-slate-950/40 border border-emerald-200 dark:border-emerald-800 text-xs">
                  <span className="text-slate-500 dark:text-slate-400">Tracking ID: </span>
                  <strong className="text-slate-900 dark:text-white">{trackingNumber}</strong>
                </div>
                <Link
                  href="/livestock/schemes"
                  className="inline-flex text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:underline"
                >
                  Return to schemes
                </Link>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4"
              >
                {pageError && (
                  <div role="alert" className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-xs text-amber-900 dark:text-amber-200">
                    {pageError}
                  </div>
                )}

                <div className="flex items-center gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
                  <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">Applicant details</h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <label className="space-y-1.5">
                    <span className="block font-semibold text-slate-700 dark:text-slate-300">Applicant Full Name</span>
                    <input
                      type="text"
                      required
                      value={applicantName}
                      onChange={(event) => setApplicantName(event.target.value)}
                      placeholder="e.g. K. Balamurugan"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </label>

                  <label className="space-y-1.5">
                    <span className="block font-semibold text-slate-700 dark:text-slate-300">Contact Mobile Number</span>
                    <input
                      type="tel"
                      required
                      pattern="[0-9]{10}"
                      value={mobileNumber}
                      onChange={(event) => setMobileNumber(event.target.value)}
                      placeholder="10-digit WhatsApp number"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </label>

                  <label className="space-y-1.5">
                    <span className="block font-semibold text-slate-700 dark:text-slate-300">Target Animal Count</span>
                    <input
                      type="number"
                      min="1"
                      required
                      value={animalCount}
                      onChange={(event) => setAnimalCount(event.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </label>

                  <label className="space-y-1.5">
                    <span className="block font-semibold text-slate-700 dark:text-slate-300">District / Block</span>
                    <input
                      type="text"
                      required
                      value={district}
                      onChange={(event) => setDistrict(event.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </label>
                </div>

                <label className="block space-y-1.5 text-xs">
                  <span className="block font-semibold text-slate-700 dark:text-slate-300">Additional Information / SHG Details</span>
                  <textarea
                    rows={4}
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    placeholder="Mention Kudumbashree / Mahalir Thittam SHG or MGNREGS card details..."
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </label>

                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                  This expression of interest is stored in your AgroAI dossier and routed to the corresponding District Animal Husbandry Extension Office.
                </p>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 dark:bg-emerald-500 dark:hover:bg-emerald-400 disabled:opacity-60 text-white dark:text-slate-950 font-bold text-xs transition shadow-md flex items-center justify-center gap-1.5"
                >
                  {submitting ? "Generating Official Tracking ID..." : (
                    <>
                      <Send className="w-4 h-4" />
                      Submit Application Interest
                    </>
                  )}
                </button>
              </form>
            )}
          </>
        ) : null}
      </div>
    </DashboardLayout>
  );
}
