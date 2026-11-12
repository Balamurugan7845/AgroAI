"use client";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { BarChart3, PieChart as PieChartIcon } from "lucide-react";

const cropDistributionData = [
  { name: "Samba Paddy (CR 1009)", value: 55, color: "#00F5A0" },
  { name: "Cotton (MCU-5)", value: 25, color: "#22D3EE" },
  { name: "Black Gram (VBN 8)", value: 15, color: "#FFB703" },
  { name: "Irrigation Canal Buffer", value: 5, color: "#A855F7" },
];

const financialOverviewData = [
  { month: "Jan", expenses: 14500, projectedRevenue: 0 },
  { month: "Feb", expenses: 18200, projectedRevenue: 0 },
  { month: "Mar", expenses: 12000, projectedRevenue: 42000 },
  { month: "Apr", expenses: 9500, projectedRevenue: 68000 },
  { month: "May", expenses: 6200, projectedRevenue: 34000 },
];

const tooltipStyle = {
  backgroundColor: "#071710",
  border: "1px solid rgba(0, 245, 160, 0.4)",
  borderRadius: "12px",
  fontSize: "12px",
  color: "#F8FAF5",
  boxShadow: "0 0 16px rgba(0, 245, 160, 0.25)",
};

interface DashboardChartsProps {
  totalArea: number | string;
}

export function DashboardCharts({ totalArea }: DashboardChartsProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
      <div className="lg:col-span-2 agro-card p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
            <div className="flex items-center gap-2">
              <PieChartIcon className="w-4 h-4 text-[#168653]" />
              <span className="text-sm font-bold text-[var(--text-primary)]">Crop Distribution</span>
            </div>
            <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
              {totalArea} Acres Total
            </span>
          </div>

          <div className="h-56 mt-4 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={cropDistributionData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                >
                  {cropDistributionData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value) => [`${value}% of land`, "Allocation"]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[var(--border)] text-xs">
          {cropDistributionData.map((crop) => (
            <div key={crop.name} className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded-full shrink-0 shadow-xs"
                style={{ backgroundColor: crop.color, boxShadow: `0 0 8px ${crop.color}` }}
              />
              <span className="text-[11px] text-[var(--text-secondary)] truncate">{crop.name}</span>
              <span className="text-[11px] font-bold text-[var(--text-primary)] ml-auto">{crop.value}%</span>
            </div>
          ))}
        </div>
      </div>

      <div className="lg:col-span-3 agro-card p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#FFB703]" />
              <h3 className="text-sm font-bold text-[var(--text-primary)]">
                Cultivation Cost vs. Mandi Revenue
              </h3>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F43F5E] shadow-[0_0_6px_#F43F5E]" /> Expenses
              </span>
              <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#00F5A0] shadow-[0_0_6px_#00F5A0]" /> Projected Revenue
              </span>
            </div>
          </div>

          <div className="h-56 mt-4 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={financialOverviewData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} stroke="#6B7280" />
                <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} stroke="#6B7280" />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value) => [`₹${Number(value).toLocaleString()}`, ""]}
                />
                <Bar dataKey="expenses" fill="#F43F5E" radius={[4, 4, 0, 0]} />
                <Bar dataKey="projectedRevenue" fill="#00F5A0" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
          <span>Total Seed &amp; Input Outlay: <strong>₹60,400</strong></span>
          <span className="text-[#00F5A0] font-bold">Estimated Net Margin: +₹83,600</span>
        </div>
      </div>
    </div>
  );
}
