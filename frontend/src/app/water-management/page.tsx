"use client";

import React, { useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Droplets, Calendar, Activity, Sliders, CheckCircle2, AlertCircle, Sparkles } from "lucide-react";

export default function WaterManagementPage() {
  const [crop, setCrop] = useState("Paddy (Samba CR 1009)");
  const [stage, setStage] = useState("Maximum Tillering (45-60 DAT)");
  const [soilMoisture, setSoilMoisture] = useState(28);
  const [irrigationMethod, setIrrigationMethod] = useState("Drip Lateral & Alternate Wetting-Drying (AWD)");

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-16">
        {/* Header */}
        <div className="pb-4 border-b border-[#E3EAE2] dark:border-[#304438]">
          <h1 className="text-xl font-bold text-[#18251D] dark:text-[#F2F6F1] flex items-center gap-2">
            <span className="p-2 rounded-xl bg-[#168653]/10 dark:bg-[#168653]/20 text-[#168653]">
              <Droplets className="w-5 h-5 text-[#3B82F6]" />
            </span>
            Precision Irrigation & ETc Water Advisory
          </h1>
          <p className="text-xs text-[#66746A] dark:text-[#A7B5AA] mt-1">
            Penman-Monteith crop evapotranspiration (ETc) calculation and Alternate Wetting and Drying (AWD) scheduler.
          </p>
        </div>

        {/* Live Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-white dark:bg-[#19271F] border border-[#E3EAE2] dark:border-[#304438]">
            <div className="text-[11px] text-[#66746A] dark:text-[#A7B5AA]">Today's Evapotranspiration (ETc)</div>
            <div className="text-xl font-bold text-[#18251D] dark:text-[#F2F6F1] mt-1">4.8 mm / day</div>
            <div className="text-[10px] text-[#3B82F6] font-semibold mt-0.5">Kc Factor: 1.15 (Tillering)</div>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-[#19271F] border border-[#E3EAE2] dark:border-[#304438]">
            <div className="text-[11px] text-[#66746A] dark:text-[#A7B5AA]">Topsoil Moisture (IoT Probe)</div>
            <div className="text-xl font-bold text-[#DC5555] mt-1">{soilMoisture}% (Deficit)</div>
            <div className="text-[10px] text-[#DC5555] font-semibold mt-0.5">Irrigation Trigger Threshold &lt; 30%</div>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-[#19271F] border border-[#E3EAE2] dark:border-[#304438]">
            <div className="text-[11px] text-[#66746A] dark:text-[#A7B5AA]">Water Savings via AWD/Drip</div>
            <div className="text-xl font-bold text-[#168653] mt-1">32.4%</div>
            <div className="text-[10px] text-[#168653] font-semibold mt-0.5">Saved 18,500 Liters / Acre</div>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-[#19271F] border border-[#E3EAE2] dark:border-[#304438]">
            <div className="text-[11px] text-[#66746A] dark:text-[#A7B5AA]">Next Scheduled Cycle</div>
            <div className="text-sm font-bold text-[#18251D] dark:text-[#F2F6F1] mt-1">07:30 AM (Tomorrow)</div>
            <div className="text-[10px] text-[#66746A] dark:text-[#A7B5AA] mt-0.5">45-minute Drip Flush</div>
          </div>
        </div>

        {/* Action Prescription */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#19271F] border border-[#E3EAE2] dark:border-[#304438] space-y-4">
          <h2 className="text-sm font-bold text-[#18251D] dark:text-[#F2F6F1] flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#168653]" />
            Algorithmic Water Prescription
          </h2>

          <div className="p-4 rounded-xl bg-[#3B82F6]/10 border border-[#3B82F6]/25 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#3B82F6]">RECOMMENDED ACTION</span>
              <span className="px-2 py-0.5 rounded-md bg-[#3B82F6] text-white text-[10px] font-bold">URGENT</span>
            </div>
            <p className="text-xs text-[#18251D] dark:text-[#F2F6F1]">
              Provide <strong>1,200 Litres / acre</strong> to Plot 1. Soil probe reads 28% volumetric water content, falling below the critical threshold for panicle primordial development in Samba rice.
            </p>
            <div className="text-[11px] text-[#66746A] dark:text-[#A7B5AA] pt-1">
              • Turn on Submersible Pump Unit 1 for 45 minutes.<br />
              • Verify emitter dripper line pressure is maintained at 1.2 kg/cm².
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
