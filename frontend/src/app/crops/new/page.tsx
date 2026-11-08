"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { apiRequest } from "@/lib/api-client";
import {
  Sprout,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Save,
  Layers,
  ThermometerSun,
  Droplets,
  CloudRain,
  FlaskConical,
  Scale,
  Sparkles,
} from "lucide-react";

interface VarietyInput {
  name: string;
  durationDays?: number;
  yieldPerAcre?: number;
}

const CATEGORIES = [
  { value: "CEREAL", label: "Cereal / Grain (தானியங்கள்)" },
  { value: "PULSE", label: "Pulse / Legume (பருப்பு வகைகள்)" },
  { value: "OILSEED", label: "Oilseed (எண்ணெய் வித்துக்கள்)" },
  { value: "COMMERCIAL", label: "Cash / Commercial Crop (பணப்பயிர்)" },
  { value: "VEGETABLE", label: "Vegetable (காய்கறி)" },
  { value: "FRUIT", label: "Fruit (பழ வகைகள்)" },
  { value: "HORTICULTURE", label: "Horticulture / Plantation (தோட்டப்பயிர்)" },
  { value: "SPICE", label: "Spice & Condiment (மசாலா பயிர்கள்)" },
];

const SEASONS = [
  { value: "KHARIF", label: "Kharif / Kuruvai (ஜூன் - செப்)" },
  { value: "RABI", label: "Rabi / Thaladi (அக் - ஜன)" },
  { value: "ZAID", label: "Zaid / Navarai (பிப் - மே)" },
  { value: "YEAR_ROUND", label: "Year Round / Samba (ஆண்டு முழுவதும்)" },
];

const SOIL_OPTIONS = [
  "Alluvial Soil",
  "Clay Loam",
  "Red Loam",
  "Black Cotton Soil",
  "Sandy Loam",
  "Laterite Soil",
  "Coastal Sand",
];

export default function FarmerNewCropPage() {
  const router = useRouter();

  // Basic Info
  const [nameEn, setNameEn] = useState("");
  const [nameTa, setNameTa] = useState("");
  const [botanicalName, setBotanicalName] = useState("");
  const [category, setCategory] = useState("CEREAL");
  const [season, setSeason] = useState("KHARIF");

  // Agronomic Ranges
  const [durationMin, setDurationMin] = useState(110);
  const [durationMax, setDurationMax] = useState(135);
  const [waterReq, setWaterReq] = useState(1050);
  const [tempMin, setTempMin] = useState(22);
  const [tempMax, setTempMax] = useState(35);
  const [rainMin, setRainMin] = useState(800);
  const [rainMax, setRainMax] = useState(1200);
  const [phMin, setPhMin] = useState(6.0);
  const [phMax, setPhMax] = useState(7.5);
  const [expectedYield, setExpectedYield] = useState(24.0);

  // Soils & Varieties
  const [selectedSoils, setSelectedSoils] = useState<string[]>(["Clay Loam", "Alluvial Soil"]);
  const [varieties, setVarieties] = useState<VarietyInput[]>([
    { name: "", durationDays: 120, yieldPerAcre: 24.0 },
  ]);

  // Form State
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const toggleSoil = (soil: string) => {
    setSelectedSoils((prev) =>
      prev.includes(soil) ? prev.filter((s) => s !== soil) : [...prev, soil]
    );
  };

  const handleVarietyChange = (index: number, field: keyof VarietyInput, value: any) => {
    setVarieties((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const addVariety = () => {
    setVarieties((prev) => [...prev, { name: "", durationDays: durationMin, yieldPerAcre: expectedYield }]);
  };

  const removeVariety = (index: number) => {
    if (varieties.length <= 1) return;
    setVarieties((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const trimmedEn = nameEn.trim();
    const trimmedTa = nameTa.trim();

    if (!trimmedEn || !trimmedTa) {
      setError("Please enter both English and Tamil names for this crop.");
      return;
    }

    setSubmitting(true);
    try {
      const validVarieties = varieties
        .filter((v) => v.name && v.name.trim().length > 0)
        .map((v) => ({
          name: v.name.trim(),
          durationDays: Number(v.durationDays) || durationMin,
          yieldPerAcre: Number(v.yieldPerAcre) || expectedYield,
        }));

      const payload = {
        nameEn: trimmedEn,
        nameTa: trimmedTa,
        botanicalName: botanicalName.trim() || undefined,
        category,
        season,
        durationDaysMin: Number(durationMin),
        durationDaysMax: Number(durationMax),
        waterRequirementMm: Number(waterReq),
        tempMinC: Number(tempMin),
        tempMaxC: Number(tempMax),
        rainfallMinMm: Number(rainMin),
        rainfallMaxMm: Number(rainMax),
        phMin: Number(phMin),
        phMax: Number(phMax),
        suitableSoilTypes: selectedSoils,
        expectedYieldPerAcre: Number(expectedYield),
        varieties: validVarieties,
      };

      await apiRequest("/crops", {
        method: "POST",
        body: payload,
      });

      setSuccess(`Crop "${trimmedEn}" successfully registered! Redirecting to encyclopedia...`);
      setTimeout(() => {
        router.push("/crops");
      }, 1500);
    } catch (err: any) {
      setError(err?.message || "Failed to add crop species. Ensure crop name is unique.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-5xl mx-auto pb-20">
        {/* Back Link & Header */}
        <div className="pb-4 border-b border-[var(--border)]">
          <Link
            href="/crops"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#168653] dark:text-[#00F5A0] hover:underline mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Crop Encyclopedia
          </Link>
          <h1 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] tracking-tight flex items-center gap-2.5">
            <span className="p-2.5 rounded-2xl bg-[#168653]/15 text-[#168653] dark:text-[#00F5A0]">
              <Sprout className="w-6 h-6" />
            </span>
            Register New Crop Variety
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Add new crops, Package of Practices, regional soil preferences, and cultivar yield benchmarks.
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
          {/* Card 1: Crop Name & Classification */}
          <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-[var(--border)]">
              <Layers className="w-4 h-4 text-[#168653]" />
              1. Crop Identity & Classification
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                  Crop Name (English) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Paddy, Groundnut, Black Gram"
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                  Crop Name (Tamil) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. நெல், நிலக்கடலை, உளுந்து"
                  value={nameTa}
                  onChange={(e) => setNameTa(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-medium text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                  Botanical Name (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Oryza sativa"
                  value={botanicalName}
                  onChange={(e) => setBotanicalName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-medium italic text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-semibold text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653]"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                  Season
                </label>
                <select
                  value={season}
                  onChange={(e) => setSeason(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-semibold text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653]"
                >
                  {SEASONS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                  Expected Yield per Acre (Quintals)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={expectedYield}
                  onChange={(e) => setExpectedYield(parseFloat(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-semibold text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653]"
                />
              </div>
            </div>
          </div>

          {/* Card 2: Agronomic Growing Requirements */}
          <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-2 pb-2 border-b border-[var(--border)]">
              <FlaskConical className="w-4 h-4 text-[#168653]" />
              2. Growth Cycle & Growing Requirements
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                  Min Duration (Days)
                </label>
                <input
                  type="number"
                  value={durationMin}
                  onChange={(e) => setDurationMin(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-medium text-[var(--text-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                  Max Duration (Days)
                </label>
                <input
                  type="number"
                  value={durationMax}
                  onChange={(e) => setDurationMax(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-medium text-[var(--text-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1 flex items-center gap-1">
                  <Droplets className="w-3.5 h-3.5 text-[#0EA5E9]" />
                  Water Requirement (mm)
                </label>
                <input
                  type="number"
                  value={waterReq}
                  onChange={(e) => setWaterReq(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-medium text-[var(--text-primary)]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-primary)] mb-1 flex items-center gap-1">
                  <Scale className="w-3.5 h-3.5 text-[#168653]" />
                  Soil pH Range
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    step="0.1"
                    value={phMin}
                    onChange={(e) => setPhMin(parseFloat(e.target.value) || 0)}
                    className="w-1/2 px-2.5 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-medium text-[var(--text-primary)]"
                  />
                  <span>-</span>
                  <input
                    type="number"
                    step="0.1"
                    value={phMax}
                    onChange={(e) => setPhMax(parseFloat(e.target.value) || 0)}
                    className="w-1/2 px-2.5 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-medium text-[var(--text-primary)]"
                  />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--border)]">
              <label className="block text-xs font-bold text-[var(--text-primary)] mb-2">
                Suitable Soil Types
              </label>
              <div className="flex flex-wrap gap-2">
                {SOIL_OPTIONS.map((soil) => {
                  const isSelected = selectedSoils.includes(soil);
                  return (
                    <button
                      key={soil}
                      type="button"
                      onClick={() => toggleSoil(soil)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                        isSelected
                          ? "bg-[#168653] text-white border-[#00F5A0] shadow-sm"
                          : "bg-white dark:bg-[#101A15] text-[var(--text-secondary)] border-[var(--border)] hover:border-[#168653]"
                      }`}
                    >
                      {isSelected ? "✓ " : "+ "}
                      {soil}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Card 3: Varieties */}
          <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
              <h2 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#00F5A0]" />
                3. Cultivar Varieties
              </h2>
              <button
                type="button"
                onClick={addVariety}
                className="px-3 py-1.5 rounded-xl bg-[#168653]/15 text-[#168653] dark:text-[#00F5A0] text-xs font-bold hover:bg-[#168653]/25 transition-all flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Variety
              </button>
            </div>

            <div className="space-y-3">
              {varieties.map((v, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
                >
                  <div className="sm:col-span-6">
                    <label className="block text-[10px] font-bold text-[var(--text-secondary)] uppercase mb-1">
                      Variety Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. CR 1009, CO 51, ADT 43"
                      value={v.name}
                      onChange={(e) => handleVarietyChange(idx, "name", e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-semibold text-[var(--text-primary)]"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-[10px] font-bold text-[var(--text-secondary)] uppercase mb-1">
                      Duration (Days)
                    </label>
                    <input
                      type="number"
                      value={v.durationDays || durationMin}
                      onChange={(e) => handleVarietyChange(idx, "durationDays", parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs text-[var(--text-primary)]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[10px] font-bold text-[var(--text-secondary)] uppercase mb-1">
                      Yield (Qtl/Acre)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={v.yieldPerAcre || expectedYield}
                      onChange={(e) => handleVarietyChange(idx, "yieldPerAcre", parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs text-[var(--text-primary)]"
                    />
                  </div>

                  <div className="sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => removeVariety(idx)}
                      disabled={varieties.length <= 1}
                      title="Remove Variety"
                      className="p-2 rounded-lg text-red-500 hover:bg-red-500/10 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--border)]">
            <Link
              href="/crops"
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
              <span>{submitting ? "Adding Crop..." : "Save Crop Variety"}</span>
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}

