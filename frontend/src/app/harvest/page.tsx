"use client";

import React, { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  CalendarDays,
  LineChart,
  Boxes,
  Truck,
  Users,
  IndianRupee,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowRight,
  TrendingUp,
  Warehouse,
  Sprout
} from "lucide-react";

export default function HarvestPlanningPage() {
  const [selectedCrop, setSelectedCrop] = useState("Kuruvai Ponni Paddy");
  const [plotArea, setPlotArea] = useState(5.5);
  const [expectedYieldPerAcre, setExpectedYieldPerAcre] = useState(26); // quintals
  const [targetMandiRate, setTargetMandiRate] = useState(2450); // INR/quintal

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
      </div>
    </DashboardLayout>
  );
}
