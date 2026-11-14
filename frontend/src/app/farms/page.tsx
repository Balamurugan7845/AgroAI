"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth-context";
import { api } from "@/lib/api-client";
import { Farm, Plot } from "@/lib/types";
import {
  getPageDensityConfig,
  getEffectivePageLimit,
  ScreenDensityConfig,
  MANAGED_PAGES
} from "@/lib/page-density";
import {
  MapPin,
  Plus,
  Trash2,
  Droplets,
  Layers,
  Sprout,
  X,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Compass,
  ArrowRight,
  Search,
  LayoutGrid,
  List,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  Settings2,
} from "lucide-react";

export default function FarmsPage() {
  const { t } = useI18n();
  const { user } = useAuth();
  const userRoleLower = (user?.role || "").toLowerCase().replace(/[\s-]/g, "_");
  const isAdmin = Boolean(user && ["super_admin", "superadmin", "admin"].includes(userRoleLower));
  const isStaff = Boolean(user && ["super_admin", "superadmin", "admin", "expert", "content_manager", "support_staff"].includes(userRoleLower));

  const [farms, setFarms] = useState<Farm[]>([]);
  const [selectedFarm, setSelectedFarm] = useState<Farm | null>(null);
  const [plots, setPlots] = useState<Plot[]>([]);
  const [loading, setLoading] = useState(true);

  // Responsive Density & Page Limits State
  const [densityConfig, setDensityConfig] = useState<ScreenDensityConfig>(MANAGED_PAGES.farms.defaultConfig);
  const [screenWidth, setScreenWidth] = useState(1280);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [adminLimitOverride, setAdminLimitOverride] = useState<number | null>(null);
  const farmsSectionRef = useRef<HTMLDivElement>(null);

  // Modal States
  const [showFarmModal, setShowFarmModal] = useState(false);
  const [showPlotModal, setShowPlotModal] = useState(false);

  // Form Fields - Farm
  const [farmName, setFarmName] = useState("");
  const [locationName, setLocationName] = useState("");
  const [state, setState] = useState("Tamil Nadu");
  const [district, setDistrict] = useState("Thanjavur");
  const [totalArea, setTotalArea] = useState("5.5");
  const [areaUnit, setAreaUnit] = useState("acre");
  const [waterSource, setWaterSource] = useState("canal");
  const [irrigationMethod, setIrrigationMethod] = useState("drip");
  const [farmNotes, setFarmNotes] = useState("");

  // Form Fields - Plot
  const [plotName, setPlotName] = useState("");
  const [plotArea, setPlotArea] = useState("1.5");
  const [plotUnit, setPlotUnit] = useState("acre");
  const [soilType, setSoilType] = useState("clay_loam");
  const [growthStage, setGrowthStage] = useState("vegetative");

  // Traditional Tamil Nadu Land Unit Converter State
  const [calcVal, setCalcVal] = useState<string>("1");
  const [calcUnit, setCalcUnit] = useState<string>("acre");

  const calcNum = parseFloat(calcVal) || 0;
  const unitToSqm: Record<string, number> = {
    acre: 4046.856,
    maa: 1337.804,
    kuzhi: 13.378,
    cent: 40.4686,
    kani: 5351.215,
    hectare: 10000.0,
    ground: 222.967,
    sq_meter: 1.0,
  };
  const currentSqm = calcNum * (unitToSqm[calcUnit] || 4046.856);

  useEffect(() => {
    loadFarms();

    const cfg = getPageDensityConfig("farms");
    setDensityConfig(cfg);
    setViewMode(cfg.defaultViewMode || "grid");

    if (typeof window !== "undefined") {
      setScreenWidth(window.innerWidth);
      const handleResize = () => setScreenWidth(window.innerWidth);
      const handleDensityChange = (e: any) => {
        if (!e.detail?.pageId || e.detail.pageId === "farms") {
          const updated = getPageDensityConfig("farms");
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

  const filteredFarms = useMemo(() => {
    if (!searchTerm.trim()) return farms;
    const q = searchTerm.toLowerCase();
    return farms.filter((f) =>
      (f.name || "").toLowerCase().includes(q) ||
      (f.location_name || "").toLowerCase().includes(q) ||
      (f.district || "").toLowerCase().includes(q) ||
      (f.irrigation_method || "").toLowerCase().includes(q)
    );
  }, [farms, searchTerm]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, effectiveLimit]);

  const totalPages = Math.max(1, Math.ceil(filteredFarms.length / effectiveLimit));
  const startIndex = (currentPage - 1) * effectiveLimit;
  const paginatedFarms = filteredFarms.slice(startIndex, startIndex + effectiveLimit);

  const handlePageChange = (p: number) => {
    setCurrentPage(p);
    if (farmsSectionRef.current) {
      farmsSectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const getGridClasses = () => {
    const mCols = densityConfig.mobileCols === 2 ? "grid-cols-2" : "grid-cols-1";
    const tCols = densityConfig.tabletCols === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2";
    const lCols = densityConfig.laptopCols === 4 ? "lg:grid-cols-4" : densityConfig.laptopCols === 2 ? "lg:grid-cols-2" : "lg:grid-cols-3";
    const dCols = densityConfig.desktopCols === 5 ? "2xl:grid-cols-5" : densityConfig.desktopCols === 4 ? "2xl:grid-cols-4" : "2xl:grid-cols-3";
    return `grid ${mCols} ${tCols} ${lCols} ${dCols} gap-4`;
  };

  const loadFarms = async () => {
    setLoading(true);
    try {
      const data = await api.get<Farm[]>("/farms");
      setFarms(data);
      if (data.length > 0) {
        selectFarm(data[0]);
      }
    } catch (err) {
      console.error("Error fetching farms:", err);
    } finally {
      setLoading(false);
    }
  };

  const selectFarm = async (farm: Farm) => {
    setSelectedFarm(farm);
    try {
      const plotData = await api.get<Plot[]>(`/farms/${farm.id}/plots`);
      setPlots(plotData);
    } catch (err) {
      console.error("Error fetching plots:", err);
    }
  };

  const handleCreateFarm = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post<Farm>("/farms", {
        name: farmName,
        location_name: locationName || `${district} Agrarian Zone`,
        state,
        district,
        total_area: parseFloat(totalArea),
        area_unit: areaUnit,
        water_source: waterSource,
        irrigation_method: irrigationMethod,
        notes: farmNotes,
      });
      setShowFarmModal(false);
      setFarmName("");
      setLocationName("");
      loadFarms();
    } catch (err: any) {
      alert(err.message || "Failed to create farm");
    }
  };

  const handleDeleteFarm = async (farmId: number) => {
    if (!confirm("Are you sure you want to remove this farm profile? Associated plots and records will be deleted.")) return;
    try {
      await api.delete(`/farms/${farmId}`);
      loadFarms();
    } catch (err: any) {
      alert(err.message || "Failed to delete farm");
    }
  };

  const handleCreatePlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFarm) return;
    try {
      await api.post<Plot>(`/farms/${selectedFarm.id}/plots`, {
        name: plotName,
        area: parseFloat(plotArea),
        area_unit: plotUnit,
        soil_type: soilType,
        growth_stage: growthStage,
      });
      setShowPlotModal(false);
      setPlotName("");
      selectFarm(selectedFarm);
    } catch (err: any) {
      alert(err.message || "Failed to create plot");
    }
  };

  const handleDeletePlot = async (plotId: number) => {
    if (!confirm("Are you sure you want to delete this plot?")) return;
    try {
      await api.delete(`/plots/${plotId}`);
      if (selectedFarm) selectFarm(selectedFarm);
    } catch (err: any) {
      alert(err.message || "Failed to delete plot");
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-7xl mx-auto pb-12">
        {/* Header Hero Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white shadow-lg border border-emerald-800/40">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-emerald-300" />
                Land Parcel Management
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/20 border border-blue-400/30 text-blue-200">
                {farms.length} {farms.length === 1 ? "Farm" : "Farms"} Registered
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {t.farms} & Land Plots
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/80 mt-1 max-w-2xl leading-relaxed">
              Manage your agricultural holdings, survey boundaries, irrigation channels, and compartmentalized crop plots.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {(isAdmin || isStaff) && (
              <Link
                href="/admin/settings#density-settings"
                className="px-3.5 py-2 text-xs font-bold rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
                title="Configure screen alignment, horizontal columns, and page limits in Admin Settings"
              >
                <Settings2 className="w-4 h-4 text-amber-400" />
                <span>Admin Density Settings</span>
              </Link>
            )}

            <Link
              href="/farms/new"
              className="px-4 py-2.5 text-xs font-black rounded-xl bg-gradient-to-r from-[#168653] to-[#00F5A0] text-slate-950 shadow-md hover:opacity-95 transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>{t.createFarm}</span>
            </Link>
          </div>
        </div>

        {/* Farms Grid / Cards Section */}
        <div ref={farmsSectionRef} className="space-y-4 scroll-mt-20">
          {/* Section Header with Controls */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-[#00F5A0] flex items-center justify-center font-bold">
                <Compass className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                  <span>Registered Farms ({farms.length})</span>
                  <span className="text-[10px] text-emerald-600 dark:text-[#00F5A0] font-normal normal-case">
                    (பதிவு செய்யப்பட்ட பண்ணைகள்)
                  </span>
                </h2>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Click a card to switch active plots &bull; Showing {filteredFarms.length > 0 ? startIndex + 1 : 0}–{Math.min(startIndex + effectiveLimit, filteredFarms.length)} of {filteredFarms.length}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Search Bar */}
              <div className="relative min-w-[200px] flex-1 sm:flex-none">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filter farms by name or district..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {/* View Mode Toggle */}
              <div className="flex items-center p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`p-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    viewMode === "grid"
                      ? "bg-white dark:bg-slate-700 text-emerald-600 dark:text-[#00F5A0] shadow-xs"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-900"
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
                      ? "bg-white dark:bg-slate-700 text-emerald-600 dark:text-[#00F5A0] shadow-xs"
                      : "text-slate-500 dark:text-slate-400 hover:text-slate-900"
                  }`}
                  title="Table / List View"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>

              {/* Admin Quick Per-Page Dropdown */}
              {(isAdmin || isStaff) && (
                <div className="flex items-center gap-1 text-xs">
                  <span className="text-[10px] font-bold text-slate-400 hidden sm:inline">Limit:</span>
                  <select
                    value={effectiveLimit}
                    onChange={(e) => setAdminLimitOverride(Number(e.target.value))}
                    className="px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-emerald-700 dark:text-[#00F5A0] cursor-pointer"
                    title="Admin override for items per page"
                  >
                    {[4, 6, 8, 10, 12, 16, 20].map((n) => (
                      <option key={n} value={n}>{n} / page</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* Farms List / Grid Rendering */}
          {loading ? (
            <div className="py-12 text-center space-y-2">
              <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs text-slate-400">Loading registered farms...</p>
            </div>
          ) : filteredFarms.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-3">
              <MapPin className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                {searchTerm ? `No farms match "${searchTerm}"` : "No registered farms found"}
              </p>
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="px-3 py-1 text-xs font-bold rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                >
                  Clear Filter
                </button>
              )}
            </div>
          ) : viewMode === "list" ? (
            /* Table View Mode */
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <tr>
                      <th className="py-3 px-4">Farm Name</th>
                      <th className="py-3 px-4">Location &amp; District</th>
                      <th className="py-3 px-4">Total Area</th>
                      <th className="py-3 px-4">Irrigation Method</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {paginatedFarms.map((farm) => {
                      const isSelected = selectedFarm?.id === farm.id;
                      return (
                        <tr
                          key={farm.id}
                          onClick={() => selectFarm(farm)}
                          className={`cursor-pointer transition-colors ${
                            isSelected
                              ? "bg-emerald-500/10 dark:bg-emerald-950/30 font-semibold"
                              : "hover:bg-slate-50 dark:hover:bg-slate-800/40"
                          }`}
                        >
                          <td className="py-3 px-4 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                            <span>{farm.name}</span>
                          </td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                            {farm.location_name}, {farm.district}
                          </td>
                          <td className="py-3 px-4 font-mono font-bold text-emerald-700 dark:text-[#00F5A0]">
                            {farm.total_area} {farm.area_unit}
                          </td>
                          <td className="py-3 px-4 capitalize text-slate-600 dark:text-slate-300">
                            {farm.irrigation_method || "Drip"}
                          </td>
                          <td className="py-3 px-4">
                            {isSelected ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                Active
                              </span>
                            ) : (
                              <span className="text-[10px] text-slate-400">Click to activate</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteFarm(farm.id);
                              }}
                              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-lg transition-colors"
                              title="Delete Farm"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* Grid View Mode */
            <div className={getGridClasses()}>
              {paginatedFarms.map((farm) => {
                const isSelected = selectedFarm?.id === farm.id;
                const isHorizontal = densityConfig.cardOrientation === "horizontal";

                return (
                  <div
                    key={farm.id}
                    onClick={() => selectFarm(farm)}
                    className={`p-5 rounded-2xl cursor-pointer transition-all relative overflow-hidden ${
                      isHorizontal ? "flex flex-col sm:flex-row sm:items-center justify-between gap-4" : ""
                    } ${
                      isSelected
                        ? "border-2 border-emerald-500 bg-white dark:bg-slate-900 shadow-lg dark:shadow-emerald-950/40 ring-2 ring-emerald-500/30"
                        : "border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-300 dark:hover:border-slate-700 shadow-xs hover:shadow-md"
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-bold text-slate-900 dark:text-white text-base truncate">
                              {farm.name}
                            </h3>
                            {isSelected && (
                              <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 flex items-center gap-1 shrink-0">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                Active
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="truncate">{farm.location_name}, {farm.district}</span>
                          </p>
                        </div>

                        {!isHorizontal && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteFarm(farm.id);
                            }}
                            title="Remove farm"
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-lg transition-colors shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500 block">
                            Total Area
                          </span>
                          <span className="font-bold text-slate-900 dark:text-slate-100 text-sm">
                            {farm.total_area} {farm.area_unit}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500 block">
                            Irrigation Mode
                          </span>
                          <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm capitalize flex items-center gap-1">
                            <Droplets className="w-3.5 h-3.5" />
                            {farm.irrigation_method || "Drip"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {isHorizontal && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteFarm(farm.id);
                        }}
                        title="Remove farm"
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-lg transition-colors self-end sm:self-center shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination Controls */}
          {filteredFarms.length > 0 && totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Page <strong className="text-slate-900 dark:text-white">{currentPage}</strong> of <strong className="text-slate-900 dark:text-white">{totalPages}</strong> &bull; ({filteredFarms.length} total farms)
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage <= 1}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1 transition-all cursor-pointer disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
                  if (totalPages > 7) {
                    if (p !== 1 && p !== totalPages && Math.abs(p - currentPage) > 2) {
                      if (p === 2 || p === totalPages - 1) {
                        return <span key={p} className="px-1 text-slate-400 text-xs">&hellip;</span>;
                      }
                      return null;
                    }
                  }

                  const isCurrent = p === currentPage;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => handlePageChange(p)}
                      className={`w-8 h-8 rounded-xl text-xs font-bold flex items-center justify-center transition-all cursor-pointer ${
                        isCurrent
                          ? "bg-[#168653] text-white shadow-xs"
                          : "border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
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
                  className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1 transition-all cursor-pointer disabled:cursor-not-allowed"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Selected Farm Plots Section */}
        {selectedFarm && (
          <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Layers className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  <span>Plots under {selectedFarm.name}</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Holding Total: {selectedFarm.total_area} {selectedFarm.area_unit} ({Math.round(selectedFarm.area_in_sqm || 0).toLocaleString()} m²) &bull; {plots.length} Active Compartments
                </p>
              </div>

              <Link
                href={selectedFarm ? `/plots/new?farmId=${selectedFarm.id}` : "/plots/new"}
                className="px-4 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-[#168653] to-[#00F5A0] text-slate-950 shadow-xs hover:opacity-95 flex items-center gap-1.5 transition-all self-start sm:self-auto cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>{t.addPlot}</span>
              </Link>
            </div>

            {plots.length === 0 ? (
              <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500 dark:text-slate-400">
                No plots created in this farm yet. Click &quot;Add Plot&quot; to divide your land parcel into crop sections.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {plots.map((plot) => (
                  <div
                    key={plot.id}
                    className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs hover:border-emerald-400 dark:hover:border-emerald-600 hover:shadow-md transition-all"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-bold text-slate-900 dark:text-white text-sm">{plot.name}</h4>
                        <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-800/60 px-2.5 py-0.5 rounded-lg mt-1.5 inline-block">
                          {plot.area} {plot.area_unit} ({Math.round(plot.area_in_sqm)} m²)
                        </span>
                      </div>
                      <button
                        onClick={() => handleDeletePlot(plot.id)}
                        title="Remove plot"
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300 pt-3 border-t border-slate-100 dark:border-slate-800">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400 dark:text-slate-500">Soil Type:</span>
                        <span className="font-semibold text-slate-900 dark:text-slate-100 capitalize">
                          {plot.soil_type?.replace("_", " ") || "Unknown"}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400 dark:text-slate-500">Current Crop:</span>
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {plot.current_crop || "Ponni Paddy"}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400 dark:text-slate-500">Growth Stage:</span>
                        <span className="font-semibold text-emerald-600 dark:text-emerald-400 capitalize px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/50">
                          {plot.growth_stage ? plot.growth_stage.replace("_", " ") : "Vegetative"}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tamil Nadu Traditional Land Measurement Calculator */}
        <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
                <Compass className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <span>Tamil Nadu Land Measurement Calculator / நில அளவை மாற்றி</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Convert between regional Tamil agricultural measurements (Maa, Kuzhi, Kani, Cent) and standard Acres/Hectares.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <input
                type="number"
                min="0.01"
                step="any"
                value={calcVal}
                onChange={(e) => setCalcVal(e.target.value)}
                className="w-24 px-3 py-1.5 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
              />
              <select
                value={calcUnit}
                onChange={(e) => setCalcUnit(e.target.value)}
                className="px-3 py-1.5 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white [color-scheme:light] dark:[color-scheme:dark]"
              >
                <option value="acre">Acres (ஏக்கர்)</option>
                <option value="maa">Maa (மா)</option>
                <option value="kuzhi">Kuzhi (குழி)</option>
                <option value="cent">Cents (சென்ட்)</option>
                <option value="kani">Kani (காணி)</option>
                <option value="hectare">Hectares (ஹெக்டேர்)</option>
                <option value="ground">Ground (கிரவுண்ட்)</option>
                <option value="sq_meter">m² (சதுர மீட்டர்)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 text-center">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 block mb-0.5">மா (Maa)</span>
              <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                {(currentSqm / 1337.804).toFixed(2)}
              </span>
              <span className="text-[9px] text-slate-400 block mt-0.5">100 குழி / Maa</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 block mb-0.5">குழி (Kuzhi)</span>
              <span className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
                {(currentSqm / 13.378).toFixed(1)}
              </span>
              <span className="text-[9px] text-slate-400 block mt-0.5">144 sq ft / குழி</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 block mb-0.5">ஏக்கர் (Acre)</span>
              <span className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
                {(currentSqm / 4046.856).toFixed(2)}
              </span>
              <span className="text-[9px] text-slate-400 block mt-0.5">3 மா / 300 குழி</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 block mb-0.5">சென்ட் (Cent)</span>
              <span className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
                {(currentSqm / 40.4686).toFixed(2)}
              </span>
              <span className="text-[9px] text-slate-400 block mt-0.5">3 குழி / Cent</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 block mb-0.5">காணி (Kani)</span>
              <span className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
                {(currentSqm / 5351.215).toFixed(2)}
              </span>
              <span className="text-[9px] text-slate-400 block mt-0.5">4 மா / 1.32 acre</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 block mb-0.5">ஹெக்டேர் (Hectare)</span>
              <span className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
                {(currentSqm / 10000.0).toFixed(3)}
              </span>
              <span className="text-[9px] text-slate-400 block mt-0.5">10,000 m²</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
              <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 block mb-0.5">m² (சதுர மீட்டர்)</span>
              <span className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
                {Math.round(currentSqm).toLocaleString()}
              </span>
              <span className="text-[9px] text-slate-400 block mt-0.5">Total Sq. Metres</span>
            </div>
          </div>
        </div>

        {/* Modal: Create Farm */}
        {showFarmModal && (
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Plus className="w-4 h-4 text-emerald-600" />
                  <span>{t.createFarm}</span>
                </h3>
                <button
                  onClick={() => setShowFarmModal(false)}
                  aria-label="Close modal"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateFarm} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Farm Name
                  </label>
                  <input
                    type="text"
                    value={farmName}
                    onChange={(e) => setFarmName(e.target.value)}
                    required
                    placeholder="e.g. Cauvery Delta Green Farm"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">State</label>
                    <input
                      type="text"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      required
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">District</label>
                    <input
                      type="text"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      required
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Total Area</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.1"
                      value={totalArea}
                      onChange={(e) => setTotalArea(e.target.value)}
                      required
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Area Unit</label>
                    <select
                      value={areaUnit}
                      onChange={(e) => setAreaUnit(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 [color-scheme:light] dark:[color-scheme:dark]"
                    >
                      <option value="acre">Acres / ஏக்கர் (1 acre = 3 மா = 100 சென்ட்)</option>
                      <option value="maa">Maa / மா (1 மா = 100 குழி ≈ 33 Cents)</option>
                      <option value="kuzhi">Kuzhi / குழி (1 குழி = 144 sq ft = 13.38 m²)</option>
                      <option value="cent">Cents / சென்ட் (1 cent = 3 குழி = 435.6 sq ft)</option>
                      <option value="kani">Kani / காணி (1 காணி = 4 மா ≈ 1.32 ஏக்கர்)</option>
                      <option value="hectare">Hectares / ஹெக்டேர் (1 ha = 10,000 m² = 2.47 Acres)</option>
                      <option value="ground">Ground / கிரவுண்ட் (2,400 sq ft)</option>
                      <option value="sq_meter">Square Metres / சதுர மீட்டர் (m²)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Water Source</label>
                    <select
                      value={waterSource}
                      onChange={(e) => setWaterSource(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white [color-scheme:light] dark:[color-scheme:dark]"
                    >
                      <option value="canal">Canal Irrigation (Perennial)</option>
                      <option value="borewell">Borewell</option>
                      <option value="open_well">Open Well</option>
                      <option value="river">River / Stream</option>
                      <option value="rainfed">Rainfed (Dryland)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Irrigation Method</label>
                    <select
                      value={irrigationMethod}
                      onChange={(e) => setIrrigationMethod(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white [color-scheme:light] dark:[color-scheme:dark]"
                    >
                      <option value="drip">Drip Irrigation (90% Eff)</option>
                      <option value="sprinkler">Sprinkler (75% Eff)</option>
                      <option value="furrow">Furrow / Raised Bed (60% Eff)</option>
                      <option value="flood">Surface Flood (50% Eff)</option>
                    </select>
                  </div>
                </div>

                <div className="pt-3 flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setShowFarmModal(false)}
                    className="px-4 py-2.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors"
                  >
                    Save Farm
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Add Plot */}
        {showPlotModal && (
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-emerald-600" />
                  <span>{t.addPlot}</span>
                </h3>
                <button
                  onClick={() => setShowPlotModal(false)}
                  aria-label="Close modal"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreatePlot} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Plot / Block Name
                  </label>
                  <input
                    type="text"
                    value={plotName}
                    onChange={(e) => setPlotName(e.target.value)}
                    required
                    placeholder="e.g. Plot D - Sugarcane Field"
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Plot Area</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.05"
                      value={plotArea}
                      onChange={(e) => setPlotArea(e.target.value)}
                      required
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Unit</label>
                    <select
                      value={plotUnit}
                      onChange={(e) => setPlotUnit(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white [color-scheme:light] dark:[color-scheme:dark]"
                    >
                      <option value="acre">Acres / ஏக்கர்</option>
                      <option value="maa">Maa / மா (1 மா = 100 குழி)</option>
                      <option value="kuzhi">Kuzhi / குழி (144 sq ft)</option>
                      <option value="cent">Cents / சென்ட் (3 குழி)</option>
                      <option value="kani">Kani / காணி (4 மா)</option>
                      <option value="hectare">Hectares / ஹெக்டேர்</option>
                      <option value="ground">Ground / கிரவுண்ட்</option>
                      <option value="sq_meter">m² / சதுர மீட்டர்</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Soil Type</label>
                  <select
                    value={soilType}
                    onChange={(e) => setSoilType(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white [color-scheme:light] dark:[color-scheme:dark]"
                  >
                    <option value="clay_loam">Clay Loam (Rich water & nutrient retention)</option>
                    <option value="loam">Loam (Optimal drainage & aeration)</option>
                    <option value="red_sandy">Red Sandy Loam (Warm, light texture)</option>
                    <option value="black_cotton">Black Cotton / Vertisol (High clay, expansive)</option>
                    <option value="alluvial">Alluvial (High natural fertility)</option>
                    <option value="clay">Heavy Clay</option>
                    <option value="sandy">Sandy Soil</option>
                  </select>
                </div>

                <div className="pt-3 flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setShowPlotModal(false)}
                    className="px-4 py-2.5 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors"
                  >
                    Save Plot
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
