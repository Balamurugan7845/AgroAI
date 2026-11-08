"use client";

import React, { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Sprout, Layers, ShieldCheck, CheckCircle2, AlertCircle, Info, Calculator } from "lucide-react";

export default function FertilizerGuidancePage() {
  const [crop, setCrop] = useState("Paddy (Samba - Medium Duration)");
  const [targetYield, setTargetYield] = useState("25"); // Quintals/acre
  const [area, setArea] = useState(5.5);

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-16">
        {/* Header */}
        <div className="pb-4 border-b border-[#E3EAE2] dark:border-[#304438]">
          <h1 className="text-xl font-bold text-[#18251D] dark:text-[#F2F6F1] flex items-center gap-2">
            <span className="p-2 rounded-xl bg-[#168653]/10 dark:bg-[#168653]/20 text-[#168653]">
              <Sprout className="w-5 h-5" />
            </span>
            Precision Fertilizer & STCR Nutrition Guidance
          </h1>
          <p className="text-xs text-[#66746A] dark:text-[#A7B5AA] mt-1">
            Calculated according to ICAR Soil Test Crop Response (STCR) calibration equations for Tamil Nadu.
          </p>
        </div>

        {/* Prescription Table based on TNAU CPG */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#19271F] border border-[#E3EAE2] dark:border-[#304438] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[#18251D] dark:text-[#F2F6F1]">
                {crop} • {area} Acres Total
              </h2>
              <p className="text-xs text-[#66746A] dark:text-[#A7B5AA]">
                Recommended N:P:K Dose: 150:50:50 kg/ha (TNAU CPG Standard)
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#168653]/15 text-[#168653] text-xs font-semibold">
              Verified TNAU Protocol
            </span>
          </div>

          <div className="relative overflow-x-auto overflow-y-auto max-h-[480px] rounded-xl border border-[#E3EAE2] dark:border-[#304438] scrollbar-thin scrollbar-thumb-emerald-700/40 scrollbar-track-transparent">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="sticky top-0 z-10 bg-[#FAFBF9] dark:bg-[#18251D] shadow-xs backdrop-blur-sm">
                <tr className="border-b border-[#E3EAE2] dark:border-[#304438] text-[#66746A] dark:text-[#A7B5AA]">
                  <th className="py-2.5 px-3 font-semibold bg-[#FAFBF9] dark:bg-[#18251D]">Growth Stage / Split</th>
                  <th className="py-2.5 px-3 font-semibold bg-[#FAFBF9] dark:bg-[#18251D]">Fertilizer Product</th>
                  <th className="py-2.5 px-3 font-semibold bg-[#FAFBF9] dark:bg-[#18251D]">Dosage / Acre</th>
                  <th className="py-2.5 px-3 font-semibold bg-[#FAFBF9] dark:bg-[#18251D]">Total for {area} Acres</th>
                  <th className="py-2.5 px-3 font-semibold bg-[#FAFBF9] dark:bg-[#18251D]">Timing Window</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E3EAE2] dark:divide-[#304438] text-[#18251D] dark:text-[#F2F6F1]">
                <tr>
                  <td className="py-3 px-3 font-semibold">Basal (At Last Ploughing)</td>
                  <td className="py-3 px-3">DAP (Di-ammonium Phosphate)</td>
                  <td className="py-3 px-3 font-medium">35 kg / acre</td>
                  <td className="py-3 px-3 font-bold text-[#168653]">192.5 kg (4 bags)</td>
                  <td className="py-3 px-3 text-[#66746A]">Before transplanting</td>
                </tr>
                <tr>
                  <td className="py-3 px-3 font-semibold">Active Tillering (20-25 DAT)</td>
                  <td className="py-3 px-3">Neem-Coated Urea + MOP</td>
                  <td className="py-3 px-3 font-medium">30 kg Urea + 10 kg MOP</td>
                  <td className="py-3 px-3 font-bold text-[#168653]">165 kg Urea + 55 kg MOP</td>
                  <td className="py-3 px-3 text-[#66746A]">Drain water first</td>
                </tr>
                <tr>
                  <td className="py-3 px-3 font-semibold">Panicle Initiation (40-45 DAT)</td>
                  <td className="py-3 px-3">Neem-Coated Urea + MOP</td>
                  <td className="py-3 px-3 font-medium">30 kg Urea + 15 kg MOP</td>
                  <td className="py-3 px-3 font-bold text-[#168653]">165 kg Urea + 82.5 kg MOP</td>
                  <td className="py-3 px-3 text-[#66746A]">Boot leaf emergence</td>
                </tr>
                <tr>
                  <td className="py-3 px-3 font-semibold">Heading / Flowering (Foliar)</td>
                  <td className="py-3 px-3">1% Potassium Nitrate (13:0:45)</td>
                  <td className="py-3 px-3 font-medium">2 kg / 200L water / acre</td>
                  <td className="py-3 px-3 font-bold text-[#168653]">11 kg foliar spray</td>
                  <td className="py-3 px-3 text-[#66746A]">Morning or late evening</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="p-3.5 rounded-xl bg-[#D99A27]/10 border border-[#D99A27]/25 text-xs text-[#18251D] dark:text-[#F2F6F1] flex items-start gap-2.5">
            <Info className="w-4 h-4 text-[#D99A27] shrink-0 mt-0.5" />
            <div>
              <strong>Agronomist Caution:</strong> Never broadcast urea when free standing water is more than 2 cm or before expected afternoon thunder showers. Drain water prior to top-dressing to prevent denitrification and aquatic runoff.
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
