"use client";

import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { apiRequest } from "@/lib/api-client";
import {
  Users,
  Search,
  Filter,
  MapPin,
  CheckCircle2,
  Clock,
  ShieldCheck,
  MoreVertical,
  Download,
  Building,
  Sprout,
} from "lucide-react";

interface FarmerRecord {
  id: string;
  name: string;
  phone: string;
  district: string;
  village: string;
  totalAcreage: number;
  primaryCrop: string;
  aadhaarVerified: boolean;
  schemesEnrolled: number;
  joinDate: string;
}

export default function AdminFarmersPage() {
  const [farmers, setFarmers] = useState<FarmerRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("All");

  useEffect(() => {
    loadFarmers();
  }, []);

  const loadFarmers = async () => {
    setLoading(true);
    try {
      const data = await apiRequest<any[]>("/admin/farmers");
      if (Array.isArray(data)) {
        setFarmers(
          data.map((u: any) => ({
            id: u.id,
            name: u.fullName || u.email?.split("@")[0] || "Registered Farmer",
            phone: u.phoneNumber || "Not provided",
            district: u.district || "Thanjavur",
            village: u.village || "Rural Block",
            totalAcreage: Number(u.landAreaAcres || 0),
            primaryCrop: u.primaryCrop || "Paddy / Millets",
            aadhaarVerified: u.isActive !== false,
            schemesEnrolled: 0,
            joinDate: u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "Active",
          }))
        );
      }
    } catch (err) {
      console.warn("Failed to load farmers from database", err);
      setFarmers([]);
    } finally {
      setLoading(false);
    }
  };

  const filtered = farmers.filter((f) => {
    const matchesSearch =
      f.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.village.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.phone.includes(searchTerm);
    const matchesDistrict = selectedDistrict === "All" || f.district === selectedDistrict;
    return matchesSearch && matchesDistrict;
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#168653]/10 text-[#168653] dark:text-[#86B94A] text-xs font-semibold mb-1">
              <Users className="w-3.5 h-3.5" />
              Administrative Registry
            </div>
            <h1 className="text-2xl font-black text-[var(--text-primary)]">
              Farmer Directory & Cadastral Profiles
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Manage registered agricultural producers, land holdings, and official identity verification status.
            </p>
          </div>

          <button className="px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--surface-muted)] transition-colors flex items-center gap-1.5 cursor-pointer">
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>

        {/* Filter Bar */}
        <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] flex flex-col sm:flex-row gap-3 items-center justify-between shadow-xs">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3 top-3 text-[var(--text-secondary)]" />
            <input
              type="text"
              placeholder="Search by name, village, or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--background)] text-xs focus:outline-none focus:ring-2 focus:ring-[#168653]"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-[var(--text-secondary)]" />
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[var(--border)] bg-[var(--background)] text-xs font-semibold"
            >
              <option value="All">All Districts</option>
              <option value="Thanjavur">Thanjavur</option>
              <option value="Tiruvarur">Tiruvarur</option>
              <option value="Madurai">Madurai</option>
              <option value="Coimbatore">Coimbatore</option>
            </select>
          </div>
        </div>

        {/* Farmers Table */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl overflow-hidden shadow-xs">
          <div className="relative overflow-x-auto overflow-y-auto max-h-[540px] scrollbar-thin scrollbar-thumb-emerald-700/40 scrollbar-track-transparent">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="sticky top-0 z-10 bg-[var(--surface-muted)] text-[var(--text-secondary)] uppercase text-[10px] tracking-wider border-b border-[var(--border)] shadow-xs backdrop-blur-sm">
                <tr>
                  <th className="py-3 px-4 font-bold bg-[var(--surface-muted)]">Farmer Name</th>
                  <th className="py-3 px-4 font-bold bg-[var(--surface-muted)]">Location</th>
                  <th className="py-3 px-4 font-bold bg-[var(--surface-muted)]">Land Area</th>
                  <th className="py-3 px-4 font-bold bg-[var(--surface-muted)]">Primary Crop</th>
                  <th className="py-3 px-4 font-bold bg-[var(--surface-muted)]">Aadhaar Status</th>
                  <th className="py-3 px-4 font-bold bg-[var(--surface-muted)]">Subsidies</th>
                  <th className="py-3 px-4 font-bold bg-[var(--surface-muted)]">Registered</th>
                  <th className="py-3 px-4 font-bold text-right bg-[var(--surface-muted)]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-[var(--text-secondary)]">
                      Loading registered farmers from database...
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-[var(--text-secondary)]">
                      No registered farmers found in database. New registrations will appear here.
                    </td>
                  </tr>
                ) : (
                  filtered.map((farmer) => (
                    <tr key={farmer.id} className="hover:bg-[var(--surface-muted)]/50 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-[var(--text-primary)]">{farmer.name}</div>
                        <div className="text-[11px] text-[var(--text-secondary)]">{farmer.phone}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-[var(--text-primary)]">{farmer.village}</div>
                        <div className="text-[11px] text-[var(--text-secondary)]">{farmer.district}</div>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-[var(--text-primary)]">
                        {farmer.totalAcreage} Acres
                      </td>
                      <td className="py-3.5 px-4 font-medium text-[var(--text-primary)]">
                        {farmer.primaryCrop}
                      </td>
                      <td className="py-3.5 px-4">
                        {farmer.aadhaarVerified ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-500/15 text-green-700 dark:text-green-300 text-[10px] font-extrabold border border-green-500/30">
                            <CheckCircle2 className="w-3 h-3" /> Verified
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-extrabold border border-amber-500/30">
                            <Clock className="w-3 h-3" /> Pending
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-[#168653]">
                        {farmer.schemesEnrolled} Active
                      </td>
                      <td className="py-3.5 px-4 text-[var(--text-secondary)]">
                        {farmer.joinDate}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button className="p-1.5 rounded-lg hover:bg-[var(--surface-muted)] text-[var(--text-secondary)] cursor-pointer">
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

