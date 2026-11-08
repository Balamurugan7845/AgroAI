"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { apiRequest } from "@/lib/api-client";
import {
  Sprout,
  Search,
  Plus,
  Droplets,
  FlaskConical,
  ThermometerSun,
  ShieldCheck,
  Trash2,
  Edit2,
  X,
  Loader2,
  Layers,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  AlertCircle
} from "lucide-react";

interface CropVariety {
  id?: string;
  name: string;
  durationDays: number;
  yieldKgPerAcre: number;
  specialFeatures?: string;
}

interface CropCatalogItem {
  id: string;
  nameEn: string;
  nameTa: string;
  botanicalName?: string;
  category: string;
  minDurationDays: number;
  maxDurationDays: number;
  optimalTemperatureMin: number;
  optimalTemperatureMax: number;
  optimalRainfallMinMm: number;
  optimalRainfallMaxMm: number;
  optimalSoilPhMin: number;
  optimalSoilPhMax: number;
  suitableSoilTypes: string[];
  waterRequirementMm: number;
  averageYieldPerAcreKg: number;
  imageUrl?: string;
  varieties?: CropVariety[];
}

const ITEMS_PER_PAGE = 9;

export default function AdminCropsPage() {
  const [crops, setCrops] = useState<CropCatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);
  const [errorAlert, setErrorAlert] = useState<string | null>(null);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);

  // Form State for New Crop
  const [form, setForm] = useState({
    nameEn: "",
    nameTa: "",
    botanicalName: "",
    category: "cereal",
    minDurationDays: 120,
    maxDurationDays: 150,
    optimalTemperatureMin: 20,
    optimalTemperatureMax: 35,
    optimalRainfallMinMm: 800,
    optimalRainfallMaxMm: 1500,
    optimalSoilPhMin: 5.5,
    optimalSoilPhMax: 7.5,
    suitableSoilTypes: "Clay Loam, Alluvial",
    waterRequirementMm: 1200,
    averageYieldPerAcreKg: 2500,
    keyVarieties: "CR 1009 Sub 1, ADT 53, CO 51",
  });

  useEffect(() => {
    loadCrops();
  }, []);

  // Reset to page 1 whenever search query or category filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, categoryFilter]);

  const loadCrops = async () => {
    setLoading(true);
    try {
      const data = await apiRequest<CropCatalogItem[]>("/admin/crops");
      if (Array.isArray(data)) {
        setCrops(data);
      } else {
        setCrops([]);
      }
    } catch (err) {
      console.error("Failed to load crops from database", err);
      setCrops([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCrop = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nameEn.trim()) {
      setErrorAlert("Please provide the English crop name.");
      return;
    }

    setSubmitting(true);
    setErrorAlert(null);
    try {
      const varietiesList = form.keyVarieties
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean)
        .map((name) => ({
          name,
          durationDays: Number(form.minDurationDays) || 120,
          yieldKgPerAcre: Number(form.averageYieldPerAcreKg) || 2400,
        }));

      const res = await apiRequest("/admin/crops", {
        method: "POST",
        body: JSON.stringify({
          nameEn: form.nameEn.trim(),
          nameTa: form.nameTa.trim() || form.nameEn.trim(),
          botanicalName: form.botanicalName.trim() || null,
          category: form.category,
          minDurationDays: Number(form.minDurationDays),
          maxDurationDays: Number(form.maxDurationDays),
          optimalTemperatureMin: Number(form.optimalTemperatureMin),
          optimalTemperatureMax: Number(form.optimalTemperatureMax),
          optimalRainfallMinMm: Number(form.optimalRainfallMinMm),
          optimalRainfallMaxMm: Number(form.optimalRainfallMaxMm),
          optimalSoilPhMin: Number(form.optimalSoilPhMin),
          optimalSoilPhMax: Number(form.optimalSoilPhMax),
          suitableSoilTypes: form.suitableSoilTypes.split(",").map((s) => s.trim()).filter(Boolean),
          waterRequirementMm: Number(form.waterRequirementMm),
          averageYieldPerAcreKg: Number(form.averageYieldPerAcreKg),
          varieties: varietiesList,
        }),
      });

      setShowCreateModal(false);
      setNotification(`Crop species '${form.nameEn}' successfully added to agricultural database!`);
      setTimeout(() => setNotification(null), 5000);

      setForm({
        nameEn: "",
        nameTa: "",
        botanicalName: "",
        category: "cereal",
        minDurationDays: 120,
        maxDurationDays: 150,
        optimalTemperatureMin: 20,
        optimalTemperatureMax: 35,
        optimalRainfallMinMm: 800,
        optimalRainfallMaxMm: 1500,
        optimalSoilPhMin: 5.5,
        optimalSoilPhMax: 7.5,
        suitableSoilTypes: "Clay Loam, Alluvial",
        waterRequirementMm: 1200,
        averageYieldPerAcreKg: 2500,
        keyVarieties: "CR 1009 Sub 1, ADT 53, CO 51",
      });
      await loadCrops();
    } catch (err: any) {
      setErrorAlert(err.message || "Failed to create crop species");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCrop = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete '${name}' from database?`)) return;
    try {
      await apiRequest(`/admin/crops/${id}`, { method: "DELETE" });
      setCrops((prev) => prev.filter((c) => c.id !== id));
      setNotification(`Crop species '${name}' was deleted.`);
      setTimeout(() => setNotification(null), 4000);
    } catch (err: any) {
      alert(err.message || "Failed to delete crop");
    }
  };

  const filtered = crops.filter((c) => {
    const matchesSearch =
      c.nameEn?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.nameTa?.includes(searchTerm) ||
      c.botanicalName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === "all" || c.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  // 9 items per page calculation
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE) || 1;
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const paginatedCrops = filtered.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-16">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-semibold mb-1">
              <Sprout className="w-3.5 h-3.5" />
              Agronomic Knowledge Master (PostgreSQL)
            </div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100">
              Crop Species & Precision Agronomy Library
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Manage validated crop coefficients, optimal soil pH thresholds, and regional package of practices stored in the database.
            </p>
          </div>

          <Link
            href="/admin/crops/new"
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#168653] to-[#00F5A0] text-slate-950 text-xs font-black shadow-md hover:opacity-95 transition-all flex items-center gap-2 cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            Add Crop Species
          </Link>
        </div>

        {/* Success Alert */}
        {notification && (
          <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-800 dark:text-[#00F5A0] text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-[#00F5A0] shrink-0" />
            <span>{notification}</span>
          </div>
        )}

        {/* Filter Bar */}
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by English name, Tamil name, or botanical name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200"
            >
              <option value="all">All Categories ({crops.length})</option>
              <option value="cereal">Cereal / தானியம்</option>
              <option value="pulse">Pulse / பயறு</option>
              <option value="oilseed">Oilseed / எண்ணெய் வித்து</option>
              <option value="commercial">Commercial / வணிகப் பயிர்</option>
              <option value="horticulture">Horticulture / தோட்டக்கலை</option>
              <option value="vegetable">Vegetable / காய்கறி</option>
            </select>
          </div>
        </div>

        {/* Crops Grid (9 items per page) */}
        {loading ? (
          <div className="py-16 text-center space-y-3">
            <Loader2 className="w-7 h-7 text-emerald-600 animate-spin mx-auto" />
            <p className="text-xs text-slate-500">Loading agronomic crop library from PostgreSQL...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center space-y-4 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">No Crop Species Found</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
                No crops match your current search. Click &quot;Add Crop Species&quot; to register a verified agronomic record.
              </p>
            </div>
            <Link
              href="/admin/crops/new"
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#168653] to-[#00F5A0] text-slate-950 text-xs font-bold shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Crop Species Now
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {paginatedCrops.map((crop) => (
                <div
                  key={crop.id}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs hover:border-emerald-500/60 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-base font-extrabold text-slate-900 dark:text-slate-100">{crop.nameEn}</h2>
                          <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">({crop.nameTa})</span>
                        </div>
                        {crop.botanicalName && (
                          <p className="text-[11px] italic text-slate-500 dark:text-slate-400">{crop.botanicalName}</p>
                        )}
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                        {crop.category}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                      <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                        <span className="text-[10px] text-slate-500 uppercase block mb-0.5 flex items-center gap-1">
                          <FlaskConical className="w-3 h-3 text-emerald-600" /> Optimal pH
                        </span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {crop.optimalSoilPhMin} – {crop.optimalSoilPhMax}
                        </span>
                      </div>

                      <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                        <span className="text-[10px] text-slate-500 uppercase block mb-0.5 flex items-center gap-1">
                          <Droplets className="w-3 h-3 text-sky-600" /> Water Need
                        </span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">{crop.waterRequirementMm} mm</span>
                      </div>

                      <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                        <span className="text-[10px] text-slate-500 uppercase block mb-0.5 flex items-center gap-1">
                          <ThermometerSun className="w-3 h-3 text-amber-600" /> Duration
                        </span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {crop.minDurationDays} – {crop.maxDurationDays} days
                        </span>
                      </div>

                      <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                        <span className="text-[10px] text-slate-500 uppercase block mb-0.5 flex items-center gap-1">
                          <Sprout className="w-3 h-3 text-emerald-600" /> Avg Yield
                        </span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {crop.averageYieldPerAcreKg.toLocaleString("en-IN")} kg/ac
                        </span>
                      </div>
                    </div>

                    {crop.varieties && crop.varieties.length > 0 && (
                      <div className="pt-1">
                        <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                          Registered Varieties ({crop.varieties.length}):
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {crop.varieties.map((v, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                            >
                              {v.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-[11px] text-slate-500 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> TNAU Calibrated
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleDeleteCrop(crop.id, crop.nameEn)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                        title="Delete Crop"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination Controls (9 items per page) */}
            {totalPages > 1 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 pb-2 border-t border-slate-200 dark:border-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  Showing <span className="font-bold text-slate-900 dark:text-white">{startIndex + 1}</span> to{" "}
                  <span className="font-bold text-slate-900 dark:text-white">
                    {Math.min(startIndex + ITEMS_PER_PAGE, filtered.length)}
                  </span>{" "}
                  of <span className="font-bold text-slate-900 dark:text-white">{filtered.length}</span> crop species (9 per page)
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      setCurrentPage((p) => Math.max(1, p - 1));
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    disabled={currentPage === 1}
                    className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Previous</span>
                  </button>

                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                      <button
                        key={pageNum}
                        onClick={() => {
                          setCurrentPage(pageNum);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className={`w-8 h-8 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          currentPage === pageNum
                            ? "bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-500/30"
                            : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-500"
                        }`}
                      >
                        {pageNum}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => {
                      setCurrentPage((p) => Math.min(totalPages, p + 1));
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    disabled={currentPage === totalPages}
                    className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <span>Next / See More</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Create Crop Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
            <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl p-6 sm:p-7 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <Plus className="w-5 h-5 stroke-[2.5]" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Add Crop Species</h3>
                    <p className="text-xs text-slate-500">Persist new agronomic species directly into PostgreSQL</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {errorAlert && (
                <div className="mt-4 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorAlert}</span>
                </div>
              )}

              <form onSubmit={handleCreateCrop} className="mt-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Crop Name (English) *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Finger Millet"
                      value={form.nameEn}
                      onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                      className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Crop Name (Tamil) *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. கேழ்வரகு (ராகி)"
                      value={form.nameTa}
                      onChange={(e) => setForm({ ...form, nameTa: e.target.value })}
                      className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Botanical / Scientific Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Eleusine coracana"
                      value={form.botanicalName}
                      onChange={(e) => setForm({ ...form, botanicalName: e.target.value })}
                      className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Category</label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="cereal">Cereal / தானியம்</option>
                      <option value="pulse">Pulse / பயறு</option>
                      <option value="oilseed">Oilseed / எண்ணெய் வித்து</option>
                      <option value="commercial">Commercial / வணிகப் பயிர்</option>
                      <option value="horticulture">Horticulture / தோட்டக்கலை</option>
                      <option value="vegetable">Vegetable / காய்கறி</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Duration (Min – Max Days)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        placeholder="Min"
                        value={form.minDurationDays}
                        onChange={(e) => setForm({ ...form, minDurationDays: Number(e.target.value) })}
                        className="w-1/2 px-3.5 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                      />
                      <input
                        type="number"
                        placeholder="Max"
                        value={form.maxDurationDays}
                        onChange={(e) => setForm({ ...form, maxDurationDays: Number(e.target.value) })}
                        className="w-1/2 px-3.5 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Optimal Soil pH (Min – Max)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        step="0.1"
                        placeholder="pH Min"
                        value={form.optimalSoilPhMin}
                        onChange={(e) => setForm({ ...form, optimalSoilPhMin: Number(e.target.value) })}
                        className="w-1/2 px-3.5 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                      />
                      <input
                        type="number"
                        step="0.1"
                        placeholder="pH Max"
                        value={form.optimalSoilPhMax}
                        onChange={(e) => setForm({ ...form, optimalSoilPhMax: Number(e.target.value) })}
                        className="w-1/2 px-3.5 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Water Requirement (mm)
                    </label>
                    <input
                      type="number"
                      value={form.waterRequirementMm}
                      onChange={(e) => setForm({ ...form, waterRequirementMm: Number(e.target.value) })}
                      className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Average Yield per Acre (kg)
                    </label>
                    <input
                      type="number"
                      value={form.averageYieldPerAcreKg}
                      onChange={(e) => setForm({ ...form, averageYieldPerAcreKg: Number(e.target.value) })}
                      className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Key Cultivar Varieties (Comma Separated)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. GPU 28, ML 365, CO 15, Paiyur 2"
                    value={form.keyVarieties}
                    onChange={(e) => setForm({ ...form, keyVarieties: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Suitable Soil Types (Comma Separated)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Red Loam, Clay Loam, Sandy Loam"
                    value={form.suitableSoilTypes}
                    onChange={(e) => setForm({ ...form, suitableSoilTypes: e.target.value })}
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 text-xs font-bold rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm flex items-center gap-1.5 disabled:opacity-50 cursor-pointer active:scale-95"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Saving to Database...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Save Crop Species
                      </>
                    )}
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
