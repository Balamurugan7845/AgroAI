"use client";

import React, { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { api } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import {
  CalendarDays,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Warehouse,
  Sprout,
  Plus,
  Trash2,
} from "lucide-react";

interface HarvestRecordItem {
  id: string;
  farmId: string;
  farmName?: string;
  harvestDate: string;
  cropName: string;
  yieldKg: number;
  marketPricePerKg?: number | null;
  totalRevenueInr?: number | null;
  qualityGrade?: string | null;
  buyerName?: string | null;
}

interface FarmOption {
  id: string;
  name: string;
  totalArea: number;
}

export default function HarvestPlanningPage() {
  const { user, token, isLoading: authLoading } = useAuth();
  const [selectedCrop, setSelectedCrop] = useState("Kuruvai Ponni Paddy");
  const [plotArea, setPlotArea] = useState(5.5);
  const [expectedYieldPerAcre, setExpectedYieldPerAcre] = useState(26); // quintals
  const [targetMandiRate, setTargetMandiRate] = useState(2450); // INR/quintal

  const [farms, setFarms] = useState<FarmOption[]>([]);
  const [selectedFarmId, setSelectedFarmId] = useState("");
  const [records, setRecords] = useState<HarvestRecordItem[]>([]);
  const [qualityGrade, setQualityGrade] = useState("Grade A");
  const [buyerName, setBuyerName] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const loadHarvestData = async () => {
    if (!token) return;
    try {
      const [farmList, harvestList] = await Promise.all([
        api.get<FarmOption[]>("/farms").catch(() => []),
        api.get<HarvestRecordItem[]>("/harvest").catch(() => []),
      ]);
      if (Array.isArray(farmList) && farmList.length > 0) {
        setFarms(farmList);
        if (!selectedFarmId) setSelectedFarmId(farmList[0].id);
      }
      if (Array.isArray(harvestList)) {
        setRecords(harvestList);
      }
    } catch (err) {
      console.warn("Failed to load harvest records:", err);
    }
  };

  useEffect(() => {
    if (!authLoading && user && token) {
      loadHarvestData();
    }
  }, [authLoading, user, token]);

  const handleSaveHarvest = async () => {
    if (!selectedFarmId || !token) return;
    setSaving(true);
    setSaveMessage(null);
    try {
      await api.post("/harvest", {
        farmId: selectedFarmId,
        cropName: selectedCrop,
        yieldKg: Math.round(plotArea * expectedYieldPerAcre * 100),
        marketPricePerKg: Number((targetMandiRate / 100).toFixed(2)),
        qualityGrade,
        buyerName: buyerName.trim() || undefined,
      });
      setBuyerName("");
      setSaveMessage("Harvest record saved to your farm ledger.");
      await loadHarvestData();
    } catch (err: any) {
      setSaveMessage(err?.message || "Failed to save harvest record.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteHarvest = async (id: string) => {
    if (!token) return;
    try {
      await api.delete(`/harvest/${id}`);
      setRecords((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      console.warn("Failed to delete harvest record:", err);
    }
  };

  const totalYieldQuintals = Number((plotArea * expectedYieldPerAcre).toFixed(1));
  const grossRevenue = Math.round(totalYieldQuintals * targetMandiRate);
  const estimatedLabourCost = Math.round(plotArea * 4500); // INR 4,500/acre harvesting & bundling
  const estimatedTransportCost = Math.round(totalYieldQuintals * 35); // INR 35/quintal
  const estimatedStorageFee = Math.round(totalYieldQuintals * 20); // TNCSC / PACCS godown fee
  const netHarvestRevenue = grossRevenue - estimatedLabourCost - estimatedTransportCost - estimatedStorageFee;

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-16">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-[var(--border)]">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#168653]/15 text-[#168653] border border-[#168653]/25 mb-2">
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Harvest Season Planning 2026</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-[var(--text-primary)]">
              Harvest Scheduling &amp; Logistics Planner
            </h1>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Calibrate expected harvest dates, labor schedules, moisture drying targets, and APMC mandi logistics.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-xl bg-[#D6A84B]/15 border border-[#D6A84B]/30 text-[#D6A84B] text-xs font-bold flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              Target Window: Oct 18 - Oct 25
            </span>
          </div>
        </div>

        {/* Top 4 KPI Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
            <div className="text-xs font-semibold text-[var(--text-secondary)]">Total Estimated Harvest</div>
            <div className="text-2xl font-black text-[var(--text-primary)] mt-1">
              {totalYieldQuintals} <span className="text-sm font-semibold text-[var(--text-secondary)]">Quintals</span>
            </div>
            <div className="text-[10px] text-[#168653] font-bold mt-1">
              ~{(totalYieldQuintals * 100).toLocaleString()} kg across {plotArea} acres
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
            <div className="text-xs font-semibold text-[var(--text-secondary)]">Projected Gross Realization</div>
            <div className="text-2xl font-black text-[#168653] mt-1">
              ₹{grossRevenue.toLocaleString()}
            </div>
            <div className="text-[10px] text-[var(--text-secondary)] mt-1">
              Based on ₹{targetMandiRate}/qtl modal price
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
            <div className="text-xs font-semibold text-[var(--text-secondary)]">Labour &amp; Machine Needs</div>
            <div className="text-2xl font-black text-[var(--text-primary)] mt-1">
              1 Harvester <span className="text-xs font-medium text-[var(--text-secondary)]">+ 6 Labourers</span>
            </div>
            <div className="text-[10px] text-[var(--text-secondary)] mt-1">
              Est. Cost: ₹{estimatedLabourCost.toLocaleString()}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
            <div className="text-xs font-semibold text-[var(--text-secondary)]">Net Harvest Margin</div>
            <div className="text-2xl font-black text-[#123B2A] dark:text-[#86B94A] mt-1">
              ₹{netHarvestRevenue.toLocaleString()}
            </div>
            <div className="text-[10px] text-[#168653] font-bold mt-1">
              {((netHarvestRevenue / grossRevenue) * 100).toFixed(1)}% Realization Margin
            </div>
          </div>
        </div>

        {/* Harvest Logistics Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Form: Field Parameters */}
          <div className="lg:col-span-2 p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
              <h2 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                <Sprout className="w-4 h-4 text-[#168653]" />
                <span>Harvest Plot Parameters</span>
              </h2>
              <span className="text-xs text-[var(--text-secondary)]">Samba / Thaladi Cycle</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold mb-1 text-[var(--text-primary)]">Crop &amp; Variety</label>
                <select
                  value={selectedCrop}
                  onChange={(e) => setSelectedCrop(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text-primary)]"
                >
                  <option value="Kuruvai Ponni Paddy">Kuruvai Ponni Paddy (CR 1009 Sub 1)</option>
                  <option value="BPT 5204 (Samba Mahsuri)">BPT 5204 (Samba Mahsuri)</option>
                  <option value="MCU-5 Cotton">MCU-5 Cotton</option>
                  <option value="VRI 8 Groundnut">VRI 8 Groundnut</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1 text-[var(--text-primary)]">Plot Land Area (Acres)</label>
                <input
                  type="number"
                  step="0.5"
                  value={plotArea}
                  onChange={(e) => setPlotArea(parseFloat(e.target.value) || 1)}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text-primary)]"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1 text-[var(--text-primary)]">Expected Yield (Quintals/Acre)</label>
                <input
                  type="number"
                  value={expectedYieldPerAcre}
                  onChange={(e) => setExpectedYieldPerAcre(parseFloat(e.target.value) || 1)}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text-primary)]"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1 text-[var(--text-primary)]">Target Mandi Selling Price (₹/Quintal)</label>
                <input
                  type="number"
                  value={targetMandiRate}
                  onChange={(e) => setTargetMandiRate(parseFloat(e.target.value) || 1)}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text-primary)]"
                />
              </div>
            </div>

            {/* Stage Timeline */}
            <div className="pt-4 border-t border-[var(--border)]">
              <h3 className="text-xs font-bold text-[var(--text-primary)] mb-3">Pre-Harvest Readiness Protocol</h3>
              <div className="space-y-3">
                {[
                  { step: "1. Stop Irrigation (10 Days Before Harvest)", status: "Active Today", desc: "Allow field soil to harden for combine harvester track movement without soil compaction.", color: "text-[#168653]" },
                  { step: "2. Moisture Content Check (Target: 18-20% at cutting)", status: "Pending", desc: "Use handheld digital moisture meter on 10 random panicles. Grain should feel firm with fingernail indent.", color: "text-[var(--text-secondary)]" },
                  { step: "3. Post-Harvest Threshing & Sun Drying (Target: < 14% for storage)", status: "Scheduled", desc: "Sun-dry on tarpaulin for 2 sunny days to reach safe storage threshold against fungal Aspergillus.", color: "text-[var(--text-secondary)]" },
                  { step: "4. Regulated Mandi Transport / Direct Procurement Center (DPC)", status: "Logistics Ready", desc: "Book tractor trolley dispatch to nearest TNCSC DPC in Kumbakonam.", color: "text-[var(--text-secondary)]" },
                ].map((item, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-[var(--surface-muted)]/60 border border-[var(--border)] flex items-start gap-3">
                    <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${item.color}`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[var(--text-primary)]">{item.step}</span>
                        <span className="text-[10px] font-semibold text-[#168653]">{item.status}</span>
                      </div>
                      <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Warehouse & Transport Directory */}
          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)] flex items-center gap-1.5">
                <Warehouse className="w-4 h-4 text-[#168653]" />
                <span>Authorized Storage &amp; DPC Hubs</span>
              </h3>

              <div className="space-y-2.5 text-xs">
                <div className="p-3 rounded-xl bg-[var(--surface-muted)]/50 border border-[var(--border)]">
                  <div className="font-bold text-[var(--text-primary)]">Kumbakonam PACCS Godown</div>
                  <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">Capacity: 2,500 MT &bull; Distance: 4.2 km</div>
                  <div className="text-[10px] text-[#168653] font-semibold mt-1">Free for PM-KISAN holders (15 days)</div>
                </div>

                <div className="p-3 rounded-xl bg-[var(--surface-muted)]/50 border border-[var(--border)]">
                  <div className="font-bold text-[var(--text-primary)]">TNCSC Direct Procurement Center</div>
                  <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">Grade A Paddy MSP: ₹2,450/qtl + ₹130 Bonus</div>
                  <div className="text-[10px] text-[#D6A84B] font-semibold mt-1">Direct Bank Transfer (DBT) in 48 hrs</div>
                </div>

                <div className="p-3 rounded-xl bg-[var(--surface-muted)]/50 border border-[var(--border)]">
                  <div className="font-bold text-[var(--text-primary)]">Thanjavur Central Warehouse (CWC)</div>
                  <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">e-NWR Electronic Negotiable Receipts</div>
                  <div className="text-[10px] text-[#3B82F6] font-semibold mt-1">7% Pledge Loan facility available</div>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#168653]/10 border border-[#168653]/25 text-xs space-y-2">
              <div className="font-bold text-[#123B2A] dark:text-[#86B94A] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#168653]" />
                <span>Official Tamil Nadu MSP Guarantee</span>
              </div>
              <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">
                Tamil Nadu Civil Supplies Corporation offers state bonus over Central MSP for Common &amp; Grade A Paddy.
              </p>
            </div>
          </div>
        </div>

        {/* Recorded Harvest Ledger (Authenticated) */}
        {user && (
          <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-[var(--border)]">
              <div>
                <h2 className="text-sm font-bold text-[var(--text-primary)]">Recorded Farm Harvests ({records.length})</h2>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  Save your current harvest estimate above directly to your farm ledger.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {farms.length > 0 && (
                  <select
                    value={selectedFarmId}
                    onChange={(e) => setSelectedFarmId(e.target.value)}
                    className="px-3 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--border)]"
                  >
                    {farms.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                )}
                <input
                  type="text"
                  placeholder="Grade (e.g. Grade A)"
                  value={qualityGrade}
                  onChange={(e) => setQualityGrade(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] w-32"
                />
                <input
                  type="text"
                  placeholder="Buyer / DPC"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] w-36"
                />
                <button
                  onClick={handleSaveHarvest}
                  disabled={saving || !selectedFarmId}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#168653] hover:bg-[#126f44] text-white font-bold disabled:opacity-50"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {saving ? "Saving..." : "Log Harvest"}
                </button>
              </div>
            </div>

            {saveMessage && <p className="text-xs text-[#168653] font-medium">{saveMessage}</p>}

            {records.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)]">No harvest records logged yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {records.map((rec) => (
                  <div
                    key={rec.id}
                    className="flex items-center justify-between p-3.5 rounded-xl bg-[var(--surface-muted)]/50 border border-[var(--border)]"
                  >
                    <div>
                      <div className="text-xs font-bold text-[var(--text-primary)]">
                        {rec.cropName} — {rec.yieldKg.toLocaleString()} kg
                        {rec.qualityGrade ? ` (${rec.qualityGrade})` : ""}
                      </div>
                      <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                        {new Date(rec.harvestDate).toLocaleDateString()} • {rec.farmName || "Farm"}
                        {rec.totalRevenueInr ? ` • ₹${rec.totalRevenueInr.toLocaleString()}` : ""}
                        {rec.buyerName ? ` • ${rec.buyerName}` : ""}
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteHarvest(rec.id)}
                      className="p-1.5 text-[var(--text-secondary)] hover:text-red-500"
                      title="Delete harvest record"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
