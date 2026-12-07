"use client";

import React from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  BarChart3,
  TrendingUp,
  Users,
  Sprout,
  Activity,
  Layers,
  MapPin,
  Calendar,
  Download,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

const ACTIVITY_DATA = [
  { month: "Jun", Predictions: 420, Diseases: 130, ActiveFarmers: 180 },
  { month: "Jul", Predictions: 680, Diseases: 240, ActiveFarmers: 310 },
  { month: "Aug", Predictions: 950, Diseases: 310, ActiveFarmers: 460 },
  { month: "Sep", Predictions: 1240, Diseases: 420, ActiveFarmers: 620 },
  { month: "Oct", Predictions: 1680, Diseases: 580, ActiveFarmers: 890 },
  { month: "Nov", Predictions: 1940, Diseases: 610, ActiveFarmers: 1040 },
];

const DISTRICT_ADOPTION = [
  { district: "Thanjavur", farmers: 340, acreage: 1280 },
  { district: "Tiruvarur", farmers: 280, acreage: 950 },
  { district: "Madurai", farmers: 210, acreage: 720 },
  { district: "Coimbatore", farmers: 190, acreage: 640 },
  { district: "Tiruchirappalli", farmers: 160, acreage: 510 },
];

export default function AdminAnalyticsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#168653]/10 text-[#168653] dark:text-[#86B94A] text-xs font-semibold mb-1">
              <BarChart3 className="w-3.5 h-3.5" />
              Platform Telemetry & Analytics
            </div>
            <h1 className="text-2xl font-black text-[var(--text-primary)]">
              System Usage & Regional Adoption Analytics
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Monitor monthly prediction volumes, active farmer registrations, and regional disease diagnostics across Tamil Nadu.
            </p>
          </div>

          <button className="px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--surface-muted)] transition-colors flex items-center gap-1.5 cursor-pointer">
            <Download className="w-3.5 h-3.5" />
            Export Report
          </button>
        </div>

        {/* Global KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
            <div className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider text-[10px]">
              Total Active Producers
            </div>
            <div className="text-2xl font-black text-[var(--text-primary)] mt-1">1,040</div>
            <div className="text-[11px] text-[#168653] font-semibold mt-1">
              +16.8% this month
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
            <div className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider text-[10px]">
              AI Predictions Executed
            </div>
            <div className="text-2xl font-black text-[var(--text-primary)] mt-1">6,910</div>
            <div className="text-[11px] text-[#168653] font-semibold mt-1">
              Crop, Soil & Yield Inferences
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
            <div className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider text-[10px]">
              Mapped Land Area
            </div>
            <div className="text-2xl font-black text-[#168653] mt-1">4,100 Ac</div>
            <div className="text-[11px] text-[var(--text-secondary)] mt-1">
              Across 12 TN Districts
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
            <div className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider text-[10px]">
              Subsidies Matched
            </div>
            <div className="text-2xl font-black text-[var(--text-primary)] mt-1">₹1.84 Cr</div>
            <div className="text-[11px] text-[#168653] font-semibold mt-1">
              Qualified government benefits
            </div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm">
            <h3 className="text-sm font-bold text-[var(--text-primary)] mb-4">
              Monthly Prediction & Advisory Growth
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={ACTIVITY_DATA}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="month" fontSize={11} stroke="currentColor" />
                  <YAxis fontSize={11} stroke="currentColor" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--surface)",
                      borderColor: "var(--border)",
                      borderRadius: "12px",
                      fontSize: "12px",
                    }}
                  />
                  <Line type="monotone" dataKey="Predictions" stroke="#168653" strokeWidth={3} name="Total Inferences" />
                  <Line type="monotone" dataKey="Diseases" stroke="#D6A84B" strokeWidth={2} name="Disease Scans" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-sm">
            <h3 className="text-sm font-bold text-[var(--text-primary)] mb-4">
              Top Agricultural Districts by Acreage
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={DISTRICT_ADOPTION}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="district" fontSize={11} stroke="currentColor" />
                  <YAxis fontSize={11} stroke="currentColor" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--surface)",
                      borderColor: "var(--border)",
                      borderRadius: "12px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="acreage" fill="#168653" radius={[6, 6, 0, 0]} name="Acreage (Ac)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

