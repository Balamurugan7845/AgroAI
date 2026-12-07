"use client";

import React, { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { api } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import {
  Droplets,
  Activity,
  Sliders,
  Plus,
  Trash2,
  CloudRain,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

interface IrrigationAdvisoryResponse {
  farm: { id: string; name: string; district: string; totalArea: number } | null;
  inputs: {
    crop: string;
    stage: string;
    areaAcres: number;
    irrigationMethod: string;
    soilMoisturePct: number;
    tempMaxC: number;
    tempMinC: number;
    rainfallExpectedMm: number;
  };
  metrics: {
    et0MmPerDay: number;
    kc: number;
    netEtcMmPerDay: number;
    grossWaterMmPerDay: number;
    dailyWaterLitersPerAcre: number;
    totalDailyWaterLiters: number;
    waterSavingsVsFloodPct: number;
    dailySavingsLiters: number;
    moistureThresholdPct: number;
  };
  advisory: {
    urgency: "URGENT" | "SKIP_RAIN" | "OPTIMAL";
    title: string;
    detail: string;
  };
}

interface IrrigationRecordItem {
  id: string;
  farmId: string;
  farmName?: string;
  irrigationDate: string;
  waterVolumeLitres: number;
  durationHours: number;
  method: string;
  soilMoistureBefore?: number | null;
  soilMoistureAfter?: number | null;
  notes?: string | null;
}

interface FarmOption {
  id: string;
  name: string;
  totalArea: number;
}

export default function WaterManagementPage() {
  const { user, token, isLoading: authLoading } = useAuth();

  const [crop, setCrop] = useState("paddy");
  const [stage, setStage] = useState("mid_season");
  const [areaAcres, setAreaAcres] = useState(2.5);
  const [soilMoisture, setSoilMoisture] = useState(28);
  const [irrigationMethod, setIrrigationMethod] = useState("awd");

  const [advisory, setAdvisory] = useState<IrrigationAdvisoryResponse | null>(null);
  const [loadingAdvisory, setLoadingAdvisory] = useState(false);

  const [farms, setFarms] = useState<FarmOption[]>([]);
  const [selectedFarmId, setSelectedFarmId] = useState("");
  const [records, setRecords] = useState<IrrigationRecordItem[]>([]);

  // Log form state
  const [volumeLitres, setVolumeLitres] = useState("15000");
  const [durationHours, setDurationHours] = useState("1.5");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formMessage, setFormMessage] = useState<string | null>(null);

  useEffect(() => {
    const fetchAdvisory = async () => {
      setLoadingAdvisory(true);
      try {
        const qs = new URLSearchParams({
          crop,
          stage,
          areaAcres: String(areaAcres || 1),
          irrigationMethod,
          soilMoisturePct: String(soilMoisture),
          ...(selectedFarmId ? { farmId: selectedFarmId } : {}),
        });
        const data = await api.get<IrrigationAdvisoryResponse>(`/irrigation/advisory?${qs.toString()}`);
        setAdvisory(data);
      } catch (err) {
        console.warn("Failed to load irrigation advisory:", err);
      } finally {
        setLoadingAdvisory(false);
      }
    };
    fetchAdvisory();
  }, [crop, stage, areaAcres, irrigationMethod, soilMoisture, selectedFarmId]);

  const loadUserIrrigationData = async () => {
    if (!token) return;
    try {
      const [farmList, recordList] = await Promise.all([
        api.get<FarmOption[]>("/farms").catch(() => []),
        api.get<IrrigationRecordItem[]>("/irrigation/records").catch(() => []),
      ]);
      if (Array.isArray(farmList) && farmList.length > 0) {
        setFarms(farmList);
        if (!selectedFarmId) {
          setSelectedFarmId(farmList[0].id);
          if (farmList[0].totalArea > 0) setAreaAcres(farmList[0].totalArea);
        }
      }
      if (Array.isArray(recordList)) {
        setRecords(recordList);
      }
    } catch (err) {
      console.warn("Failed to load user irrigation records:", err);
    }
  };

  useEffect(() => {
    if (!authLoading && user && token) {
      loadUserIrrigationData();
    }
  }, [authLoading, user, token]);

  const handleLogIrrigation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFarmId || !token) return;
    setSubmitting(true);
    setFormMessage(null);
    try {
      await api.post("/irrigation/records", {
        farmId: selectedFarmId,
        waterVolumeLitres: Number(volumeLitres),
        durationHours: Number(durationHours),
        method: irrigationMethod.toUpperCase(),
        soilMoistureBefore: soilMoisture,
        notes: notes.trim() || undefined,
      });
      setNotes("");
      setFormMessage("Irrigation event logged successfully.");
      await loadUserIrrigationData();
    } catch (err: any) {
      setFormMessage(err?.message || "Failed to log irrigation event.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteRecord = async (id: string) => {
    if (!token) return;
    try {
      await api.delete(`/irrigation/records/${id}`);
      setRecords((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      console.warn("Delete irrigation record failed:", err);
    }
  };

  const metrics = advisory?.metrics;
  const urgency = advisory?.advisory.urgency ?? "OPTIMAL";

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-8">
        {/* Header */}
        <div className="pb-4 border-b border-[#E3EAE2] dark:border-[#304438]">
          <h1 className="text-xl font-bold text-[#18251D] dark:text-[#F2F6F1] flex items-center gap-2">
            <span className="p-2 rounded-xl bg-[#168653]/10 dark:bg-[#168653]/20 text-[#168653]">
              <Droplets className="w-5 h-5 text-[#3B82F6]" />
            </span>
            Precision Irrigation &amp; ETc Water Advisory
          </h1>
          <p className="text-xs text-[#66746A] dark:text-[#A7B5AA] mt-1">
            Live FAO-56 evapotranspiration (ET0 / ETc) calculation, Alternate Wetting &amp; Drying (AWD) scheduling, and farm irrigation ledger.
          </p>
        </div>

        {/* Interactive Parameters */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#19271F] border border-[#E3EAE2] dark:border-[#304438]">
          <h2 className="text-sm font-bold text-[#18251D] dark:text-[#F2F6F1] flex items-center gap-2 mb-4">
            <Sliders className="w-4 h-4 text-[#168653]" />
            Field &amp; Crop Water Parameters
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-[#66746A] dark:text-[#A7B5AA] mb-1">Crop</label>
              <select
                value={crop}
                onChange={(e) => setCrop(e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-xs bg-[#F7FAF6] dark:bg-[#101A14] border border-[#E3EAE2] dark:border-[#304438]"
              >
                <option value="paddy">Paddy (Rice)</option>
                <option value="cotton">Cotton</option>
                <option value="groundnut">Groundnut</option>
                <option value="maize">Maize</option>
                <option value="sugarcane">Sugarcane</option>
                <option value="tomato">Tomato</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#66746A] dark:text-[#A7B5AA] mb-1">Growth Stage</label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-xs bg-[#F7FAF6] dark:bg-[#101A14] border border-[#E3EAE2] dark:border-[#304438]"
              >
                <option value="initial">Initial / Nursery</option>
                <option value="vegetative">Vegetative / Tillering</option>
                <option value="mid_season">Mid-Season / Flowering</option>
                <option value="late_season">Late Season / Grain Fill</option>
                <option value="harvest">Harvest Maturity</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#66746A] dark:text-[#A7B5AA] mb-1">Irrigation Method</label>
              <select
                value={irrigationMethod}
                onChange={(e) => setIrrigationMethod(e.target.value)}
                className="w-full px-3 py-2 rounded-xl text-xs bg-[#F7FAF6] dark:bg-[#101A14] border border-[#E3EAE2] dark:border-[#304438]"
              >
                <option value="drip">Drip Lateral (90% eff.)</option>
                <option value="sprinkler">Sprinkler (78% eff.)</option>
                <option value="awd">AWD Rice Canal (75% eff.)</option>
                <option value="flood">Conventional Flood (50% eff.)</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#66746A] dark:text-[#A7B5AA] mb-1">Area (Acres)</label>
              <input
                type="number"
                min={0.1}
                step={0.1}
                value={areaAcres}
                onChange={(e) => setAreaAcres(Math.max(0.1, Number(e.target.value) || 0.1))}
                className="w-full px-3 py-2 rounded-xl text-xs bg-[#F7FAF6] dark:bg-[#101A14] border border-[#E3EAE2] dark:border-[#304438]"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#66746A] dark:text-[#A7B5AA] mb-1">
                Soil Moisture ({soilMoisture}%)
              </label>
              <input
                type="range"
                min={5}
                max={80}
                value={soilMoisture}
                onChange={(e) => setSoilMoisture(Number(e.target.value))}
                className="w-full accent-[#168653] mt-2"
              />
            </div>
          </div>
        </div>

        {/* Live FAO-56 Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-white dark:bg-[#19271F] border border-[#E3EAE2] dark:border-[#304438]">
            <div className="text-[11px] text-[#66746A] dark:text-[#A7B5AA]">Crop Evapotranspiration (ETc)</div>
            <div className="text-xl font-bold text-[#18251D] dark:text-[#F2F6F1] mt-1">
              {loadingAdvisory ? "..." : `${metrics?.netEtcMmPerDay ?? "--"} mm / day`}
            </div>
            <div className="text-[10px] text-[#3B82F6] font-semibold mt-0.5">
              ET0: {metrics?.et0MmPerDay ?? "--"} mm • Kc: {metrics?.kc ?? "--"}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-[#19271F] border border-[#E3EAE2] dark:border-[#304438]">
            <div className="text-[11px] text-[#66746A] dark:text-[#A7B5AA]">Soil Moisture Status</div>
            <div
              className={`text-xl font-bold mt-1 ${
                soilMoisture < (metrics?.moistureThresholdPct ?? 30) ? "text-[#DC5555]" : "text-[#168653]"
              }`}
            >
              {soilMoisture}% {soilMoisture < (metrics?.moistureThresholdPct ?? 30) ? "(Deficit)" : "(Adequate)"}
            </div>
            <div className="text-[10px] text-[#66746A] dark:text-[#A7B5AA] font-semibold mt-0.5">
              Trigger Threshold: &lt; {metrics?.moistureThresholdPct ?? 30}%
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-[#19271F] border border-[#E3EAE2] dark:border-[#304438]">
            <div className="text-[11px] text-[#66746A] dark:text-[#A7B5AA]">Gross Daily Water Demand</div>
            <div className="text-xl font-bold text-[#18251D] dark:text-[#F2F6F1] mt-1">
              {metrics ? `${metrics.totalDailyWaterLiters.toLocaleString()} L` : "--"}
            </div>
            <div className="text-[10px] text-[#66746A] dark:text-[#A7B5AA] mt-0.5">
              {metrics ? `${metrics.dailyWaterLitersPerAcre.toLocaleString()} L / acre` : ""}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-[#19271F] border border-[#E3EAE2] dark:border-[#304438]">
            <div className="text-[11px] text-[#66746A] dark:text-[#A7B5AA]">Savings vs Flood Irrigation</div>
            <div className="text-xl font-bold text-[#168653] mt-1">
              {metrics ? `${metrics.waterSavingsVsFloodPct}%` : "--"}
            </div>
            <div className="text-[10px] text-[#168653] font-semibold mt-0.5">
              {metrics ? `Saves ${metrics.dailySavingsLiters.toLocaleString()} L / day` : ""}
            </div>
          </div>
        </div>

        {/* Action Prescription */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#19271F] border border-[#E3EAE2] dark:border-[#304438] space-y-4">
          <h2 className="text-sm font-bold text-[#18251D] dark:text-[#F2F6F1] flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#168653]" />
            Algorithmic Water Prescription
          </h2>

          <div
            className={`p-4 rounded-xl border space-y-2 ${
              urgency === "URGENT"
                ? "bg-[#3B82F6]/10 border-[#3B82F6]/25"
                : urgency === "SKIP_RAIN"
                ? "bg-amber-500/10 border-amber-500/25"
                : "bg-[#168653]/10 border-[#168653]/25"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold flex items-center gap-1.5">
                {urgency === "URGENT" && <AlertTriangle className="w-3.5 h-3.5 text-[#3B82F6]" />}
                {urgency === "SKIP_RAIN" && <CloudRain className="w-3.5 h-3.5 text-amber-500" />}
                {urgency === "OPTIMAL" && <CheckCircle2 className="w-3.5 h-3.5 text-[#168653]" />}
                {advisory?.advisory.title || "Computing advisory..."}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-[#18251D] text-white text-[10px] font-bold">
                {urgency}
              </span>
            </div>
            <p className="text-xs text-[#18251D] dark:text-[#F2F6F1]">
              {advisory?.advisory.detail || "Fetching district weather and FAO-56 ETc model..."}
            </p>
          </div>
        </div>

        {/* Irrigation Log & History (Authenticated Users) */}
        {user && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form
              onSubmit={handleLogIrrigation}
              className="p-5 rounded-2xl bg-white dark:bg-[#19271F] border border-[#E3EAE2] dark:border-[#304438] space-y-3"
            >
              <h3 className="text-sm font-bold text-[#18251D] dark:text-[#F2F6F1] flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#168653]" />
                Log Irrigation Event
              </h3>
              {farms.length > 0 && (
                <div>
                  <label className="block text-[11px] text-[#66746A] mb-1">Farm</label>
                  <select
                    value={selectedFarmId}
                    onChange={(e) => setSelectedFarmId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-xs bg-[#F7FAF6] dark:bg-[#101A14] border border-[#E3EAE2] dark:border-[#304438]"
                  >
                    {farms.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name} ({f.totalArea} ac)
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-[#66746A] mb-1">Volume (Litres)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={volumeLitres}
                    onChange={(e) => setVolumeLitres(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-xs bg-[#F7FAF6] dark:bg-[#101A14] border border-[#E3EAE2] dark:border-[#304438]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#66746A] mb-1">Duration (Hours)</label>
                  <input
                    type="number"
                    required
                    min={0.1}
                    step={0.1}
                    value={durationHours}
                    onChange={(e) => setDurationHours(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl text-xs bg-[#F7FAF6] dark:bg-[#101A14] border border-[#E3EAE2] dark:border-[#304438]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] text-[#66746A] mb-1">Notes</label>
                <input
                  type="text"
                  placeholder="e.g. Borewell pump run on Plot 1"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl text-xs bg-[#F7FAF6] dark:bg-[#101A14] border border-[#E3EAE2] dark:border-[#304438]"
                />
              </div>
              <button
                type="submit"
                disabled={submitting || !selectedFarmId}
                className="w-full py-2.5 rounded-xl bg-[#168653] hover:bg-[#126f44] text-white text-xs font-bold disabled:opacity-50"
              >
                {submitting ? "Saving..." : "Save Irrigation Record"}
              </button>
              {formMessage && <p className="text-[11px] text-[#168653] font-medium">{formMessage}</p>}
            </form>

            <div className="lg:col-span-2 p-5 rounded-2xl bg-white dark:bg-[#19271F] border border-[#E3EAE2] dark:border-[#304438]">
              <h3 className="text-sm font-bold text-[#18251D] dark:text-[#F2F6F1] mb-3">
                Recent Irrigation History ({records.length})
              </h3>
              {records.length === 0 ? (
                <p className="text-xs text-[#66746A] dark:text-[#A7B5AA]">
                  No irrigation events recorded yet. Log your first irrigation run on the left.
                </p>
              ) : (
                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {records.map((rec) => (
                    <div
                      key={rec.id}
                      className="flex items-center justify-between p-3 rounded-xl bg-[#F7FAF6] dark:bg-[#101A14] border border-[#E3EAE2] dark:border-[#304438]"
                    >
                      <div>
                        <div className="text-xs font-bold text-[#18251D] dark:text-[#F2F6F1]">
                          {rec.waterVolumeLitres.toLocaleString()} L • {rec.durationHours} hrs ({rec.method})
                        </div>
                        <div className="text-[11px] text-[#66746A] dark:text-[#A7B5AA]">
                          {new Date(rec.irrigationDate).toLocaleDateString()} • {rec.farmName || "Farm"}
                          {rec.notes ? ` — ${rec.notes}` : ""}
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteRecord(rec.id)}
                        className="p-1.5 text-[#66746A] hover:text-red-500"
                        title="Delete record"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
