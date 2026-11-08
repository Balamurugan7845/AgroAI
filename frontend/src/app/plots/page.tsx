"use client";

import React, { useState } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Layers, Plus, MapPin, Sprout, CheckCircle2, Sliders } from "lucide-react";

export default function PlotsPage() {
  const [plots, setPlots] = useState([
    {
      id: "plot-1",
      farmName: "Cauvery Green Heritage Farm",
      name: "Plot 1 - North Canal Side",
      areaAcre: 3.0,
      soilType: "Clay Loam (Alluvial)",
      currentCrop: "Paddy (CR 1009 Sub 1)",
      sowingDate: "15 Aug 2026",
      expectedHarvest: "20 Dec 2026",
      irrigation: "Canal Gravity Flow + Drip",
      healthStatus: "Optimal Growth (Tillering)",
    },
    {
      id: "plot-2",
      farmName: "Cauvery Green Heritage Farm",
      name: "Plot 2 - South Borewell Garden",
      areaAcre: 2.5,
      soilType: "Sandy Loam",
      currentCrop: "Groundnut (VRI 8)",
      sowingDate: "01 Sep 2026",
      expectedHarvest: "25 Dec 2026",
      irrigation: "Drip Lateral System",
      healthStatus: "Flowering & Peg Initiation",
    },
  ]);

  const [showModal, setShowModal] = useState(false);
  const [newPlotName, setNewPlotName] = useState("");
  const [newPlotArea, setNewPlotArea] = useState("1.5");
  const [newSoilType, setNewSoilType] = useState("Clay Loam");

  const handleAddPlot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlotName) return;

    setPlots([
      ...plots,
      {
        id: `plot-${Date.now()}`,
        farmName: "Cauvery Green Heritage Farm",
        name: newPlotName,
        areaAcre: parseFloat(newPlotArea),
        soilType: newSoilType,
        currentCrop: "Fallow / Preparation",
        sowingDate: "Pending",
        expectedHarvest: "Pending",
        irrigation: "Drip Irrigation",
        healthStatus: "Field Ready",
      },
    ]);

    setNewPlotName("");
    setShowModal(false);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-16">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-[#E3EAE2] dark:border-[#304438]">
          <div>
            <h1 className="text-xl font-bold text-[#18251D] dark:text-[#F2F6F1] flex items-center gap-2">
              <span className="p-2 rounded-xl bg-[#168653]/10 dark:bg-[#168653]/20 text-[#168653]">
                <Layers className="w-5 h-5" />
              </span>
              Farm Plots & Parcels
            </h1>
            <p className="text-xs text-[#66746A] dark:text-[#A7B5AA] mt-1">
              Precision plot-level crop tracking, soil differences, and localized irrigation control.
            </p>
          </div>

          <Link
            href="/plots/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#168653] to-[#00F5A0] text-slate-950 text-xs font-black shadow-md hover:opacity-95 transition-all cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" /> Add New Plot
          </Link>
        </div>

        {/* Plots Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {plots.map((plot) => (
            <div
              key={plot.id}
              className="p-5 rounded-2xl bg-white dark:bg-[#19271F] border border-[#E3EAE2] dark:border-[#304438] shadow-xs space-y-4 hover:border-[#86B94A] transition-all"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-sm font-bold text-[#18251D] dark:text-[#F2F6F1]">{plot.name}</h3>
                  <div className="text-[11px] text-[#66746A] dark:text-[#A7B5AA] flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 text-[#168653]" /> {plot.farmName}
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#168653]/15 text-[#168653] text-[10px] font-bold">
                  {plot.areaAcre} Acres
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs bg-[#F7F9F5] dark:bg-[#101A15] p-3 rounded-xl border border-[#E3EAE2] dark:border-[#304438]">
                <div>
                  <span className="text-[10px] text-[#66746A] dark:text-[#A7B5AA] block">Current Crop</span>
                  <span className="font-semibold text-[#18251D] dark:text-[#F2F6F1]">{plot.currentCrop}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#66746A] dark:text-[#A7B5AA] block">Soil Type</span>
                  <span className="font-semibold text-[#18251D] dark:text-[#F2F6F1]">{plot.soilType}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#66746A] dark:text-[#A7B5AA] block">Sowing Date</span>
                  <span className="font-semibold text-[#18251D] dark:text-[#F2F6F1]">{plot.sowingDate}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#66746A] dark:text-[#A7B5AA] block">Expected Harvest</span>
                  <span className="font-semibold text-[#18251D] dark:text-[#F2F6F1]">{plot.expectedHarvest}</span>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-[11px] text-[#168653] font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {plot.healthStatus}
                </span>
                <Link
                  href="/crop-calendar"
                  className="text-xs font-semibold text-[#168653] hover:underline"
                >
                  View Plot Calendar →
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-[#19271F] rounded-2xl max-w-md w-full p-6 border border-[#E3EAE2] dark:border-[#304438] space-y-4">
              <h2 className="text-base font-bold text-[#18251D] dark:text-[#F2F6F1]">Add Farm Plot</h2>
              <form onSubmit={handleAddPlot} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold mb-1 text-[#18251D] dark:text-[#F2F6F1]">Plot Demarcation Name</label>
                  <input
                    type="text"
                    required
                    value={newPlotName}
                    onChange={(e) => setNewPlotName(e.target.value)}
                    placeholder="e.g. Plot 3 - East Well Garden"
                    className="w-full px-3 py-2 rounded-xl border border-[#E3EAE2] dark:border-[#304438] bg-white dark:bg-[#101A15] text-[#18251D] dark:text-[#F2F6F1]"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-[#18251D] dark:text-[#F2F6F1]">Area Extent (Acres)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={newPlotArea}
                    onChange={(e) => setNewPlotArea(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E3EAE2] dark:border-[#304438] bg-white dark:bg-[#101A15] text-[#18251D] dark:text-[#F2F6F1]"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-[#18251D] dark:text-[#F2F6F1]">Soil Classification</label>
                  <select
                    value={newSoilType}
                    onChange={(e) => setNewSoilType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#E3EAE2] dark:border-[#304438] bg-white dark:bg-[#101A15] text-[#18251D] dark:text-[#F2F6F1]"
                  >
                    <option value="Clay Loam">Clay Loam (Alluvial)</option>
                    <option value="Sandy Loam">Sandy Loam</option>
                    <option value="Red Soil">Red Loam</option>
                    <option value="Black Cotton Soil">Black Cotton Soil</option>
                  </select>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 rounded-xl border border-[#E3EAE2] dark:border-[#304438] text-[#66746A] hover:bg-[#E9EFE8] text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#168653] text-white text-xs font-semibold hover:bg-[#123B2A]"
                  >
                    Create Plot
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
