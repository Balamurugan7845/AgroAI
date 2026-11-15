"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { apiRequest } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import {
  getPageDensityConfig,
  getEffectivePageLimit,
  ScreenDensityConfig,
  MANAGED_PAGES
} from "@/lib/page-density";
import { formatCurrency } from "@/lib/utils";
import {
  Sprout,
  Layers,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Info,
  Calculator,
  Plus,
  Package,
  History,
  AlertTriangle,
  RefreshCw,
  Clock,
  Sparkles,
  Search,
  Check,
  Calendar,
  X,
  TrendingDown,
  TrendingUp,
  Settings2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

interface FertilizerProduct {
  id: string;
  name: string;
  category: string;
  nitrogenPercent: number;
  phosphorusPercent: number;
  potassiumPercent: number;
  manufacturer?: string;
  packageSizeKg: number;
  defaultPriceInr: number;
  pricePerKgInr: number;
  applicationMethod?: string;
  guidelines?: string;
}

interface InventoryItem {
  id: string;
  fertilizerName: string;
  category: string;
  batchNumber?: string;
  supplier?: string;
  purchaseDate: string;
  expiryDate?: string;
  quantityPurchasedKg: number;
  availableStockKg: number;
  unitCostInrPerKg: number;
  storageLocation?: string;
  status: "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK" | "EXPIRED";
}

interface CropCycle {
  id: string;
  cropName: string;
  season: string;
  cultivatedArea: number;
  areaUnit: string;
  plot: { name: string };
  fertilizerApplications?: any[];
}

export default function FertilizerGuidancePage() {
  const { user } = useAuth();
  const userRoleLower = (user?.role || "").toLowerCase().replace(/[\s-]/g, "_");
  const isAdmin = Boolean(user && ["super_admin", "superadmin", "admin"].includes(userRoleLower));
  const isStaff = Boolean(user && ["super_admin", "superadmin", "admin", "expert", "content_manager", "support_staff"].includes(userRoleLower));

  const [activeTab, setActiveTab] = useState<"recommendation" | "inventory" | "applications" | "catalogue">("recommendation");

  // Responsive Density & Page Limits State
  const [densityConfig, setDensityConfig] = useState<ScreenDensityConfig>(MANAGED_PAGES.fertilizer.defaultConfig);
  const [screenWidth, setScreenWidth] = useState(1280);
  const [cataloguePage, setCataloguePage] = useState(1);
  const [inventoryPage, setInventoryPage] = useState(1);
  const [adminLimitOverride, setAdminLimitOverride] = useState<number | null>(null);

  // Farm & Cycle Context
  const [farms, setFarms] = useState<any[]>([]);
  const [selectedFarmId, setSelectedFarmId] = useState<string>("");
  const [cropCycles, setCropCycles] = useState<CropCycle[]>([]);
  const [selectedCycleId, setSelectedCycleId] = useState<string>("");

  // Recommendation State
  const [crop, setCrop] = useState("Paddy (Rice)");
  const [area, setArea] = useState<number>(2.5);
  const [soilNitrogen, setSoilNitrogen] = useState<number>(240);
  const [soilPhosphorus, setSoilPhosphorus] = useState<number>(18);
  const [soilPotassium, setSoilPotassium] = useState<number>(210);
  const [soilPh, setSoilPh] = useState<number>(6.8);
  const [recLoading, setRecLoading] = useState<boolean>(false);
  const [recommendationResult, setRecommendationResult] = useState<any>(null);

  // Inventory State
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [inventoryAlerts, setInventoryAlerts] = useState<any[]>([]);
  const [showPurchaseModal, setShowPurchaseModal] = useState<boolean>(false);
  const [purchaseName, setPurchaseName] = useState<string>("Urea (46-0-0)");
  const [purchaseQty, setPurchaseQty] = useState<number>(100);
  const [purchaseCostPerKg, setPurchaseCostPerKg] = useState<number>(5.92);
  const [purchaseSupplier, setPurchaseSupplier] = useState<string>("TNAU Primary Agri Cooperative");
  const [purchaseLocation, setPurchaseLocation] = useState<string>("Main Farm Shed");

  // Application State
  const [showApplyModal, setShowApplyModal] = useState<boolean>(false);
  const [applyFertilizerName, setApplyFertilizerName] = useState<string>("Urea (46-0-0)");
  const [applyQty, setApplyQty] = useState<number>(25);
  const [applyMethod, setApplyMethod] = useState<string>("TOP_DRESSING");
  const [applyStage, setApplyStage] = useState<string>("TILLERING");
  const [applyCost, setApplyCost] = useState<number>(150);
  const [recentApplications, setRecentApplications] = useState<any[]>([]);

  // Catalogue State
  const [catalogue, setCatalogue] = useState<FertilizerProduct[]>([]);
  const [catalogueCategory, setCatalogueCategory] = useState<string>("ALL");
  const [catalogueSearch, setCatalogueSearch] = useState<string>("");

  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    const cfg = getPageDensityConfig("fertilizer");
    setDensityConfig(cfg);

    if (typeof window !== "undefined") {
      setScreenWidth(window.innerWidth);
      const handleResize = () => setScreenWidth(window.innerWidth);
      const handleDensityChange = (e: any) => {
        if (!e.detail?.pageId || e.detail.pageId === "fertilizer") {
          const updated = getPageDensityConfig("fertilizer");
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

  useEffect(() => {
    loadFarmsAndCatalogue();
  }, []);

  const loadFarmsAndCatalogue = async () => {
    try {
      const [farmsData, catData] = await Promise.all([
        apiRequest<any>("/farms").catch(() => []),
        apiRequest<any>("/fertilizers/catalogue").catch(() => ({ catalogue: [] })),
      ]);

      const farmList = Array.isArray(farmsData) ? farmsData : farmsData?.farms || [];
      setFarms(farmList);
      if (farmList.length > 0) {
        setSelectedFarmId(farmList[0].id);
        loadFarmData(farmList[0].id);
      }

      if (catData?.catalogue) {
        setCatalogue(catData.catalogue);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const loadFarmData = async (farmId: string) => {
    try {
      const [invData, alertsData, cyclesData] = await Promise.all([
        apiRequest<any>(`/fertilizers/inventory?farmId=${farmId}`).catch(() => ({ inventory: [] })),
        apiRequest<any>(`/fertilizers/inventory/alerts?farmId=${farmId}`).catch(() => ({ alerts: [] })),
        apiRequest<any>(`/crop-cycles?farmId=${farmId}`).catch(() => ({ cycles: [] })),
      ]);

      if (invData?.inventory) setInventory(invData.inventory);
      if (alertsData?.alerts) setInventoryAlerts(alertsData.alerts);
      if (cyclesData?.cycles) {
        setCropCycles(cyclesData.cycles);
        if (cyclesData.cycles.length > 0) {
          setSelectedCycleId(cyclesData.cycles[0].id);
          if (cyclesData.cycles[0].fertilizerApplications) {
            setRecentApplications(cyclesData.cycles[0].fertilizerApplications);
          }
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (selectedCycleId && cropCycles.length > 0) {
      const matched = cropCycles.find((c) => c.id === selectedCycleId);
      if (matched?.fertilizerApplications) {
        setRecentApplications(matched.fertilizerApplications);
      }
    }
  }, [selectedCycleId, cropCycles]);

  const handleGenerateRecommendation = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setRecLoading(true);
    try {
      const res = await apiRequest<any>("/fertilizers/recommendation", {
        method: "POST",
        body: JSON.stringify({
          crop,
          cultivatedAreaAcre: Number(area),
          soilPh: Number(soilPh),
          availableNitrogenKgPerHa: Number(soilNitrogen),
          availablePhosphorusKgPerHa: Number(soilPhosphorus),
          availablePotassiumKgPerHa: Number(soilPotassium),
          cropCycleId: selectedCycleId || undefined,
        }),
      });
      setRecommendationResult(res.recommendation);
      setNotification("Precision STCR prescription calculated successfully!");
      setTimeout(() => setNotification(null), 4000);
    } catch (err: any) {
      alert("Failed to calculate recommendation: " + err.message);
    } finally {
      setRecLoading(false);
    }
  };

  const handleRecordPurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFarmId) {
      alert("Please select a farm first.");
      return;
    }
    try {
      await apiRequest("/fertilizers/inventory/purchase", {
        method: "POST",
        body: JSON.stringify({
          farmId: selectedFarmId,
          fertilizerName: purchaseName,
          quantityPurchasedKg: Number(purchaseQty),
          unitCostInrPerKg: Number(purchaseCostPerKg),
          supplier: purchaseSupplier,
          storageLocation: purchaseLocation,
        }),
      });
      setShowPurchaseModal(false);
      setNotification(`Recorded purchase of ${purchaseQty} kg ${purchaseName}!`);
      await loadFarmData(selectedFarmId);
      setTimeout(() => setNotification(null), 4000);
    } catch (err: any) {
      alert("Purchase recording failed: " + err.message);
    }
  };

  const handleRecordApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCycleId) {
      alert("Please select or create an active crop cycle first.");
      return;
    }

    const matchedInv = inventory.find(
      (i) => i.fertilizerName.toLowerCase().includes(applyFertilizerName.toLowerCase())
    );

    try {
      const res = await apiRequest<any>("/fertilizers/application", {
        method: "POST",
        body: JSON.stringify({
          cropCycleId: selectedCycleId,
          fertilizerInventoryId: matchedInv?.id,
          fertilizerName: applyFertilizerName,
          applicationMethod: applyMethod,
          growthStage: applyStage,
          quantityAppliedKg: Number(applyQty),
          costInr: Number(applyCost),
          isDeductedFromInventory: Boolean(matchedInv),
        }),
      });

      setShowApplyModal(false);
      setNotification(`Applied ${applyQty} kg ${applyFertilizerName}. Stock updated!`);
      if (selectedFarmId) await loadFarmData(selectedFarmId);
      if (res.application) {
        setRecentApplications((prev) => [res.application, ...prev]);
      }
      setTimeout(() => setNotification(null), 4000);
    } catch (err: any) {
      alert("Application failed: " + err.message);
    }
  };

  const filteredCatalogue = catalogue.filter((item) => {
    const matchesCat = catalogueCategory === "ALL" || item.category === catalogueCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(catalogueSearch.toLowerCase()) ||
      (item.manufacturer && item.manufacturer.toLowerCase().includes(catalogueSearch.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-20">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#168653]/15 text-[#00F5A0] text-xs font-bold mb-1.5">
              <Sprout className="w-3.5 h-3.5" />
              Module C &bull; Fertilizer Tracking & Precision STCR Nutrition
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] tracking-tight">
              Fertilizer Management & Tracking Cockpit
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1 max-w-3xl">
              Catalogue, inventory stock deduction, split application tracking, and stoichiometric soil calibration.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(isAdmin || isStaff) && (
              <Link
                href="/admin/settings#density-settings"
                className="px-3.5 py-2 text-xs font-bold rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
                title="Configure screen alignment, horizontal columns, and page limits in Admin Settings"
              >
                <Settings2 className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>Admin Density Settings</span>
              </Link>
            )}

            <select
              value={selectedFarmId}
              onChange={(e) => {
                setSelectedFarmId(e.target.value);
                loadFarmData(e.target.value);
              }}
              className="px-3 py-2 text-xs font-bold rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text-primary)]"
            >
              {farms.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} ({f.district})
                </option>
              ))}
            </select>

            <button
              onClick={() => setShowPurchaseModal(true)}
              className="px-3.5 py-2 text-xs font-bold rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-[var(--text-primary)] hover:border-[#168653] flex items-center gap-1.5 cursor-pointer"
            >
              <Package className="w-4 h-4 text-[#00F5A0]" />
              <span>Purchase Stock</span>
            </button>

            <button
              onClick={() => setShowApplyModal(true)}
              className="px-4 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-[#168653] to-[#00F5A0] text-slate-950 flex items-center gap-1.5 shadow-sm hover:opacity-95 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Log Application</span>
            </button>
          </div>
        </div>

        {notification && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-[#00F5A0] text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#00F5A0]" />
            {notification}
          </div>
        )}

        {/* Inventory Stock Warning Banners */}
        {inventoryAlerts.length > 0 && (
          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs font-semibold text-amber-700 dark:text-amber-400 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
              <span>
                Inventory Alert: {inventoryAlerts.length} fertilizer item(s) are low in stock or out of stock.
              </span>
            </div>
            <button
              onClick={() => setActiveTab("inventory")}
              className="text-[11px] underline font-bold cursor-pointer hover:text-amber-300"
            >
              Inspect Stock &rarr;
            </button>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex border-b border-[var(--border)] gap-2">
          <button
            onClick={() => setActiveTab("recommendation")}
            className={`pb-3 px-4 text-xs font-bold transition-all border-b-2 flex items-center gap-2 cursor-pointer ${
              activeTab === "recommendation"
                ? "border-[#00F5A0] text-[#00F5A0]"
                : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Calculator className="w-4 h-4" />
            <span>Precision STCR Nutrition Guide</span>
          </button>

          <button
            onClick={() => setActiveTab("inventory")}
            className={`pb-3 px-4 text-xs font-bold transition-all border-b-2 flex items-center gap-2 cursor-pointer ${
              activeTab === "inventory"
                ? "border-[#00F5A0] text-[#00F5A0]"
                : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Fertilizer Inventory & Stock</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-[#168653]/20 text-[#00F5A0] font-black">
              {inventory.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("applications")}
            className={`pb-3 px-4 text-xs font-bold transition-all border-b-2 flex items-center gap-2 cursor-pointer ${
              activeTab === "applications"
                ? "border-[#00F5A0] text-[#00F5A0]"
                : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <History className="w-4 h-4" />
            <span>Application Ledger & Splits</span>
          </button>

          <button
            onClick={() => setActiveTab("catalogue")}
            className={`pb-3 px-4 text-xs font-bold transition-all border-b-2 flex items-center gap-2 cursor-pointer ${
              activeTab === "catalogue"
                ? "border-[#00F5A0] text-[#00F5A0]"
                : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Master Fertilizer Catalogue</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-slate-700/40 text-slate-300 font-black">
              {catalogue.length}
            </span>
          </button>
        </div>

        {/* Tab 1: Precision STCR Nutrition Guide */}
        {activeTab === "recommendation" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 p-5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#00F5A0]" />
                Soil Test & Plot Parameters
              </h3>

              <form onSubmit={handleGenerateRecommendation} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-semibold mb-1 text-[var(--text-primary)]">Target Crop</label>
                  <select
                    value={crop}
                    onChange={(e) => setCrop(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)]"
                  >
                    <option value="Paddy (Rice)">Paddy (Rice - Kuruvai / Samba)</option>
                    <option value="Cotton">Cotton (Bt Hybrid)</option>
                    <option value="Sugarcane">Sugarcane (Co 86032)</option>
                    <option value="Maize">Maize (Hybrid Corn)</option>
                    <option value="Blackgram (Urad)">Blackgram / Pulses</option>
                    <option value="Groundnut">Groundnut (Peanut)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-1 text-[var(--text-primary)]">Cultivated Area (Acres)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={area}
                    onChange={(e) => setArea(parseFloat(e.target.value) || 1)}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)]"
                  />
                </div>

                <div className="p-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] space-y-2">
                  <div className="font-bold text-[11px] text-[var(--text-secondary)] uppercase">Soil Health Test Inputs</div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[10px] text-[var(--text-secondary)]">Available N (kg/ha)</label>
                      <input
                        type="number"
                        value={soilNitrogen}
                        onChange={(e) => setSoilNitrogen(parseInt(e.target.value, 10) || 0)}
                        className="w-full p-1.5 rounded-lg bg-white dark:bg-[#101A15] border border-[var(--border)] font-mono text-[11px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[var(--text-secondary)]">Available P (kg/ha)</label>
                      <input
                        type="number"
                        value={soilPhosphorus}
                        onChange={(e) => setSoilPhosphorus(parseInt(e.target.value, 10) || 0)}
                        className="w-full p-1.5 rounded-lg bg-white dark:bg-[#101A15] border border-[var(--border)] font-mono text-[11px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-[var(--text-secondary)]">Available K (kg/ha)</label>
                      <input
                        type="number"
                        value={soilPotassium}
                        onChange={(e) => setSoilPotassium(parseInt(e.target.value, 10) || 0)}
                        className="w-full p-1.5 rounded-lg bg-white dark:bg-[#101A15] border border-[var(--border)] font-mono text-[11px]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] text-[var(--text-secondary)]">Soil pH Level</label>
                    <input
                      type="number"
                      step="0.1"
                      value={soilPh}
                      onChange={(e) => setSoilPh(parseFloat(e.target.value) || 7.0)}
                      className="w-full p-1.5 rounded-lg bg-white dark:bg-[#101A15] border border-[var(--border)] font-mono text-[11px]"
                    />
                  </div>
                </div>

                {cropCycles.length > 0 && (
                  <div>
                    <label className="block font-semibold mb-1 text-[var(--text-primary)]">Link to Active Crop Cycle</label>
                    <select
                      value={selectedCycleId}
                      onChange={(e) => setSelectedCycleId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)]"
                    >
                      <option value="">No cycle linked (standalone estimate)</option>
                      {cropCycles.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.cropName} &bull; {c.plot.name} ({c.season})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={recLoading}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#168653] to-[#00F5A0] text-slate-950 font-bold text-xs shadow-sm hover:opacity-95 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${recLoading ? "animate-spin" : ""}`} />
                  <span>{recLoading ? "Calculating STCR Dose..." : "Prescribe Fertilizer Schedule"}</span>
                </button>
              </form>
            </div>

            <div className="lg:col-span-2 space-y-5">
              {recommendationResult ? (
                <div className="p-5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
                    <div>
                      <h4 className="text-base font-black text-[var(--text-primary)]">
                        {recommendationResult.crop} &bull; {recommendationResult.cultivatedAreaAcre} Acres
                      </h4>
                      <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                        {recommendationResult.soilCalibrationStatus}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-bold text-[var(--text-secondary)]">Total Nutrient Investment</div>
                      <div className="text-lg font-black text-[#00F5A0]">
                        {formatCurrency(recommendationResult.estimatedTotalCostInr)}
                      </div>
                    </div>
                  </div>

                  {/* Commercial Fertilizers Required Card */}
                  <div>
                    <h5 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2.5">
                      Commercial Fertilizer Requirements
                    </h5>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {recommendationResult.recommendedCommercialFertilizers?.map((f: any, idx: number) => (
                        <div key={idx} className="p-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] space-y-1">
                          <div className="text-xs font-bold text-[var(--text-primary)]">{f.name}</div>
                          <div className="text-xl font-black text-[#168653] dark:text-[#00F5A0]">{f.totalQuantityKg} kg</div>
                          <div className="text-[11px] text-[var(--text-secondary)] flex justify-between">
                            <span>{f.bagsEstimated} standard bags</span>
                            <strong>{formatCurrency(f.estimatedCostInr)}</strong>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Growth Stage Application Splits */}
                  <div>
                    <h5 className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider mb-2.5">
                      Recommended Split Application Timetable
                    </h5>
                    <div className="space-y-2.5">
                      {recommendationResult.applicationSchedule?.map((stage: any, idx: number) => (
                        <div key={idx} className="p-3 rounded-xl border border-[var(--border)] bg-white/5 space-y-1.5 text-xs">
                          <div className="flex items-center justify-between font-bold text-[var(--text-primary)]">
                            <span className="flex items-center gap-1.5">
                              <span className="w-5 h-5 rounded-full bg-[#168653]/20 text-[#00F5A0] flex items-center justify-center text-[10px]">
                                {idx + 1}
                              </span>
                              {stage.stage}
                            </span>
                            <span className="text-[11px] text-[#FFB703] font-mono">{stage.timing}</span>
                          </div>
                          <div className="text-[11px] text-[var(--text-secondary)] flex flex-wrap gap-x-4 gap-y-1">
                            {stage.dapKg > 0 && <span>DAP: <strong className="text-[var(--text-primary)]">{stage.dapKg} kg</strong></span>}
                            {stage.ureaKg > 0 && <span>Urea: <strong className="text-[var(--text-primary)]">{stage.ureaKg} kg</strong></span>}
                            {stage.mopKg > 0 && <span>MOP: <strong className="text-[var(--text-primary)]">{stage.mopKg} kg</strong></span>}
                            {stage.micronutrient && <span className="text-[#00F5A0]">{stage.micronutrient}</span>}
                          </div>
                          <p className="text-[11px] text-[var(--text-secondary)] italic">
                            &bull; {stage.instructions}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-[11px] text-amber-700 dark:text-amber-300">
                    {recommendationResult.disclaimer}
                  </div>
                </div>
              ) : (
                <div className="p-12 rounded-2xl bg-[var(--surface)] border border-dashed border-[var(--border)] text-center space-y-3">
                  <Calculator className="w-10 h-10 text-[var(--text-secondary)] mx-auto opacity-40" />
                  <h4 className="text-sm font-bold text-[var(--text-primary)]">No Active Prescription Loaded</h4>
                  <p className="text-xs text-[var(--text-secondary)] max-w-md mx-auto">
                    Select your crop and soil test values on the left panel, then click &quot;Prescribe Fertilizer Schedule&quot; to formulate exact NPK split doses.
                  </p>
                  <button
                    onClick={() => handleGenerateRecommendation()}
                    className="px-4 py-2 text-xs font-bold rounded-xl bg-[#168653] text-white hover:opacity-90 cursor-pointer"
                  >
                    Load Sample Paddy Recommendation
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Inventory Stock Manager */}
        {activeTab === "inventory" && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                  <Package className="w-4 h-4 text-[#00F5A0]" />
                  Fertilizer Stock Inventory
                </h3>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Real-time stock ledger with negative stock prevention and batch expiry tracking.
                </p>
              </div>
              <button
                onClick={() => setShowPurchaseModal(true)}
                className="px-4 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-[#168653] to-[#00F5A0] text-slate-950 flex items-center gap-2 shadow-sm cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                Record New Purchase
              </button>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
              <table className="w-full text-left text-xs text-[var(--text-primary)]">
                <thead className="bg-[var(--surface-muted)] text-[var(--text-secondary)] uppercase text-[10px]">
                  <tr>
                    <th className="p-3.5">Fertilizer Name</th>
                    <th className="p-3.5">Category</th>
                    <th className="p-3.5">Available Stock</th>
                    <th className="p-3.5">Purchased Quantity</th>
                    <th className="p-3.5">Unit Cost</th>
                    <th className="p-3.5">Storage Location</th>
                    <th className="p-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {inventory.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-6 text-center text-[var(--text-secondary)]">
                        No fertilizer purchases recorded for this farm yet. Click &quot;Record New Purchase&quot; above to add stock.
                      </td>
                    </tr>
                  ) : (
                    inventory
                      .slice(
                        (inventoryPage - 1) * (densityConfig.listRows || 10),
                        inventoryPage * (densityConfig.listRows || 10)
                      )
                      .map((item) => (
                        <tr key={item.id} className="hover:bg-[var(--surface-muted)]/50">
                          <td className="p-3.5 font-bold">{item.fertilizerName}</td>
                          <td className="p-3.5 text-[var(--text-secondary)] uppercase text-[10px]">{item.category}</td>
                          <td className="p-3.5 font-black text-[#00F5A0] text-sm">
                            {item.availableStockKg} kg
                          </td>
                          <td className="p-3.5 text-[var(--text-secondary)]">{item.quantityPurchasedKg} kg</td>
                          <td className="p-3.5 font-mono">₹{item.unitCostInrPerKg} / kg</td>
                          <td className="p-3.5 text-[var(--text-secondary)]">{item.storageLocation || "Main Shed"}</td>
                          <td className="p-3.5">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                                item.status === "IN_STOCK"
                                  ? "bg-emerald-500/15 text-[#00F5A0] border border-emerald-500/30"
                                  : item.status === "LOW_STOCK"
                                  ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                                  : "bg-red-500/15 text-red-400 border border-red-500/30"
                              }`}
                            >
                              ● {item.status.replace(/_/g, " ")}
                            </span>
                          </td>
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>

            {inventory.length > (densityConfig.listRows || 10) && (
              <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs text-[var(--text-secondary)]">
                <span>
                  Showing {((inventoryPage - 1) * (densityConfig.listRows || 10)) + 1}–{Math.min(inventoryPage * (densityConfig.listRows || 10), inventory.length)} of {inventory.length} items
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setInventoryPage((p) => Math.max(1, p - 1))}
                    disabled={inventoryPage <= 1}
                    className="px-2.5 py-1 rounded-lg border border-[var(--border)] disabled:opacity-40 hover:bg-[var(--surface-muted)]"
                  >
                    Previous
                  </button>
                  <span className="px-2 font-bold text-[var(--text-primary)]">
                    {inventoryPage} / {Math.ceil(inventory.length / (densityConfig.listRows || 10))}
                  </span>
                  <button
                    type="button"
                    onClick={() => setInventoryPage((p) => p + 1)}
                    disabled={inventoryPage >= Math.ceil(inventory.length / (densityConfig.listRows || 10))}
                    className="px-2.5 py-1 rounded-lg border border-[var(--border)] disabled:opacity-40 hover:bg-[var(--surface-muted)]"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Application Ledger */}
        {activeTab === "applications" && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
              <div>
                <h3 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                  <History className="w-4 h-4 text-[#00F5A0]" />
                  Crop Nutrient Application Ledger
                </h3>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Historical split doses applied with elemental N, P, K delivery tracking.
                </p>
              </div>
              <button
                onClick={() => setShowApplyModal(true)}
                className="px-4 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-[#168653] to-[#00F5A0] text-slate-950 flex items-center gap-2 shadow-sm cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                Log Fertilizer Application
              </button>
            </div>

            <div className="p-6 rounded-2xl bg-[var(--surface)] border border-[var(--border)] space-y-3">
              <div className="text-xs font-bold text-[var(--text-secondary)] uppercase">
                Active Crop Cycle: {cropCycles.find((c) => c.id === selectedCycleId)?.cropName || "Select a cycle"}
              </div>
              <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
                <table className="w-full text-left text-xs text-[var(--text-primary)]">
                  <thead className="bg-[var(--surface-muted)] text-[var(--text-secondary)] uppercase text-[10px]">
                    <tr>
                      <th className="p-3">Application Date</th>
                      <th className="p-3">Fertilizer Applied</th>
                      <th className="p-3">Growth Stage</th>
                      <th className="p-3">Method</th>
                      <th className="p-3">Quantity</th>
                      <th className="p-3">Elemental N-P-K</th>
                      <th className="p-3">Cost (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border)]">
                    {recentApplications.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="p-5 text-center text-[var(--text-secondary)]">
                          No applications logged in this session yet. Click &quot;Log Fertilizer Application&quot; to record split doses.
                        </td>
                      </tr>
                    ) : (
                      recentApplications.map((app) => (
                        <tr key={app.id} className="hover:bg-[var(--surface-muted)]/50">
                          <td className="p-3 font-mono">{new Date(app.applicationDate).toLocaleDateString()}</td>
                          <td className="p-3 font-bold">{app.fertilizerName}</td>
                          <td className="p-3 text-[#FFB703] font-semibold">{app.growthStage}</td>
                          <td className="p-3 text-[var(--text-secondary)]">{app.applicationMethod}</td>
                          <td className="p-3 font-bold">{app.quantityAppliedKg} kg</td>
                          <td className="p-3 font-mono text-[#00F5A0]">
                            {app.nitrogenAppliedKg}N &bull; {app.phosphorusAppliedKg}P &bull; {app.potassiumAppliedKg}K
                          </td>
                          <td className="p-3 font-mono font-bold">{formatCurrency(app.costInr)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Master Fertilizer Catalogue */}
        {activeTab === "catalogue" && (() => {
          const catalogueLimit = adminLimitOverride || getEffectivePageLimit(densityConfig, "grid", screenWidth);
          const totalCataloguePages = Math.max(1, Math.ceil(filteredCatalogue.length / catalogueLimit));
          const paginatedCatalogue = filteredCatalogue.slice((cataloguePage - 1) * catalogueLimit, cataloguePage * catalogueLimit);

          const mCols = densityConfig.mobileCols === 2 ? "grid-cols-2" : "grid-cols-1";
          const tCols = densityConfig.tabletCols === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2";
          const lCols = densityConfig.laptopCols === 4 ? "lg:grid-cols-4" : densityConfig.laptopCols === 3 ? "lg:grid-cols-3" : "lg:grid-cols-2";
          const dCols = densityConfig.desktopCols === 5 ? "2xl:grid-cols-5" : densityConfig.desktopCols === 4 ? "2xl:grid-cols-4" : "2xl:grid-cols-3";
          const gridClasses = `grid ${mCols} ${tCols} ${lCols} ${dCols} gap-4`;

          return (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {["ALL", "CHEMICAL", "ORGANIC", "BIOFERTILIZER", "MICRONUTRIENT", "VERMICOMPOST"].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => {
                        setCatalogueCategory(cat);
                        setCataloguePage(1);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        catalogueCategory === cat
                          ? "bg-[#168653] text-white shadow-2xs"
                          : "bg-[var(--surface)] text-[var(--text-secondary)] border border-[var(--border)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[var(--text-secondary)]" />
                    <input
                      type="text"
                      placeholder="Search catalogue..."
                      value={catalogueSearch}
                      onChange={(e) => {
                        setCatalogueSearch(e.target.value);
                        setCataloguePage(1);
                      }}
                      className="pl-8 pr-3 py-1.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs text-[var(--text-primary)] w-48 sm:w-60"
                    />
                  </div>

                  {(isAdmin || isStaff) && (
                    <select
                      value={catalogueLimit}
                      onChange={(e) => setAdminLimitOverride(Number(e.target.value))}
                      className="px-2 py-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-xs font-bold text-[#00F5A0] cursor-pointer"
                    >
                      {[6, 8, 9, 12, 16, 20].map((n) => (
                        <option key={n} value={n}>{n} / page</option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              {filteredCatalogue.length === 0 ? (
                <div className="p-8 text-center rounded-2xl bg-[var(--surface)] border border-[var(--border)] text-xs text-[var(--text-secondary)]">
                  No fertilizers match your filter.
                </div>
              ) : (
                <div className={gridClasses}>
                  {paginatedCatalogue.map((item) => (
                    <div
                      key={item.id}
                      className="p-5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-3 hover:border-[#168653] transition-colors flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#168653]/15 text-[#00F5A0]">
                            {item.category}
                          </span>
                          <span className="text-xs font-mono font-bold text-[var(--text-primary)]">
                            ₹{item.pricePerKgInr} / kg
                          </span>
                        </div>

                        <h4 className="text-base font-black text-[var(--text-primary)]">{item.name}</h4>
                        <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                          Manufacturer: {item.manufacturer || "Standard Agricultural Supply"}
                        </p>

                        <div className="mt-3 p-2.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] flex items-center justify-around font-mono text-xs">
                          <div>
                            <span className="text-[10px] text-[var(--text-secondary)] block">N</span>
                            <strong className="text-[#00F5A0]">{item.nitrogenPercent}%</strong>
                          </div>
                          <div className="w-px h-6 bg-[var(--border)]" />
                          <div>
                            <span className="text-[10px] text-[var(--text-secondary)] block">P</span>
                            <strong className="text-[#FFB703]">{item.phosphorusPercent}%</strong>
                          </div>
                          <div className="w-px h-6 bg-[var(--border)]" />
                          <div>
                            <span className="text-[10px] text-[var(--text-secondary)] block">K</span>
                            <strong className="text-[#22D3EE]">{item.potassiumPercent}%</strong>
                          </div>
                        </div>

                        <p className="text-[11px] text-[var(--text-secondary)] mt-2.5 line-clamp-3 italic">
                          &bull; {item.guidelines}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-[var(--border)] flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
                        <span>Package: {item.packageSizeKg} kg bag</span>
                        <strong>{formatCurrency(item.defaultPriceInr)}</strong>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Catalogue Pagination */}
              {filteredCatalogue.length > catalogueLimit && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-[var(--border)] text-xs text-[var(--text-secondary)]">
                  <span>
                    Showing {((cataloguePage - 1) * catalogueLimit) + 1}–{Math.min(cataloguePage * catalogueLimit, filteredCatalogue.length)} of {filteredCatalogue.length} fertilizers
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setCataloguePage((p) => Math.max(1, p - 1))}
                      disabled={cataloguePage <= 1}
                      className="px-3 py-1.5 rounded-xl border border-[var(--border)] disabled:opacity-40 hover:bg-[var(--surface-muted)] flex items-center gap-1 font-bold"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>Previous</span>
                    </button>
                    <span className="px-2 font-bold text-[var(--text-primary)]">
                      {cataloguePage} / {totalCataloguePages}
                    </span>
                    <button
                      type="button"
                      onClick={() => setCataloguePage((p) => Math.min(totalCataloguePages, p + 1))}
                      disabled={cataloguePage >= totalCataloguePages}
                      className="px-3 py-1.5 rounded-xl border border-[var(--border)] disabled:opacity-40 hover:bg-[var(--surface-muted)] flex items-center gap-1 font-bold"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* Purchase Modal Dialog */}
        {showPurchaseModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 shadow-2xl max-w-lg w-full space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
                <h3 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
                  <Package className="w-4 h-4 text-[#00F5A0]" />
                  Record Fertilizer Purchase
                </h3>
                <button
                  onClick={() => setShowPurchaseModal(false)}
                  className="p-1 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleRecordPurchase} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-semibold mb-1 text-[var(--text-primary)]">Fertilizer Product</label>
                  <input
                    type="text"
                    required
                    value={purchaseName}
                    onChange={(e) => setPurchaseName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1 text-[var(--text-primary)]">Quantity Purchased (kg)</label>
                    <input
                      type="number"
                      required
                      value={purchaseQty}
                      onChange={(e) => setPurchaseQty(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-[var(--text-primary)]">Cost per kg (₹)</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={purchaseCostPerKg}
                      onChange={(e) => setPurchaseCostPerKg(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold mb-1 text-[var(--text-primary)]">Supplier / Cooperative</label>
                  <input
                    type="text"
                    value={purchaseSupplier}
                    onChange={(e) => setPurchaseSupplier(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)]"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1 text-[var(--text-primary)]">Storage Location</label>
                  <input
                    type="text"
                    value={purchaseLocation}
                    onChange={(e) => setPurchaseLocation(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)]"
                  />
                </div>

                <div className="p-2.5 rounded-xl bg-[var(--surface-muted)] text-[11px] flex justify-between">
                  <span>Total Purchase Cost:</span>
                  <strong className="text-[#00F5A0] font-black">{formatCurrency(purchaseQty * purchaseCostPerKg)}</strong>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowPurchaseModal(false)}
                    className="px-4 py-2 rounded-xl border border-[var(--border)] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#168653] to-[#00F5A0] text-slate-950 font-bold cursor-pointer"
                  >
                    Add to Inventory
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Application Modal Dialog */}
        {showApplyModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 shadow-2xl max-w-lg w-full space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
                <h3 className="text-base font-bold text-[var(--text-primary)] flex items-center gap-2">
                  <History className="w-4 h-4 text-[#00F5A0]" />
                  Log Field Application
                </h3>
                <button
                  onClick={() => setShowApplyModal(false)}
                  className="p-1 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleRecordApplication} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-semibold mb-1 text-[var(--text-primary)]">Fertilizer Name</label>
                  <input
                    type="text"
                    required
                    value={applyFertilizerName}
                    onChange={(e) => setApplyFertilizerName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1 text-[var(--text-primary)]">Quantity Applied (kg)</label>
                    <input
                      type="number"
                      required
                      value={applyQty}
                      onChange={(e) => setApplyQty(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-[var(--text-primary)]">Growth Stage</label>
                    <select
                      value={applyStage}
                      onChange={(e) => setApplyStage(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)]"
                    >
                      <option value="BASAL">Basal (At Sowing)</option>
                      <option value="TILLERING">Active Tillering (20-25 DAT)</option>
                      <option value="PANICLE_INITIATION">Panicle Initiation (40-45 DAT)</option>
                      <option value="HEADING">Heading / Flowering</option>
                      <option value="GRAIN_FILLING">Grain Filling</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1 text-[var(--text-primary)]">Application Method</label>
                    <select
                      value={applyMethod}
                      onChange={(e) => setApplyMethod(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)]"
                    >
                      <option value="TOP_DRESSING">Top Dressing</option>
                      <option value="BASAL">Basal Soil Application</option>
                      <option value="FOLIAR">Foliar Spray</option>
                      <option value="FERTIGATION">Drip Fertigation</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1 text-[var(--text-primary)]">Application Cost (₹)</label>
                    <input
                      type="number"
                      value={applyCost}
                      onChange={(e) => setApplyCost(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)]"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowApplyModal(false)}
                    className="px-4 py-2 rounded-xl border border-[var(--border)] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#168653] to-[#00F5A0] text-slate-950 font-bold cursor-pointer"
                  >
                    Log & Deduct Stock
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
