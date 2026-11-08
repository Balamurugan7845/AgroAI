"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { api } from "@/lib/api-client";
import {
  MapPin,
  Sprout,
  Droplets,
  Layers,
  ArrowLeft,
  Calendar,
  IndianRupee,
  Activity,
  Plus,
  ShieldCheck,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

export default function FarmDetailPage() {
  const params = useParams();
  const farmId = (params?.id as string) || "farm-thanjavur-delta-01";

  const [farm, setFarm] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/farms/${farmId}`)
      .then((data) => setFarm(data))
      .catch(() => {
        // Fallback demo data
        setFarm({
          id: farmId,
          name: "Cauvery Green Heritage Farm",
          district: "Thanjavur",
          state: "Tamil Nadu",
          taluk: "Kumbakonam",
          village: "Thirunageswaram",
          surveyNumber: "142/3B",
          pattaNumber: "TN-THNJ-8821",
          totalArea: 5.5,
          areaUnit: "acre",
          soilType: "Clay Loam (Delta Alluvial)",
          waterSource: "Cauvery Canal & Submersible Borewell",
          irrigationType: "Drip & Furrow",
          organicCertified: false,
          plots: [
            { id: "p1", name: "Plot 1 - North Canal Side", areaAcre: 3.0, soilType: "Clay Loam", currentCropVariety: "CR 1009 Sub 1 (Paddy)", status: "active" },
            { id: "p2", name: "Plot 2 - South Borewell Garden", areaAcre: 2.5, soilType: "Sandy Loam", currentCropVariety: "VRI 8 (Groundnut)", status: "active" },
          ],
        });
      })
      .finally(() => setLoading(false));
  }, [farmId]);

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-16">
        {/* Breadcrumb Header */}
        <div className="flex items-center gap-3">
          <Link
            href="/farms"
            className="p-2 rounded-xl bg-white dark:bg-[#19271F] border border-[#E3EAE2] dark:border-[#304438] text-[#66746A] dark:text-[#A7B5AA] hover:text-[#168653]"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-[#18251D] dark:text-[#F2F6F1] flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#168653]" />
              {farm?.name || "Farm Details"}
            </h1>
            <p className="text-xs text-[#66746A] dark:text-[#A7B5AA] mt-0.5">
              {farm?.village}, {farm?.taluk}, {farm?.district}, {farm?.state} • Patta No: {farm?.pattaNumber || "TN-THNJ-8821"}
            </p>
          </div>
        </div>

        {/* Farm Parameters Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-white dark:bg-[#19271F] border border-[#E3EAE2] dark:border-[#304438]">
            <div className="text-[11px] text-[#66746A] dark:text-[#A7B5AA]">Total Holding</div>
            <div className="text-lg font-bold text-[#18251D] dark:text-[#F2F6F1] mt-1">{farm?.totalArea || 5.5} {farm?.areaUnit || "acres"}</div>
            <div className="text-[10px] text-[#168653] font-semibold mt-0.5">100% Cultivable</div>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-[#19271F] border border-[#E3EAE2] dark:border-[#304438]">
            <div className="text-[11px] text-[#66746A] dark:text-[#A7B5AA]">Soil Classification</div>
            <div className="text-sm font-bold text-[#18251D] dark:text-[#F2F6F1] mt-1 truncate">{farm?.soilType || "Clay Loam"}</div>
            <div className="text-[10px] text-[#66746A] dark:text-[#A7B5AA] mt-0.5">pH 7.1 • Organic C 0.48%</div>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-[#19271F] border border-[#E3EAE2] dark:border-[#304438]">
            <div className="text-[11px] text-[#66746A] dark:text-[#A7B5AA]">Water Source</div>
            <div className="text-sm font-bold text-[#18251D] dark:text-[#F2F6F1] mt-1 truncate">{farm?.waterSource || "Canal + Borewell"}</div>
            <div className="text-[10px] text-[#168653] font-semibold mt-0.5">Assured Water Supply</div>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-[#19271F] border border-[#E3EAE2] dark:border-[#304438]">
            <div className="text-[11px] text-[#66746A] dark:text-[#A7B5AA]">Irrigation System</div>
            <div className="text-sm font-bold text-[#18251D] dark:text-[#F2F6F1] mt-1 truncate">{farm?.irrigationType || "Drip & Furrow"}</div>
            <div className="text-[10px] text-[#66746A] dark:text-[#A7B5AA] mt-0.5">PMKSY Subsidy Enabled</div>
          </div>
        </div>

        {/* Plots Section */}
        <div className="p-6 rounded-2xl bg-white dark:bg-[#19271F] border border-[#E3EAE2] dark:border-[#304438] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-[#18251D] dark:text-[#F2F6F1] flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#168653]" />
                Farm Plots & Demarcations
              </h2>
              <p className="text-xs text-[#66746A] dark:text-[#A7B5AA]">Sub-divided parcels configured for precision crop rotation.</p>
            </div>
            <Link
              href="/plots"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#168653] text-white text-xs font-semibold hover:bg-[#123B2A] transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> Manage Plots
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(farm?.plots || []).map((plot: any, idx: number) => (
              <div
                key={plot.id || idx}
                className="p-4 rounded-xl border border-[#E3EAE2] dark:border-[#304438] bg-[#F7F9F5]/60 dark:bg-[#101A15]/60 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#18251D] dark:text-[#F2F6F1]">{plot.name}</span>
                  <span className="px-2 py-0.5 rounded-md bg-[#168653]/15 text-[#168653] text-[10px] font-bold uppercase">
                    {plot.status || "active"}
                  </span>
                </div>
                <div className="text-xs text-[#66746A] dark:text-[#A7B5AA] space-y-1">
                  <div>Area: <span className="font-semibold text-[#18251D] dark:text-[#F2F6F1]">{plot.areaAcre} acres</span> • Soil: {plot.soilType}</div>
                  <div>Current Crop: <span className="font-semibold text-[#168653]">{plot.currentCropVariety || "Paddy"}</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
