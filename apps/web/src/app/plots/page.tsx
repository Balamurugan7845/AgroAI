"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useAuth } from "@/lib/auth-context";
import {
  getPageDensityConfig,
  getEffectivePageLimit,
  ScreenDensityConfig,
  MANAGED_PAGES
} from "@/lib/page-density";
import {
  Layers,
  Plus,
  MapPin,
  Sprout,
  CheckCircle2,
  Sliders,
  Search,
  LayoutGrid,
  List,
  ChevronLeft,
  ChevronRight,
  Settings2,
  Calendar,
} from "lucide-react";

export default function PlotsPage() {
  const { user } = useAuth();
  const userRoleLower = (user?.role || "").toLowerCase().replace(/[\s-]/g, "_");
  const isAdmin = Boolean(user && ["super_admin", "superadmin", "admin"].includes(userRoleLower));
  const isStaff = Boolean(user && ["super_admin", "superadmin", "admin", "expert", "content_manager", "support_staff"].includes(userRoleLower));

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
    {
      id: "plot-3",
      farmName: "Cauvery Green Heritage Farm",
      name: "Plot 3 - Delta Terrace West",
      areaAcre: 1.8,
      soilType: "Red Sandy Loam",
      currentCrop: "Black Gram (VBN 8)",
      sowingDate: "20 Sep 2026",
      expectedHarvest: "15 Dec 2026",
      irrigation: "Sprinkler Irrigation",
      healthStatus: "Vegetative Branching",
    },
    {
      id: "plot-4",
      farmName: "Cauvery Green Heritage Farm",
      name: "Plot 4 - Riverbank Orchard",
      areaAcre: 2.0,
      soilType: "Alluvial Silt",
      currentCrop: "Banana (Grand Naine)",
      sowingDate: "10 Jun 2026",
      expectedHarvest: "10 Apr 2027",
      irrigation: "Drip Micro-tube System",
      healthStatus: "Shooting & Bunch Formation",
    },
    {
      id: "plot-5",
      farmName: "Cauvery Green Heritage Farm",
      name: "Plot 5 - Highland Pulses Block",
      areaAcre: 1.2,
      soilType: "Clay Loam",
      currentCrop: "Green Gram (CO 8)",
      sowingDate: "05 Oct 2026",
      expectedHarvest: "28 Dec 2026",
      irrigation: "Rainfed + Furrow",
      healthStatus: "Seedling Emergence",
    },
    {
      id: "plot-6",
      farmName: "Cauvery Green Heritage Farm",
      name: "Plot 6 - South Coconut Grove",
      areaAcre: 3.5,
      soilType: "Coastal Sandy Loam",
      currentCrop: "Coconut (West Coast Tall)",
      sowingDate: "Perennial (Planted 2021)",
      expectedHarvest: "Continuous Monthly",
      irrigation: "Basin Drip System",
      healthStatus: "Peak Nut Bearing",
    },
    {
      id: "plot-7",
      farmName: "Cauvery Green Heritage Farm",
      name: "Plot 7 - Solar Well Vegetable Patch",
      areaAcre: 1.0,
      soilType: "Organic Loam",
      currentCrop: "Tomato (PKM 1)",
      sowingDate: "12 Oct 2026",
      expectedHarvest: "15 Jan 2027",
      irrigation: "Solar Submersible Drip",
      healthStatus: "Vegetative Stage",
    },
  ]);

  // Responsive Density & Page Limits State
  const [densityConfig, setDensityConfig] = useState<ScreenDensityConfig>(MANAGED_PAGES.plots.defaultConfig);
  const [screenWidth, setScreenWidth] = useState(1280);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [adminLimitOverride, setAdminLimitOverride] = useState<number | null>(null);
  const plotsSectionRef = useRef<HTMLDivElement>(null);

  const [showModal, setShowModal] = useState(false);
  const [newPlotName, setNewPlotName] = useState("");
  const [newPlotArea, setNewPlotArea] = useState("1.5");
  const [newSoilType, setNewSoilType] = useState("Clay Loam");

  useEffect(() => {
    const cfg = getPageDensityConfig("plots");
    setDensityConfig(cfg);
    setViewMode(cfg.defaultViewMode || "grid");

    if (typeof window !== "undefined") {
      setScreenWidth(window.innerWidth);
      const handleResize = () => setScreenWidth(window.innerWidth);
      const handleDensityChange = (e: any) => {
        if (!e.detail?.pageId || e.detail.pageId === "plots") {
          const updated = getPageDensityConfig("plots");
          setDensityConfig(updated);
        }
      };
      window.addEventListener("resize", handleResize);
      window.addEventListener("agroai_density_changed", handleDensityChange);
      return () => {
        window.removeEventListener("resize", handleResize);
        window.removeEventListener("agroai_density_changed", handleDensityChange);
      };
    }
  }, []);

  const effectiveLimit = adminLimitOverride || getEffectivePageLimit(densityConfig, viewMode, screenWidth);

  const filteredPlots = useMemo(() => {
    if (!searchTerm.trim()) return plots;
    const q = searchTerm.toLowerCase();
    return plots.filter((p) =>
      p.name.toLowerCase().includes(q) ||
      p.currentCrop.toLowerCase().includes(q) ||
      p.soilType.toLowerCase().includes(q) ||
      p.farmName.toLowerCase().includes(q) ||
      p.irrigation.toLowerCase().includes(q)
    );
  }, [plots, searchTerm]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, effectiveLimit]);

  const totalPages = Math.max(1, Math.ceil(filteredPlots.length / effectiveLimit));
  const startIndex = (currentPage - 1) * effectiveLimit;
  const paginatedPlots = filteredPlots.slice(startIndex, startIndex + effectiveLimit);

  const handlePageChange = (p: number) => {
    setCurrentPage(p);
    if (plotsSectionRef.current) {
      plotsSectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const getGridClasses = () => {
    const mCols = densityConfig.mobileCols === 2 ? "grid-cols-2" : "grid-cols-1";
    const tCols = densityConfig.tabletCols === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2";
    const lCols = densityConfig.laptopCols === 4 ? "lg:grid-cols-4" : densityConfig.laptopCols === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2";
    const dCols = densityConfig.desktopCols === 5 ? "2xl:grid-cols-5" : densityConfig.desktopCols === 4 ? "2xl:grid-cols-4" : "2xl:grid-cols-3";
    return `grid ${mCols} ${tCols} ${lCols} ${dCols} gap-5`;
  };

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
            <div className="flex items-center gap-2 mb-1.5">
              <span className="p-1.5 rounded-xl bg-[#168653]/10 dark:bg-[#168653]/20 text-[#168653]">
                <Layers className="w-5 h-5" />
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-[#18251D] dark:text-[#F2F6F1]">
                Farm Plots &amp; Parcels
              </h1>
            </div>
            <p className="text-xs text-[#66746A] dark:text-[#A7B5AA]">
              Precision plot-level crop tracking, soil differences, localized irrigation control, and parcel demarcations.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {(isAdmin || isStaff) && (
              <Link
                href="/admin/settings#density-settings"
                className="px-3 py-2 text-xs font-bold rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
                title="Configure screen alignment, horizontal columns, and page limits in Admin Settings"
              >
                <Settings2 className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Admin Density Settings</span>
              </Link>
            )}

            <Link
              href="/plots/new"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#168653] to-[#00F5A0] text-slate-950 text-xs font-black shadow-md hover:opacity-95 transition-all cursor-pointer active:scale-95"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Add New Plot</span>
            </Link>
          </div>
        </div>

        {/* Plots Controls Bar */}
        <div ref={plotsSectionRef} className="space-y-4 scroll-mt-20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-[#19271F] border border-[#E3EAE2] dark:border-[#304438] shadow-xs">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Plots ({plots.length})
              </span>
              <span className="text-xs text-[#66746A] dark:text-[#A7B5AA]">
                &bull; Showing {filteredPlots.length > 0 ? startIndex + 1 : 0}–{Math.min(startIndex + effectiveLimit, filteredPlots.length)} of {filteredPlots.length}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Search */}
              <div className="relative min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filter plots by name, crop, soil..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl text-xs bg-slate-50 dark:bg-[#101A15] border border-[#E3EAE2] dark:border-[#304438] text-[#18251D] dark:text-[#F2F6F1] focus:outline-none focus:ring-1 focus:ring-[#168653]"
                />
              </div>

              {/* View Mode Toggle */}
              <div className="flex items-center p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`p-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    viewMode === "grid"
                      ? "bg-white dark:bg-slate-700 text-[#168653] dark:text-[#00F5A0] shadow-xs"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                  title="Grid View"
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={`p-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    viewMode === "list"
                      ? "bg-white dark:bg-slate-700 text-[#168653] dark:text-[#00F5A0] shadow-xs"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                  title="Table / List View"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>

              {/* Admin Limit Selector */}
              {(isAdmin || isStaff) && (
                <div className="flex items-center gap-1 text-xs">
                  <span className="text-[10px] font-bold text-slate-400 hidden sm:inline">Limit:</span>
                  <select
                    value={effectiveLimit}
                    onChange={(e) => setAdminLimitOverride(Number(e.target.value))}
                    className="px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-[#101A15] border border-[#E3EAE2] dark:border-[#304438] text-xs font-bold text-[#168653] dark:text-[#00F5A0] cursor-pointer"
                  >
                    {[4, 6, 8, 10, 12, 16].map((n) => (
                      <option key={n} value={n}>{n} / page</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* Plots Content (Grid vs Table) */}
          {filteredPlots.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white dark:bg-[#19271F] border border-[#E3EAE2] dark:border-[#304438] text-center space-y-2 text-xs text-slate-500">
              <Layers className="w-7 h-7 mx-auto text-slate-400" />
              <p className="font-bold">No plots match your search.</p>
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold"
                >
                  Clear search
                </button>
              )}
            </div>
          ) : viewMode === "list" ? (
            /* Table View Mode */
            <div className="rounded-2xl border border-[#E3EAE2] dark:border-[#304438] bg-white dark:bg-[#19271F] overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F7F9F5] dark:bg-[#101A15] border-b border-[#E3EAE2] dark:border-[#304438] text-[10px] font-extrabold uppercase text-[#66746A] dark:text-[#A7B5AA]">
                    <tr>
                      <th className="py-3 px-4">Plot Name</th>
                      <th className="py-3 px-4">Farm Parcel</th>
                      <th className="py-3 px-4">Area</th>
                      <th className="py-3 px-4">Current Crop</th>
                      <th className="py-3 px-4">Soil Classification</th>
                      <th className="py-3 px-4">Health Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E3EAE2] dark:divide-[#304438]">
                    {paginatedPlots.map((plot) => (
                      <tr key={plot.id} className="hover:bg-[#F7F9F5] dark:hover:bg-[#101A15]/60 transition-colors">
                        <td className="py-3 px-4 font-bold text-[#18251D] dark:text-[#F2F6F1]">
                          {plot.name}
                        </td>
                        <td className="py-3 px-4 text-[#66746A] dark:text-[#A7B5AA]">
                          {plot.farmName}
                        </td>
                        <td className="py-3 px-4 font-mono font-bold text-[#168653] dark:text-[#00F5A0]">
                          {plot.areaAcre} Acres
                        </td>
                        <td className="py-3 px-4 font-semibold text-[#18251D] dark:text-[#F2F6F1]">
                          {plot.currentCrop}
                        </td>
                        <td className="py-3 px-4 text-[#66746A] dark:text-[#A7B5AA]">
                          {plot.soilType}
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded-full bg-[#168653]/15 text-[#168653] dark:text-[#00F5A0] text-[10px] font-bold">
                            {plot.healthStatus}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <Link
                            href="/crop-calendar"
                            className="text-xs font-bold text-[#168653] hover:underline"
                          >
                            Calendar &rarr;
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* Grid View Mode */
            <div className={getGridClasses()}>
              {paginatedPlots.map((plot) => (
                <div
                  key={plot.id}
                  className="p-5 rounded-2xl bg-white dark:bg-[#19271F] border border-[#E3EAE2] dark:border-[#304438] shadow-xs space-y-4 hover:border-[#86B94A] transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-[#18251D] dark:text-[#F2F6F1]">{plot.name}</h3>
                        <div className="text-[11px] text-[#66746A] dark:text-[#A7B5AA] flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 text-[#168653]" /> {plot.farmName}
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-[#168653]/15 text-[#168653] dark:text-[#00F5A0] text-[10px] font-bold shrink-0">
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
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1 border-t border-[#E3EAE2] dark:border-[#304438]">
                    <span className="text-[11px] text-[#168653] dark:text-[#00F5A0] font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {plot.healthStatus}
                    </span>
                    <Link
                      href="/crop-calendar"
                      className="text-xs font-semibold text-[#168653] dark:text-[#00F5A0] hover:underline"
                    >
                      View Calendar &rarr;
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination Controls */}
          {filteredPlots.length > 0 && totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-[#E3EAE2] dark:border-[#304438]">
              <span className="text-xs text-[#66746A] dark:text-[#A7B5AA]">
                Page <strong className="text-[#18251D] dark:text-[#F2F6F1]">{currentPage}</strong> of <strong className="text-[#18251D] dark:text-[#F2F6F1]">{totalPages}</strong> &bull; ({filteredPlots.length} total plots)
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage <= 1}
                  className="px-3 py-1.5 rounded-xl border border-[#E3EAE2] dark:border-[#304438] text-xs font-bold text-slate-700 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1 transition-all cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
                  const isCurrent = p === currentPage;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => handlePageChange(p)}
                      className={`w-8 h-8 rounded-xl text-xs font-bold flex items-center justify-center transition-all cursor-pointer ${
                        isCurrent
                          ? "bg-[#168653] text-white shadow-xs"
                          : "border border-[#E3EAE2] dark:border-[#304438] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage >= totalPages}
                  className="px-3 py-1.5 rounded-xl border border-[#E3EAE2] dark:border-[#304438] text-xs font-bold text-slate-700 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1 transition-all cursor-pointer disabled:cursor-not-allowed"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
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
