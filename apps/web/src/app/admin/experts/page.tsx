"use client";

import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { apiRequest } from "@/lib/api-client";
import {
  Stethoscope,
  Award,
  Search,
  CheckCircle2,
  Clock,
  Star,
  MessageSquare,
  ShieldCheck,
  Building,
} from "lucide-react";

interface ExpertRecord {
  id: string;
  name: string;
  specialization: string;
  institution: string;
  queriesAnswered: number;
  rating: number;
  status: "Verified Agronomist" | "Verification Under Review";
  email: string;
}

export default function AdminExpertsPage() {
  const [experts, setExperts] = useState<ExpertRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    loadExperts();
  }, []);

  const loadExperts = async () => {
    setLoading(true);
    try {
      const data = await apiRequest<any[]>("/admin/experts");
      if (Array.isArray(data)) {
        setExperts(
          data.map((e: any) => ({
            id: e.id,
            name: e.fullName || e.name || "Agricultural Scientist",
            specialization: e.specialization || "Crop Pathology & Agronomy",
            institution: e.organization || e.institution || "TNAU / ICAR Research Centre",
            queriesAnswered: e.queriesAnswered || 0,
            rating: Number(e.rating || 4.8),
            status: e.isVerified !== false ? "Verified Agronomist" : "Verification Under Review",
            email: e.email || "scientist@tnau.ac.in",
          }))
        );
      }
    } catch (err) {
      console.warn("Failed to load experts", err);
      setExperts([]);
    } finally {
      setLoading(false);
    }
  };

  const filtered = experts.filter(
    (e) =>
      e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.specialization.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#168653]/10 text-[#168653] dark:text-[#86B94A] text-xs font-semibold mb-1">
              <Stethoscope className="w-3.5 h-3.5" />
              Agronomist Network Administration
            </div>
            <h1 className="text-2xl font-black text-[var(--text-primary)]">
              Agricultural Scientist & Expert Roster
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Verify scientific credentials, review consultation workloads, and manage advisory authorizations.
            </p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] flex gap-3 items-center shadow-xs">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3 top-3 text-[var(--text-secondary)]" />
            <input
              type="text"
              placeholder="Search experts by name or specialty..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--background)] text-xs focus:outline-none focus:ring-2 focus:ring-[#168653]"
            />
          </div>
        </div>

        {/* Expert Cards Grid */}
        {loading ? (
          <div className="py-16 text-center text-xs text-[var(--text-secondary)]">
            Loading agricultural experts roster from database...
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-xs text-[var(--text-secondary)] p-8 rounded-2xl bg-[var(--surface)] border border-[var(--border)]">
            No agricultural scientists or agronomists registered in database yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((expert) => (
              <div
                key={expert.id}
                className="p-5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <h3 className="font-extrabold text-sm text-[var(--text-primary)]">
                        {expert.name}
                      </h3>
                      <div className="text-xs text-[#168653] dark:text-[#86B94A] font-semibold mt-0.5">
                        {expert.specialization}
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${
                        expert.status === "Verified Agronomist"
                          ? "bg-green-500/15 text-green-700 dark:text-green-300 border border-green-500/30"
                          : "bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30"
                      }`}
                    >
                      {expert.status}
                    </span>
                  </div>

                  <div className="text-xs text-[var(--text-secondary)] flex items-center gap-1.5 mt-2">
                    <Building className="w-3.5 h-3.5 shrink-0" />
                    {expert.institution}
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-[var(--border)] flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1 font-bold text-[var(--text-primary)]">
                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                      {expert.rating}
                    </span>
                    <span className="text-[var(--text-secondary)]">
                      {expert.queriesAnswered} Farmer Consultations
                    </span>
                  </div>

                  <button className="px-3 py-1.5 rounded-lg border border-[var(--border)] hover:bg-[var(--surface-muted)] text-[var(--text-primary)] font-semibold text-xs transition-colors cursor-pointer">
                    Manage Access
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

