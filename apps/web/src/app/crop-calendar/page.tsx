"use client";

import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { api } from "@/lib/api-client";
import {
  CalendarDays,
  Sprout,
  CheckCircle2,
  Clock,
  Droplets,
  Scissors,
  Layers,
  ChevronRight
} from "lucide-react";

export default function CropCalendarPage() {
  const [calendar, setCalendar] = useState<any>(null);

  useEffect(() => {
    api.get("/farm-ops/calendar")
      .then((res) => setCalendar(res))
      .catch(() => {
        setCalendar({
          crop: "Paddy (Samba CR 1009 Sub 1)",
          sowingDate: "2026-08-15",
          expectedHarvest: "2026-12-20",
          currentStage: "Maximum Tillering & Booting Initiation",
          milestones: [
            { day: 0, stage: "Nursery Sowing (Dry/Wet bed)", date: "15 Aug 2026", completed: true, notes: "CR 1009 seeds treated with Pseudomonas @ 10g/kg" },
            { day: 25, stage: "Mainfield Transplanting", date: "10 Sep 2026", completed: true, notes: "2-3 seedlings per hill spaced 20x15 cm" },
            { day: 45, stage: "Maximum Tillering & 1st Weeding", date: "30 Sep 2026", completed: true, notes: "Cono-weeder pass and 1st top dressing of urea" },
            { day: 70, stage: "Panicle Initiation & Potash Split", date: "25 Oct 2026", completed: false, isCurrent: true, notes: "Apply MOP @ 20 kg/acre with neem coated urea" },
            { day: 95, stage: "Flowering & Milky Stage", date: "19 Nov 2026", completed: false, notes: "Maintain 2.5 cm standing water layer; monitor for earhead bug" },
            { day: 125, stage: "Dough Stage & Pre-harvest Drainage", date: "10 Dec 2026", completed: false, notes: "Drain standing water completely 10 days before harvest" },
            { day: 135, stage: "Harvesting & Threshing", date: "20 Dec 2026", completed: false, notes: "Optimal grain moisture 18-20%; combine harvester deployment" },
          ],
        });
      });
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-16">
        {/* Header */}
        <div className="pb-4 border-b border-[#E3EAE2] dark:border-[#304438]">
          <h1 className="text-xl font-bold text-[#18251D] dark:text-[#F2F6F1] flex items-center gap-2">
            <span className="p-2 rounded-xl bg-[#168653]/10 dark:bg-[#168653]/20 text-[#168653]">
              <CalendarDays className="w-5 h-5" />
            </span>
            Crop Phenology & Cultivation Calendar
          </h1>
          <p className="text-xs text-[#66746A] dark:text-[#A7B5AA] mt-1">
            Stage-by-stage agronomic timeline calibrated from sowing to harvest.
          </p>
        </div>

        {/* Current Crop Card */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#19271F] border border-[#E3EAE2] dark:border-[#304438] shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#168653]">Active Crop</span>
              <h2 className="text-base font-bold text-[#18251D] dark:text-[#F2F6F1]">
                {calendar?.crop || "Paddy (Samba CR 1009 Sub 1)"}
              </h2>
            </div>
            <div className="text-right text-xs">
              <span className="text-[#66746A] dark:text-[#A7B5AA]">Current Growth Stage: </span>
              <span className="font-bold text-[#168653]">{calendar?.currentStage || "Tillering"}</span>
            </div>
          </div>

          {/* Timeline Milestones */}
          <div className="space-y-3 pt-4 border-t border-[#E3EAE2] dark:border-[#304438]">
            {(calendar?.milestones || []).map((m: any, idx: number) => (
              <div
                key={idx}
                className={`p-4 rounded-xl border flex items-start gap-4 transition-all ${
                  m.completed
                    ? "bg-[#168653]/5 border-[#168653]/20"
                    : m.isCurrent
                    ? "bg-[#D99A27]/10 border-[#D99A27]/40 ring-2 ring-[#D99A27]/20"
                    : "bg-[#F7F9F5] dark:bg-[#101A15] border-[#E3EAE2] dark:border-[#304438]"
                }`}
              >
                <div className="shrink-0 mt-0.5">
                  {m.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-[#168653]" />
                  ) : m.isCurrent ? (
                    <Clock className="w-5 h-5 text-[#D99A27]" />
                  ) : (
                    <div className="w-5 h-5 rounded-full border border-[#66746A] dark:border-[#A7B5AA] flex items-center justify-center text-[10px] text-[#66746A]">
                      {idx + 1}
                    </div>
                  )}
                </div>

                <div className="grow space-y-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-[#18251D] dark:text-[#F2F6F1]">
                      {m.stage}
                    </h3>
                    <span className="text-[11px] font-semibold text-[#66746A] dark:text-[#A7B5AA]">
                      {m.date} (Day {m.day})
                    </span>
                  </div>
                  <p className="text-xs text-[#66746A] dark:text-[#A7B5AA]">{m.notes}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
