"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { apiRequest } from "@/lib/api-client";
import {
  MapPin,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Save,
  Building,
  Droplets,
  Layers,
  Compass,
  Sparkles,
} from "lucide-react";

const TAMIL_NADU_DISTRICTS = [
  "Thanjavur",
  "Tiruvarur",
  "Nagapattinam",
  "Mayiladuthurai",
  "Coimbatore",
  "Erode",
  "Salem",
  "Madurai",
  "Dindigul",
  "Trichy",
  "Tirunelveli",
  "Villupuram",
  "Cuddalore",
  "Dharmapuri",
  "Theni",
  "Virudhunagar",
  "Pudukkottai",
  "Kanchipuram",
  "Tiruvallur",
  "Vellore",
];

const SOIL_TYPES = [
  "Clay Loam (Alluvial)",
  "Alluvial Soil",
  "Red Soil / Red Loam",
  "Black Cotton Soil",
  "Sandy Loam",
  "Laterite Soil",
  "Coastal Sand",
];

const IRRIGATION_SOURCES = [
  "Borewell / Deep Tubewell",
  "River Canal / Cauvery Delta System",
  "Open Dug Well",
  "Drip & Micro-Irrigation Network",
  "Sprinkler System",
  "Rainfed Monsoon Tank",
];

export default function NewFarmPage() {
  const router = useRouter();

  const [farmName, setFarmName] = useState("");
  const [totalArea, setTotalArea] = useState("5.0");
  const [areaUnit, setAreaUnit] = useState("Acres");
  const [district, setDistrict] = useState("Thanjavur");
  const [taluk, setTaluk] = useState("");
  const [village, setVillage] = useState("");
  const [soilType, setSoilType] = useState("Clay Loam (Alluvial)");
  const [irrigationSource, setIrrigationSource] = useState("Borewell / Deep Tubewell");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const trimmedName = farmName.trim();
    if (!trimmedName) {
      setError("Please provide a name for the farm.");
      return;
    }

    const areaVal = parseFloat(totalArea);
    if (isNaN(areaVal) || areaVal <= 0) {
      setError("Total farm area must be greater than zero.");
      return;
    }

    setSubmitting(true);
    try {
      const payload: any = {
        name: trimmedName,
        total_area: areaVal,
        area_unit: areaUnit,
        district,
        taluk: taluk.trim() || undefined,
        village: village.trim() || undefined,
        soil_type: soilType,
        irrigation_source: irrigationSource,
      };

      if (latitude && longitude) {
        payload.latitude = parseFloat(latitude);
        payload.longitude = parseFloat(longitude);
      }

      await apiRequest("/farms", {
        method: "POST",
        body: payload,
      });

      setSuccess(`Farm "${trimmedName}" successfully registered! Redirecting to farms dashboard...`);
      setTimeout(() => {
        router.push("/farms");
      }, 1500);
    } catch (err: any) {
      setError(err?.message || "Failed to register farm landholding. Please verify inputs.");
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
            href="/farms"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#168653] dark:text-[#00F5A0] hover:underline mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to My Farms
          </Link>
          <h1 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] tracking-tight flex items-center gap-2.5">
            <span className="p-2.5 rounded-2xl bg-[#168653]/15 text-[#168653] dark:text-[#00F5A0]">
              <MapPin className="w-6 h-6" />
            </span>
            Register New Farm Landholding
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Add agricultural landholding details, geographic boundary, soil taxonomy, and water source.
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
          {/* Section 1: Basic Farm Identity */}
          <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-[var(--border)]">
              <Building className="w-4 h-4 text-[#168653]" />
              1. Farm Identity & Landholding Area
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                  Farm Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Cauvery Green Delta Estate, Kuruvai Organic Farm"
                  value={farmName}
                  onChange={(e) => setFarmName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                  Total Land Area *
                </label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={totalArea}
                  onChange={(e) => setTotalArea(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-semibold text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                  Measurement Unit
                </label>
                <select
                  value={areaUnit}
                  onChange={(e) => setAreaUnit(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-semibold text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653]"
                >
                  <option value="Acres">Acres (ஏக்கர்)</option>
                  <option value="Hectares">Hectares (ஹெக்டேர்)</option>
                  <option value="Cents">Cents (சென்ட்)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Location & Administrative Coverage */}
          <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-[var(--border)]">
              <Compass className="w-4 h-4 text-[#168653]" />
              2. Geographic Location (Tamil Nadu)
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                  District *
                </label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-semibold text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653]"
                >
                  {TAMIL_NADU_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                  Taluk / Block
                </label>
                <input
                  type="text"
                  placeholder="e.g. Kumbakonam, Orathanadu"
                  value={taluk}
                  onChange={(e) => setTaluk(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                  Village / Gram Panchayat
                </label>
                <input
                  type="text"
                  placeholder="e.g. Swamimalai, Ammapettai"
                  value={village}
                  onChange={(e) => setVillage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                  GPS Latitude (Optional)
                </label>
                <input
                  type="number"
                  step="0.0001"
                  placeholder="e.g. 10.7870"
                  value={latitude}
                  onChange={(e) => setLatitude(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs text-[var(--text-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                  GPS Longitude (Optional)
                </label>
                <input
                  type="number"
                  step="0.0001"
                  placeholder="e.g. 79.1378"
                  value={longitude}
                  onChange={(e) => setLongitude(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs text-[var(--text-primary)]"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Agronomic Environment */}
          <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-[var(--border)]">
              <Layers className="w-4 h-4 text-[#168653]" />
              3. Soil Profile & Irrigation Infrastructure
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                  Primary Soil Classification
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
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1 flex items-center gap-1">
                  <Droplets className="w-3.5 h-3.5 text-[#0EA5E9]" />
                  Primary Irrigation Water Source
                </label>
                <select
                  value={irrigationSource}
                  onChange={(e) => setIrrigationSource(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-semibold text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653]"
                >
                  {IRRIGATION_SOURCES.map((is) => (
                    <option key={is} value={is}>
                      {is}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--border)]">
            <Link
              href="/farms"
              className="px-5 py-2.5 rounded-xl border border-[var(--border)] bg-white dark:bg-[#101A15] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all cursor-pointer"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#168653] to-[#00F5A0] text-slate-950 text-xs font-black shadow-md hover:opacity-95 transition-all flex items-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{submitting ? "Registering Farm..." : "Save & Register Farm"}</span>
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
