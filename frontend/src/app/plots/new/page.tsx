"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { apiRequest } from "@/lib/api-client";
import {
  Layers,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Save,
  Building,
  Sprout,
  Droplets,
  Calendar,
  Sparkles,
} from "lucide-react";

interface FarmOption {
  id: number;
  name: string;
  district: string;
  total_area: number;
}

const SOIL_TYPES = [
  "Clay Loam (Alluvial)",
  "Alluvial Soil",
  "Red Soil / Red Loam",
  "Black Cotton Soil",
  "Sandy Loam",
  "Laterite Soil",
];

const GROWTH_STAGES = [
  "Field Preparation",
  "Sowing / Seedling Stage",
  "Vegetative Tillering",
  "Flowering & Panicle Emergence",
  "Grain Filling / Pod Development",
  "Maturity & Harvest Ready",
  "Fallow / Post Harvest Rest",
];

function NewPlotContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedFarmId = searchParams.get("farmId");

  const [farms, setFarms] = useState<FarmOption[]>([]);
  const [selectedFarmId, setSelectedFarmId] = useState<string>(preselectedFarmId || "");
  const [plotName, setPlotName] = useState("");
  const [plotArea, setPlotArea] = useState("1.5");
  const [areaUnit, setAreaUnit] = useState("Acres");
  const [soilType, setSoilType] = useState("Clay Loam (Alluvial)");
  const [growthStage, setGrowthStage] = useState("Vegetative Tillering");
  const [currentCrop, setCurrentCrop] = useState("Paddy (Ponni)");

  const [loadingFarms, setLoadingFarms] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    loadFarms();
  }, []);

  const loadFarms = async () => {
    try {
      const res = await apiRequest<any>("/farms");
      const list = Array.isArray(res) ? res : res?.farms || [];
      setFarms(list);
      if (list.length > 0 && !selectedFarmId) {
        setSelectedFarmId(String(list[0].id));
      }
    } catch (err) {
      console.error("Failed to load farms", err);
    } finally {
      setLoadingFarms(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!selectedFarmId) {
      setError("Please select a parent farm for this plot.");
      return;
    }

    const trimmedName = plotName.trim();
    if (!trimmedName) {
      setError("Please provide a name for the plot.");
      return;
    }

    const areaVal = parseFloat(plotArea);
    if (isNaN(areaVal) || areaVal <= 0) {
      setError("Plot area must be greater than zero.");
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest(`/farms/${selectedFarmId}/plots`, {
        method: "POST",
        body: {
          name: trimmedName,
          area: areaVal,
          area_unit: areaUnit,
          soil_type: soilType,
          growth_stage: growthStage,
          current_crop: currentCrop.trim() || undefined,
        },
      });

      setSuccess(`Plot "${trimmedName}" successfully created! Redirecting to plots overview...`);
      setTimeout(() => {
        router.push("/plots");
      }, 1500);
    } catch (err: any) {
      setError(err?.message || "Failed to create farm plot. Please verify inputs.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-4xl mx-auto pb-20">
        {/* Back Link & Header */}
        <div className="pb-4 border-b border-[var(--border)]">
          <Link
            href="/plots"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#168653] dark:text-[#00F5A0] hover:underline mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Farm Plots
          </Link>
          <h1 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] tracking-tight flex items-center gap-2.5">
            <span className="p-2.5 rounded-2xl bg-[#168653]/15 text-[#168653] dark:text-[#00F5A0]">
              <Layers className="w-6 h-6" />
            </span>
            Add New Farm Plot / Parcel
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Demarcate precision cultivation parcels within your farm holding for targeted inputs and yield tracking.
          </p>
        </div>

        {/* Feedback Banners */}
        {error && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 dark:text-[#00F5A0] text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Parent Farm & Plot Identity */}
          <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-[var(--border)]">
              <Building className="w-4 h-4 text-[#168653]" />
              1. Parent Farm Holding & Plot Demarcation
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                  Parent Farm *
                </label>
                {loadingFarms ? (
                  <div className="text-xs text-[var(--text-secondary)]">Loading farm holdings...</div>
                ) : farms.length === 0 ? (
                  <div className="text-xs text-amber-600">
                    No farms registered yet.{" "}
                    <Link href="/farms/new" className="underline font-bold">
                      Add a farm first
                    </Link>
                  </div>
                ) : (
                  <select
                    required
                    value={selectedFarmId}
                    onChange={(e) => setSelectedFarmId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-semibold text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653]"
                  >
                    {farms.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name} ({f.district} • {f.total_area} acres)
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                  Plot Name / Identifier *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Plot 1 - North Canal Side, Borewell Parcel A"
                  value={plotName}
                  onChange={(e) => setPlotName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                  Plot Area *
                </label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={plotArea}
                  onChange={(e) => setPlotArea(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-semibold text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                  Area Unit
                </label>
                <select
                  value={areaUnit}
                  onChange={(e) => setAreaUnit(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-semibold text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653]"
                >
                  <option value="Acres">Acres (ஏக்கர்)</option>
                  <option value="Cents">Cents (சென்ட்)</option>
                  <option value="Hectares">Hectares (ஹெக்டேர்)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Soil & Cultivation Status */}
          <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-[var(--border)]">
              <Sprout className="w-4 h-4 text-[#168653]" />
              2. Soil Characteristics & Crop Sowing Status
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                  Plot Soil Type
                </label>
                <select
                  value={soilType}
                  onChange={(e) => setSoilType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-semibold text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653]"
                >
                  {SOIL_TYPES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                  Current Sown Crop
                </label>
                <input
                  type="text"
                  placeholder="e.g. Paddy (CR 1009), Groundnut"
                  value={currentCrop}
                  onChange={(e) => setCurrentCrop(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                  Current Growth Stage
                </label>
                <select
                  value={growthStage}
                  onChange={(e) => setGrowthStage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-semibold text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653]"
                >
                  {GROWTH_STAGES.map((gs) => (
                    <option key={gs} value={gs}>
                      {gs}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--border)]">
            <Link
              href="/plots"
              className="px-5 py-2.5 rounded-xl border border-[var(--border)] bg-white dark:bg-[#101A15] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all cursor-pointer"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={submitting || farms.length === 0}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#168653] to-[#00F5A0] text-slate-950 text-xs font-black shadow-md hover:opacity-95 transition-all flex items-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{submitting ? "Creating Plot..." : "Save & Register Plot"}</span>
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}

export default function NewPlotPage() {
  return (
    <Suspense
      fallback={
        <DashboardLayout>
          <div className="py-24 text-center">
            <div className="w-8 h-8 border-2 border-[#168653] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <span className="text-xs text-[var(--text-secondary)]">Loading plot registration form...</span>
          </div>
        </DashboardLayout>
      }
    >
      <NewPlotContent />
    </Suspense>
  );
}
