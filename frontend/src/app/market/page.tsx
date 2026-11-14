"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { apiRequest } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import { useI18n } from "@/lib/i18n";
import { formatCurrency } from "@/lib/utils";
import { getCommodityMeta, CommodityMeta } from "@/lib/commodity-catalog";
import {
  getPageDensityConfig,
  ScreenDensityConfig,
  savePageDensityConfig,
  MANAGED_PAGES,
} from "@/lib/page-density";
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Search,
  Filter,
  IndianRupee,
  Building2,
  Calendar,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  Truck,
  Layers,
  MapPin,
  RefreshCw,
  Scale,
  CheckCircle2,
  AlertCircle,
  Clock,
  ShieldCheck,
  ShieldAlert,
  BarChart3,
  HelpCircle,
  LayoutGrid,
  List,
  SlidersHorizontal,
  Settings2,
  X,
  RotateCcw,
  Eye,
  Check,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Package,
  Activity,
  Layers3
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";

interface MarketPrice {
  id: string | number;
  commodity_name: string;
  commodity_name_ta?: string | null;
  variety?: string | null;
  market_name: string;
  district: string;
  state: string;
  min_price_per_quintal: number;
  max_price_per_quintal: number;
  modal_price_per_quintal: number;
  price_date: string;
  last_reporting_date: string;
  trend: string;
  arrivals_in_tonnes: number;
  source: string;
  distance_km_from_center?: number;
}

const GRID_IMAGES_PER_PAGE_OPTIONS = [6, 8, 12, 16, 24, 32, 48];
const LIST_DETAILS_PER_PAGE_OPTIONS = [10, 20, 25, 50, 100, 200];
const CATEGORY_OPTIONS = [
  "All",
  "Cereal",
  "Pulse",
  "Commercial",
  "Vegetable",
  "Oilseed",
  "Spice",
  "Fruit",
  "Plantation",
];

export default function MarketIntelligencePage() {
  const { t } = useI18n();
  const { user } = useAuth();

  const userRoleLower = (user?.role || "").toLowerCase().replace(/[\s-]/g, "_");
  const isAdmin = Boolean(
    user && ["super_admin", "superadmin", "admin"].includes(userRoleLower)
  );
  const isStaff = Boolean(
    user && ["super_admin", "superadmin", "admin", "expert", "content_manager", "support_staff"].includes(userRoleLower)
  );

  const [prices, setPrices] = useState<MarketPrice[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingTrends, setLoadingTrends] = useState<boolean>(false);
  const [syncing, setSyncing] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedDistrict, setSelectedDistrict] = useState<string>("All");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedCommodity, setSelectedCommodity] = useState<string>("Paddy (Dhan)");
  const [trendsData, setTrendsData] = useState<any>(null);
  const [mandiComparison, setMandiComparison] = useState<any>(null);
  const [mandiPage, setMandiPage] = useState<number>(0);
  const [sourceStatus, setSourceStatus] = useState<any>(null);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  // View Mode: 'grid' (Cards with Images) vs 'list' (Details Table)
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Screen-responsive density settings configured by Admin in Settings
  const [densityConfig, setDensityConfig] = useState<ScreenDensityConfig>(() => getPageDensityConfig("market"));
  const [screenWidth, setScreenWidth] = useState<number>(typeof window !== "undefined" ? window.innerWidth : 1200);

  // Pagination states
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [gridImagesPerPage, setGridImagesPerPage] = useState<number>(8);
  const [listDetailsPerPage, setListDetailsPerPage] = useState<number>(10);

  // Grid Structure Layout Preference
  const [gridCols, setGridCols] = useState<"adaptive" | "3" | "4" | "5">("adaptive");

  // Admin Config Modal State
  const [adminConfigOpen, setAdminConfigOpen] = useState<boolean>(false);
  const [adminToast, setAdminToast] = useState<string | null>(null);

  // References for smooth scrolling
  const chartSectionRef = useRef<HTMLDivElement>(null);
  const tableSectionRef = useRef<HTMLDivElement>(null);

  // Listen to screen width changes for dynamic breakpoint alignment
  useEffect(() => {
    const handleResize = () => setScreenWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Listen to custom density change events emitted from Admin Settings page
  useEffect(() => {
    const handleDensityChange = () => {
      const cfg = getPageDensityConfig("market");
      setDensityConfig(cfg);
      if (cfg.defaultViewMode) setViewMode(cfg.defaultViewMode);
    };
    window.addEventListener("agroai_density_changed", handleDensityChange);
    return () => window.removeEventListener("agroai_density_changed", handleDensityChange);
  }, []);

  // Load saved preferences on client mount (Admin persisted defaults)
  useEffect(() => {
    try {
      const cfg = getPageDensityConfig("market");
      setDensityConfig(cfg);
      if (cfg.defaultViewMode) setViewMode(cfg.defaultViewMode);

      const savedMode = localStorage.getItem("agroai_market_view_mode");
      if (savedMode === "grid" || savedMode === "list") setViewMode(savedMode);

      const savedGridLimit = Number(localStorage.getItem("agroai_market_grid_limit"));
      if (savedGridLimit && GRID_IMAGES_PER_PAGE_OPTIONS.includes(savedGridLimit)) {
        setGridImagesPerPage(savedGridLimit);
      }

      const savedListLimit = Number(localStorage.getItem("agroai_market_list_limit"));
      if (savedListLimit && LIST_DETAILS_PER_PAGE_OPTIONS.includes(savedListLimit)) {
        setListDetailsPerPage(savedListLimit);
      }

      const savedCols = localStorage.getItem("agroai_market_grid_cols") as any;
      if (savedCols && ["adaptive", "3", "4", "5"].includes(savedCols)) {
        setGridCols(savedCols);
      }
    } catch {}
  }, []);

  useEffect(() => {
    loadMarketData();
  }, []);

  useEffect(() => {
    if (selectedCommodity) {
      setMandiPage(0);
      loadTrendsAndMandis(selectedCommodity);
    }
  }, [selectedCommodity]);

  const loadMarketData = async () => {
    setLoading(true);
    try {
      const [priceData, sources] = await Promise.all([
        apiRequest<any>("/market/prices?limit=500"),
        apiRequest<any>("/market/sources").catch(() => null),
      ]);
      const rawPrices = Array.isArray(priceData)
        ? priceData
        : Array.isArray((priceData as any)?.records)
        ? (priceData as any).records
        : [];

      const normalizedPrices: MarketPrice[] = rawPrices.map((p: any, idx: number) => ({
        id: String(p.id || p.dbId || idx + 1),
        commodity_name: p.commodity_name || p.commodity || "Commodity",
        commodity_name_ta: p.commodity_name_ta || p.commodity_ta,
        variety: p.variety || "Standard",
        market_name: p.market_name || p.market || "Market",
        district: p.district || "Thanjavur",
        state: p.state || "Tamil Nadu",
        min_price_per_quintal: Number(p.min_price_per_quintal ?? p.min_price ?? 0),
        max_price_per_quintal: Number(p.max_price_per_quintal ?? p.max_price ?? 0),
        modal_price_per_quintal: Number(p.modal_price_per_quintal ?? p.modal_price ?? 0),
        price_date: p.price_date || p.marketDate || new Date().toISOString().split("T")[0],
        last_reporting_date: p.last_reporting_date || p.price_date || new Date().toISOString().split("T")[0],
        trend: p.trend || p.priceTrend || "stable",
        arrivals_in_tonnes: Number(p.arrivals_in_tonnes ?? p.arrival_tonnes ?? p.arrivalTons ?? 0),
        source: p.source || "AGMARKNET",
        distance_km_from_center: p.distance_km_from_center || 15,
      }));

      setPrices(normalizedPrices);
      setSourceStatus(sources);
      if (normalizedPrices.length > 0) {
        const found = normalizedPrices.find((p) => p.commodity_name === selectedCommodity);
        if (!found) {
          setSelectedCommodity(normalizedPrices[0].commodity_name);
        }
      }
    } catch (err) {
      console.error("Failed to load market prices", err);
    } finally {
      setLoading(false);
    }
  };

  const loadTrendsAndMandis = async (commodity: string) => {
    setLoadingTrends(true);
    try {
      const [trends, mandis] = await Promise.all([
        apiRequest<any>(`/market/trends?commodity=${encodeURIComponent(commodity)}`),
        apiRequest<any>(`/market/compare-mandis?commodity=${encodeURIComponent(commodity)}&quantity=50`),
      ]);

      if (trends) {
        let historyArray = trends.historicalDaily || [];
        if ((!historyArray || historyArray.length === 0) && Array.isArray(trends.history)) {
          historyArray = trends.history.map((h: any) => ({
            date: h.date,
            displayDate: new Date(h.date).toLocaleDateString("en-IN", { month: "short", day: "numeric" }),
            modalPrice: h.price,
            price: h.price,
            volumeTonnes: h.volume_tonnes || 40,
          }));
        }

        const currentModalPrice = Number(trends.currentModalPrice ?? historyArray[historyArray.length - 1]?.modalPrice ?? 0);
        const firstPrice = historyArray[0]?.modalPrice || currentModalPrice;
        const thirtyDayChangePct = trends.thirtyDayChangePct ?? (firstPrice ? Number((((currentModalPrice - firstPrice) / firstPrice) * 100).toFixed(1)) : 0);

        setTrendsData({
          commodity: trends.commodity || commodity,
          market: trends.market,
          currentModalPrice,
          thirtyDayChangePct,
          historicalDaily: historyArray,
        });
      }

      if (mandis) {
        const normalizeItem = (m: any, idx: number) => {
          const distanceKm = Number(m.distanceKm ?? m.distance_km ?? (12 + idx * 15));
          const modalPrice = Number(m.modalPricePerQuintal ?? m.modal_price ?? 0);
          const gross = modalPrice * 50;
          const transportCost = Number(m.transportCost ?? Math.round(distanceKm * 1.8 * 50));
          const mandiFee = Number(m.mandiFee ?? Math.round(gross * 0.01));
          const netRealizationInr = Number(m.netRealizationInr ?? Math.round(gross - transportCost - mandiFee));

          return {
            marketName: m.marketName || m.market || "Regulated Market",
            district: m.district || "Tamil Nadu",
            modalPricePerQuintal: modalPrice,
            minPricePerQuintal: Number(m.minPricePerQuintal ?? m.min_price ?? modalPrice * 0.9),
            maxPricePerQuintal: Number(m.maxPricePerQuintal ?? m.max_price ?? modalPrice * 1.1),
            distanceKm,
            transportCost,
            mandiFee,
            netRealizationInr,
          };
        };

        const rawAll = Array.isArray(mandis.allMarkets) ? mandis.allMarkets : [];
        const normalizedAll = rawAll.map((item: any, i: number) => normalizeItem(item, i + 1));
        const normalizedBest = mandis.bestMarket ? normalizeItem(mandis.bestMarket, 0) : normalizedAll[0] || null;

        setMandiComparison({
          commodity: mandis.commodity || commodity,
          bestMarket: normalizedBest,
          allMarkets: normalizedAll,
        });
      }
    } catch (err) {
      console.error("Failed to load trends/mandis", err);
    } finally {
      setLoadingTrends(false);
    }
  };

  const triggerMarketSync = async () => {
    setSyncing(true);
    setSyncMessage(null);
    try {
      const res = await apiRequest<any>("/market/sync", { method: "POST" });
      setSyncMessage(res.message || "Market data synchronized successfully.");
      await loadMarketData();
      if (selectedCommodity) await loadTrendsAndMandis(selectedCommodity);
      setTimeout(() => setSyncMessage(null), 4000);
    } catch (err) {
      console.error("Sync failed", err);
    } finally {
      setSyncing(false);
    }
  };

  // Filter prices by Search Query, District, and Category
  const filteredPrices = prices.filter((p) => {
    const commodityName = (p.commodity_name || "").toLowerCase();
    const marketName = (p.market_name || "").toLowerCase();
    const districtName = (p.district || "").toLowerCase();
    const search = (searchQuery || "").toLowerCase();

    const matchesSearch =
      !search ||
      commodityName.includes(search) ||
      marketName.includes(search) ||
      districtName.includes(search);
    const matchesDistrict = selectedDistrict === "All" || p.district === selectedDistrict;

    const meta = getCommodityMeta(p.commodity_name, p.commodity_name_ta);
    const matchesCategory = selectedCategory === "All" || meta.category === selectedCategory;

    return matchesSearch && matchesDistrict && matchesCategory;
  });

  // Screen size classification for responsive limit
  const screenCategory = screenWidth < 640 ? "mobile" : screenWidth < 1024 ? "tablet" : screenWidth < 1440 ? "laptop" : "desktop";

  const responsiveGridLimit =
    screenCategory === "mobile"
      ? densityConfig.mobileItems
      : screenCategory === "tablet"
      ? densityConfig.tabletItems
      : screenCategory === "laptop"
      ? densityConfig.laptopItems
      : densityConfig.desktopItems;

  // Items per page based on current view mode and Admin Settings
  const currentItemsPerPage =
    viewMode === "grid"
      ? (isAdmin || isStaff ? gridImagesPerPage : responsiveGridLimit)
      : (isAdmin || isStaff ? listDetailsPerPage : densityConfig.listRows);

  // Reset to page 1 on filter or limit change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedDistrict, selectedCategory, viewMode, gridImagesPerPage, listDetailsPerPage, screenCategory]);

  const totalPages = Math.ceil(filteredPrices.length / currentItemsPerPage) || 1;
  const startIndex = (currentPage - 1) * currentItemsPerPage;
  const paginatedPrices = filteredPrices.slice(startIndex, startIndex + currentItemsPerPage);

  const uniqueDistricts = ["All", ...Array.from(new Set(prices.map((p) => p.district).filter(Boolean)))];
  const uniqueCommodities = Array.from(new Set(prices.map((p) => p.commodity_name).filter(Boolean)));

  // Save Admin Configuration to LocalStorage and provide visual toast
  const saveAdminPreferences = () => {
    try {
      localStorage.setItem("agroai_market_view_mode", viewMode);
      localStorage.setItem("agroai_market_grid_limit", String(gridImagesPerPage));
      localStorage.setItem("agroai_market_list_limit", String(listDetailsPerPage));
      localStorage.setItem("agroai_market_grid_cols", gridCols);
      setAdminToast(`Admin configuration saved: ${gridImagesPerPage} images/page (Grid), ${listDetailsPerPage} details/page (List)`);
      setTimeout(() => setAdminToast(null), 4000);
      setAdminConfigOpen(false);
    } catch (e) {
      console.error("Failed to save admin preferences", e);
    }
  };

  const resetAdminDefaults = () => {
    setGridImagesPerPage(8);
    setListDetailsPerPage(10);
    setViewMode("grid");
    setGridCols("adaptive");
    try {
      localStorage.removeItem("agroai_market_view_mode");
      localStorage.removeItem("agroai_market_grid_limit");
      localStorage.removeItem("agroai_market_list_limit");
      localStorage.removeItem("agroai_market_grid_cols");
    } catch {}
    setAdminToast("Preferences reset to high-performance defaults (8 images/page, 10 details/page)");
    setTimeout(() => setAdminToast(null), 3000);
    setAdminConfigOpen(false);
  };

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    if (tableSectionRef.current) {
      tableSectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // Determine grid CSS classes based on column layout preference and Admin responsive settings
  const getGridClasses = () => {
    const mCols = densityConfig.mobileCols === 2 ? "grid-cols-2" : "grid-cols-1";
    const tCols = densityConfig.tabletCols === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2";
    const lCols = densityConfig.laptopCols === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3";
    const dCols = densityConfig.desktopCols === 5 ? "2xl:grid-cols-5" : "2xl:grid-cols-4";
    return `grid ${mCols} ${tCols} ${lCols} ${dCols} gap-4 sm:gap-5`;
  };

  const handleSelectCommodityForTrend = (commName: string) => {
    setSelectedCommodity(commName);
    if (chartSectionRef.current) {
      chartSectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 sm:space-y-8 pb-24 font-sans">
        {/* Top Header Banner with Freshness Badges */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#168653]/15 text-[#168653] dark:text-[#00F5A0] text-xs font-bold shadow-2xs border border-[#168653]/30">
                <TrendingUp className="w-3.5 h-3.5" />
                AGMARKNET &amp; data.gov.in Live Mandis
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                Freshness: Daily Auctions (4h Sync)
              </span>
              {(isAdmin || isStaff) && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30">
                  <ShieldCheck className="w-3 h-3" />
                  Admin Controls Enabled
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] tracking-tight">
              Live Mandi Price &amp; Market Intelligence
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1 max-w-3xl leading-relaxed">
              Official AGMARKNET wholesale modal prices, regulated mandi arrivals, transport arbitrage realization, and photo-visual commodity intelligence for Tamil Nadu APMCs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {/* Admin Alignment & Pagination Settings Button */}
            {(isAdmin || isStaff) && (
              <>
                <Link
                  href="/admin/settings"
                  className="px-3.5 py-2 text-xs font-bold rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
                  title="Configure screen alignment, horizontal columns, and page limits in Admin Settings"
                >
                  <Settings2 className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  <span>Admin Alignment Settings</span>
                </Link>

                <button
                  type="button"
                  onClick={() => setAdminConfigOpen(true)}
                  className="px-3 py-2 text-xs font-bold rounded-xl border border-[var(--border)] hover:bg-[var(--surface-muted)] text-[var(--text-secondary)] flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
                  title="Quick Page Density Modal"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Quick Limit</span>
                </button>
              </>
            )}

            <button
              onClick={triggerMarketSync}
              disabled={syncing}
              className="px-4 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-[#168653] to-[#00F5A0] text-slate-950 flex items-center gap-2 shadow-sm hover:opacity-95 transition-all cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${syncing ? "animate-spin" : ""}`} />
              {syncing ? "Syncing AGMARKNET..." : "Sync Market Feed"}
            </button>
          </div>
        </div>

        {/* Status Toast Notification */}
        {adminToast && (
          <div className="p-3.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-800 dark:text-amber-200 text-xs font-semibold flex items-center justify-between shadow-xs animate-fade-in">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>{adminToast}</span>
            </div>
            <button onClick={() => setAdminToast(null)} className="text-amber-600 dark:text-amber-300 hover:opacity-75">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {syncMessage && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-[#00F5A0] text-xs font-semibold flex items-center gap-2 shadow-xs animate-fade-in">
            <CheckCircle2 className="w-4 h-4 text-[#00F5A0] shrink-0" />
            <span>{syncMessage}</span>
          </div>
        )}

        {/* 1. Market Source Status & Freshness Ribbon - Fully Responsive Grid */}
        {sourceStatus?.sources && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
            {sourceStatus.sources.map((src: any) => (
              <div
                key={src.sourceCode}
                className="p-3 sm:p-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] shadow-2xs space-y-1.5 transition-all hover:border-[#168653]/40"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-wider truncate">
                    {src.sourceCode}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-[#00F5A0]/15 text-[#168653] dark:text-[#00F5A0] shrink-0">
                    {src.status}
                  </span>
                </div>
                <div className="text-xs font-bold text-[var(--text-primary)] truncate" title={src.sourceName}>
                  {src.sourceName}
                </div>
                <div className="text-[10px] text-[var(--text-secondary)] flex items-center gap-1 mt-1 truncate">
                  <Clock className="w-3 h-3 text-[#168653] shrink-0" />
                  <span>{src.dataFreshnessHours}h ago &bull; {src.recordsSyncedToday} records</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 2. Interactive Commodity Trend & Best Selling Market Section */}
        <div ref={chartSectionRef} className="grid grid-cols-1 xl:grid-cols-12 gap-5 lg:gap-6 items-stretch">
          {/* Historical Trend Chart (7 cols on XL) */}
          <div className="xl:col-span-7 bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 sm:p-6 shadow-xs flex flex-col justify-between min-w-0">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-[var(--border)]">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#168653] dark:text-[#00F5A0]">
                    Price Pattern Analysis
                  </span>
                  <h2 className="text-sm font-bold text-[var(--text-primary)] mt-0.5 flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-[#168653] dark:text-[#00F5A0]" />
                    30-Day Modal Price History: <span className="text-[#168653] dark:text-[#00F5A0]">{selectedCommodity}</span>
                  </h2>
                </div>

                <select
                  value={selectedCommodity}
                  onChange={(e) => setSelectedCommodity(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] cursor-pointer outline-none focus:ring-1 focus:ring-[#168653]"
                >
                  {uniqueCommodities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {trendsData?.historicalDaily && trendsData.historicalDaily.length > 0 && (
                <div className="flex items-center justify-between text-xs pt-3 pb-1">
                  <span className="font-semibold text-[var(--text-secondary)]">
                    Current Modal: <strong className="text-[var(--text-primary)] font-black">₹{trendsData.currentModalPrice.toLocaleString()}/qtl</strong>
                  </span>
                  <span
                    className={`font-bold flex items-center gap-1 ${
                      trendsData.thirtyDayChangePct >= 0 ? "text-emerald-600 dark:text-[#00F5A0]" : "text-red-500"
                    }`}
                  >
                    {trendsData.thirtyDayChangePct >= 0 ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                    {trendsData.thirtyDayChangePct > 0 ? `+${trendsData.thirtyDayChangePct}` : trendsData.thirtyDayChangePct}% (30d change)
                  </span>
                </div>
              )}
            </div>

            {loadingTrends ? (
              <div className="flex-1 min-h-[300px] flex flex-col items-center justify-center space-y-2 py-8">
                <div className="w-8 h-8 border-2 border-[#00F5A0] border-t-transparent rounded-full animate-spin" />
                <span className="text-xs text-[var(--text-secondary)]">Analyzing 30-day modal trend pattern...</span>
              </div>
            ) : trendsData?.historicalDaily && trendsData.historicalDaily.length > 0 ? (
              <div className="flex-1 flex flex-col justify-center min-h-[290px] sm:min-h-[310px] w-full my-2">
                <div className="w-full h-full min-h-[270px] sm:min-h-[290px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trendsData.historicalDaily} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                      <defs>
                        <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#00F5A0" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#00F5A0" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                      <XAxis dataKey="displayDate" tick={{ fontSize: 10 }} />
                      <YAxis domain={["auto", "auto"]} tickFormatter={(v) => `₹${v}`} tick={{ fontSize: 10 }} />
                      <Tooltip formatter={(value: any) => [`₹${value}/qtl`, "Modal Price"]} labelFormatter={(label) => `Date: ${label}`} />
                      <Area type="monotone" dataKey="modalPrice" stroke="#168653" strokeWidth={2.5} fill="url(#priceGradient)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ) : (
              <div className="flex-1 min-h-[280px] flex flex-col items-center justify-center text-[var(--text-secondary)] py-8">
                <BarChart3 className="w-8 h-8 opacity-30 text-[#00F5A0] mb-2" />
                <span className="text-xs">No price history available for {selectedCommodity}</span>
              </div>
            )}

            <div className="text-[10px] text-[var(--text-secondary)] text-right pt-2 border-t border-[var(--border)]/40">
              Reporting Source: AGMARKNET Daily Returns &bull; Realized wholesale closure
            </div>
          </div>

          {/* Best Mandi Comparison & Net Realization (5 cols on XL) */}
          <div className="xl:col-span-5 bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 sm:p-6 shadow-xs flex flex-col justify-between min-w-0">
            <div>
              <div className="pb-3 border-b border-[var(--border)]">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#FFB703]">
                  Mandi Arbitrage &amp; Transport Realization
                </span>
                <h2 className="text-sm font-bold text-[var(--text-primary)] mt-0.5 flex items-center gap-2">
                  <Truck className="w-4 h-4 text-[#FFB703]" />
                  Best Selling Market (for 50 Quintals)
                </h2>
              </div>
            </div>

            {loadingTrends ? (
              <div className="flex-1 min-h-[300px] flex flex-col items-center justify-center space-y-2 py-8">
                <div className="w-7 h-7 border-2 border-[#FFB703] border-t-transparent rounded-full animate-spin mx-auto" />
                <span className="text-xs text-[var(--text-secondary)]">Calculating transport net realization...</span>
              </div>
            ) : mandiComparison?.bestMarket ? (
              <div className="flex-1 flex flex-col justify-between space-y-3 pt-2">
                {/* Recommended Selling Market Card */}
                <div className="p-3.5 sm:p-4 rounded-xl bg-gradient-to-br from-[#168653]/15 to-[#00F5A0]/10 border border-[#00F5A0]/30 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-[#168653] dark:text-[#00F5A0] uppercase tracking-wider">
                      🏆 Recommended Selling Market
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#00F5A0]/20 text-[#168653] dark:text-[#00F5A0] font-bold">
                      {mandiComparison.bestMarket.distanceKm} km away
                    </span>
                  </div>
                  <div className="text-base font-black text-[var(--text-primary)]">
                    {mandiComparison.bestMarket.marketName}
                  </div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    District: {mandiComparison.bestMarket.district} &bull; Rate: ₹{mandiComparison.bestMarket.modalPricePerQuintal.toLocaleString()}/qtl
                  </div>
                  <div className="pt-2 border-t border-[var(--border)]/50 flex items-center justify-between text-xs">
                    <span>Net Estimated Realization:</span>
                    <span className="text-lg font-black text-emerald-600 dark:text-[#00F5A0]">
                      {formatCurrency(mandiComparison.bestMarket.netRealizationInr)}
                    </span>
                  </div>
                  <div className="text-[10px] text-[var(--text-secondary)]">
                    Includes minus ₹{mandiComparison.bestMarket.transportCost} transport + ₹{mandiComparison.bestMarket.mandiFee} statutory APMC cess.
                  </div>
                </div>

                {/* Other Alternative Markets with Pagination */}
                {(() => {
                  const rawList = mandiComparison?.allMarkets || [];
                  const bestName = mandiComparison?.bestMarket?.marketName;
                  // Exclude best market from alternative realizations if others exist
                  const filtered = rawList.filter((m: any) => m.marketName !== bestName);
                  const displayMarkets = filtered.length > 0 ? filtered : rawList;

                  if (displayMarkets.length === 0) return null;

                  const totalPages = Math.ceil(displayMarkets.length / 3);
                  const startIndex = mandiPage * 3;
                  const currentItems = displayMarkets.slice(startIndex, startIndex + 3);

                  return (
                    <div className="space-y-2 pt-1">
                      <div className="flex items-center justify-between">
                        <div className="text-[11px] font-bold text-[var(--text-secondary)] uppercase">
                          Alternative Mandi Realizations
                        </div>
                        {displayMarkets.length > 3 && (
                          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--text-secondary)]">
                            <span>
                              {startIndex + 1}-{Math.min(startIndex + 3, displayMarkets.length)} of {displayMarkets.length}
                            </span>
                            <button
                              type="button"
                              onClick={() => setMandiPage((p) => Math.max(0, p - 1))}
                              disabled={mandiPage === 0}
                              className="p-1 rounded-md border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-muted)] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
                              aria-label="Previous alternative markets"
                            >
                              <ChevronLeft className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setMandiPage((p) => Math.min(totalPages - 1, p + 1))}
                              disabled={mandiPage >= totalPages - 1}
                              className="p-1 rounded-md border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-muted)] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
                              aria-label="Next alternative markets"
                            >
                              <ChevronRight className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="space-y-2">
                        {currentItems.map((m: any, idx: number) => {
                          const itemIndex = startIndex + idx;
                          return (
                            <div
                              key={`alt-mandi-${m.marketName}-${m.district || ""}-${itemIndex}`}
                              className="p-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] flex items-center justify-between text-xs hover:border-[#168653]/40 transition-colors"
                            >
                              <div>
                                <div className="font-semibold text-[var(--text-primary)]">{m.marketName}</div>
                                <div className="text-[10px] text-[var(--text-secondary)]">
                                  ₹{m.modalPricePerQuintal.toLocaleString()}/qtl &bull; {m.distanceKm} km
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="font-black text-[var(--text-primary)]">{formatCurrency(m.netRealizationInr)}</div>
                                <div className="text-[10px] text-[var(--text-secondary)]">Net Return</div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}
              </div>
            ) : (
              <div className="flex-1 min-h-[280px] flex flex-col items-center justify-center text-[var(--text-secondary)] py-8">
                <Truck className="w-8 h-8 opacity-30 text-[#FFB703] mx-auto mb-2" />
                <span className="text-xs">No mandi arbitrage data for {selectedCommodity}</span>
              </div>
            )}
          </div>
        </div>

        {/* 3. Comprehensive Mandi Price & Visual Commodity Section */}
        <div ref={tableSectionRef} className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 sm:p-6 shadow-xs space-y-5 scroll-mt-20">
          {/* Section Toolbar: Search, Filters, View Switcher & Per-Page Controls */}
          <div className="flex flex-col gap-3.5 pb-4 border-b border-[var(--border)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-[#168653] dark:text-[#00F5A0]" />
                  {viewMode === "grid" ? "Commodity Market Visual Grid" : "Regulated Mandi Daily Price Ledger"}
                </h2>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#168653]/15 text-[#168653] dark:text-[#00F5A0] border border-[#168653]/25">
                  {filteredPrices.length} Records
                </span>
                {(isAdmin || isStaff) ? (
                  <span className="hidden sm:inline-flex items-center gap-1 text-[10px] text-amber-700 dark:text-amber-300 font-bold bg-amber-500/15 px-2.5 py-0.5 rounded-full border border-amber-500/30">
                    <ShieldCheck className="w-3 h-3" />
                    Admin Density: {viewMode === "grid" ? `${gridImagesPerPage} images` : `${listDetailsPerPage} details`} / page
                  </span>
                ) : (
                  <span className="hidden sm:inline-flex items-center gap-1 text-[10px] text-emerald-700 dark:text-emerald-300 font-bold bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                    ⚡ {currentItemsPerPage} per page (Fast Load)
                  </span>
                )}
              </div>

              {/* View Switcher: Grid (Images) vs List (Details) */}
              <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] self-start sm:self-auto shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setViewMode("grid");
                    try { localStorage.setItem("agroai_market_view_mode", "grid"); } catch {}
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    viewMode === "grid"
                      ? "bg-[#168653] text-white shadow-xs"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                  title="Grid View: Visual Commodity Cards with Real Photos"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Grid (Images)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setViewMode("list");
                    try { localStorage.setItem("agroai_market_view_mode", "list"); } catch {}
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    viewMode === "list"
                      ? "bg-[#168653] text-white shadow-xs"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                  title="List View: Comprehensive Data Table Ledger"
                >
                  <List className="w-3.5 h-3.5" />
                  <span>List (Details)</span>
                </button>
              </div>
            </div>

            {/* Filter Controls Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 items-center">
              {/* Search Field (5 cols on LG) */}
              <div className="relative sm:col-span-2 lg:col-span-5">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
                <input
                  type="text"
                  placeholder="Search commodity (e.g. Paddy, Cotton, Tomato) or Mandi..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653]"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* District Dropdown (2 cols on LG) */}
              <div className="lg:col-span-2">
                <select
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653] cursor-pointer"
                >
                  {uniqueDistricts.map((d) => (
                    <option key={d} value={d}>
                      {d === "All" ? "All Districts" : `District: ${d}`}
                    </option>
                  ))}
                </select>
              </div>

              {/* Crop Category Filter (2 cols on LG) */}
              <div className="lg:col-span-2">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653] cursor-pointer"
                >
                  {CATEGORY_OPTIONS.map((c) => (
                    <option key={c} value={c}>
                      {c === "All" ? "All Categories" : `Category: ${c}`}
                    </option>
                  ))}
                </select>
              </div>

              {/* Per-Page Selector (Admin-Only Control vs Regular User High-Performance Badge) */}
              <div className="lg:col-span-3 flex items-center justify-between sm:justify-end gap-2">
                {isAdmin || isStaff ? (
                  viewMode === "grid" ? (
                    <div className="flex items-center gap-1.5 p-1 px-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 w-full sm:w-auto">
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                      <span className="text-[10px] font-bold text-amber-800 dark:text-amber-300 whitespace-nowrap">
                        Admin Limit:
                      </span>
                      <select
                        value={gridImagesPerPage}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setGridImagesPerPage(val);
                          try { localStorage.setItem("agroai_market_grid_limit", String(val)); } catch {}
                        }}
                        className="px-2 py-0.5 rounded-lg bg-white dark:bg-[#101A15] border border-amber-500/40 text-[11px] font-black text-amber-900 dark:text-amber-300 focus:outline-none cursor-pointer"
                        title="Admin control: Set how many images show per page"
                      >
                        {GRID_IMAGES_PER_PAGE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt} images / page
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 p-1 px-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 w-full sm:w-auto">
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                      <span className="text-[10px] font-bold text-amber-800 dark:text-amber-300 whitespace-nowrap">
                        Admin Limit:
                      </span>
                      <select
                        value={listDetailsPerPage}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setListDetailsPerPage(val);
                          try { localStorage.setItem("agroai_market_list_limit", String(val)); } catch {}
                        }}
                        className="px-2 py-0.5 rounded-lg bg-white dark:bg-[#101A15] border border-amber-500/40 text-[11px] font-black text-amber-900 dark:text-amber-300 focus:outline-none cursor-pointer"
                        title="Admin control: Set how many details show per page"
                      >
                        {LIST_DETAILS_PER_PAGE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt} details / page
                          </option>
                        ))}
                      </select>
                    </div>
                  )
                ) : (
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-xs text-[var(--text-secondary)]">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>
                      Optimized: <strong>{currentItemsPerPage}</strong> {viewMode === "grid" ? "cards" : "rows"} / page
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Core Data Display: GRID VIEW (Images) vs LIST VIEW (Details Table) */}
          {loading ? (
            <div className="py-20 text-center space-y-3">
              <div className="w-9 h-9 border-3 border-[#00F5A0] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs text-[var(--text-secondary)]">Loading live APMC Mandi prices &amp; commodity records...</p>
            </div>
          ) : paginatedPrices.length === 0 ? (
            <div className="py-16 text-center space-y-4 rounded-2xl border-2 border-dashed border-[var(--border)] bg-[var(--surface-muted)]/50">
              <div className="w-12 h-12 rounded-2xl bg-[#168653]/15 text-[#168653] dark:text-[#00F5A0] flex items-center justify-center mx-auto">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[var(--text-primary)]">No Mandi Price Records Found</h3>
                <p className="text-xs text-[var(--text-secondary)] mt-1 max-w-md mx-auto">
                  No market commodities match your search query or filter criteria. Try resetting the filters or switching districts.
                </p>
              </div>
              <button
                onClick={() => {
                  setSearchQuery("");
                  setSelectedDistrict("All");
                  setSelectedCategory("All");
                }}
                className="px-4 py-2 rounded-xl bg-[#168653] text-white text-xs font-bold shadow-xs inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#123B2A] transition-all"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset All Filters
              </button>
            </div>
          ) : viewMode === "grid" ? (
            /* ========================================================================= */
            /* 3.A GRID STRUCTURE: CARDS WITH COMMODITY PHOTOGRAPHY & VISUAL METRICS   */
            /* ========================================================================= */
            <div className={getGridClasses()}>
              {paginatedPrices.map((item) => {
                const meta = getCommodityMeta(item.commodity_name, item.commodity_name_ta);
                const isSelected = selectedCommodity === item.commodity_name;
                const minPrice = item.min_price_per_quintal || item.modal_price_per_quintal * 0.9;
                const maxPrice = item.max_price_per_quintal || item.modal_price_per_quintal * 1.1;
                const modalPrice = item.modal_price_per_quintal || 0;
                const priceRange = maxPrice - minPrice;
                const rangePct = priceRange > 0 ? Math.min(100, Math.max(0, ((modalPrice - minPrice) / priceRange) * 100)) : 50;

                const isHorizontal = densityConfig.cardOrientation === "horizontal";

                return (
                  <div
                    key={item.id}
                    className={`group rounded-2xl bg-[var(--surface)] border transition-all duration-200 overflow-hidden shadow-2xs hover:shadow-md ${
                      isHorizontal ? "flex flex-col sm:flex-row justify-between" : "flex flex-col justify-between"
                    } ${
                      isSelected
                        ? "border-[#168653] dark:border-[#00F5A0] ring-2 ring-[#00F5A0]/20"
                        : "border-[var(--border)] hover:border-[#168653]/60"
                    }`}
                  >
                    {/* Visual Card Image Banner */}
                    <div className={`relative overflow-hidden bg-slate-900 ${
                      isHorizontal ? "h-44 sm:h-auto sm:w-48 lg:w-56 shrink-0" : "h-44 sm:h-48 w-full"
                    }`}>
                      {/* Image with fallback */}
                      <img
                        src={meta.imageUrl}
                        alt={item.commodity_name}
                        loading="lazy"
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          // Fallback to stylized agricultural placeholder
                          (e.target as HTMLElement).style.display = "none";
                        }}
                      />

                      {/* Dark Gradient Overlay for Readability */}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent pointer-events-none" />

                      {/* Top Badges: Category & Trend */}
                      <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider backdrop-blur-md bg-black/55 text-white border border-white/20 flex items-center gap-1 shadow-xs">
                          <span>{meta.emoji}</span>
                          <span>{meta.category}</span>
                        </span>

                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-black tracking-wide backdrop-blur-md shadow-xs flex items-center gap-1 ${
                            item.trend === "up"
                              ? "bg-emerald-500/90 text-white"
                              : item.trend === "down"
                              ? "bg-rose-500/90 text-white"
                              : "bg-slate-700/80 text-white"
                          }`}
                        >
                          {item.trend === "up" ? (
                            <TrendingUp className="w-3 h-3" />
                          ) : item.trend === "down" ? (
                            <TrendingDown className="w-3 h-3" />
                          ) : (
                            <Minus className="w-3 h-3" />
                          )}
                          <span>{item.trend.toUpperCase()}</span>
                        </span>
                      </div>

                      {/* Bottom Banner Labels (Over Image) */}
                      <div className="absolute bottom-2.5 left-3 right-3 text-white pointer-events-none">
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-base sm:text-lg font-black tracking-tight drop-shadow-md truncate">
                            {item.commodity_name}
                          </h3>
                          {meta.nameTa && (
                            <span className="text-xs font-bold text-[#D9F99D] dark:text-[#00F5A0] drop-shadow-sm truncate">
                              ({meta.nameTa})
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-white/80 drop-shadow-xs flex items-center gap-1 mt-0.5 truncate">
                          <MapPin className="w-3 h-3 text-[#00F5A0] shrink-0" />
                          <span className="truncate">{item.market_name}, {item.district}</span>
                        </div>
                      </div>
                    </div>

                    {/* Card Content Body */}
                    <div className="p-3.5 sm:p-4 space-y-3.5 flex-1 flex flex-col justify-between">
                      <div>
                        {/* Variety & Source Badges */}
                        <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)] pb-2 border-b border-[var(--border)]">
                          <span className="font-medium truncate max-w-[150px]">
                            Variety: <strong className="text-[var(--text-primary)]">{item.variety || "Standard"}</strong>
                          </span>
                          <span className="px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider bg-[#168653]/15 text-[#168653] dark:text-[#00F5A0]">
                            {item.source}
                          </span>
                        </div>

                        {/* Modal Price Highlight */}
                        <div className="pt-2 flex items-baseline justify-between">
                          <div>
                            <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider block">
                              Modal Rate
                            </span>
                            <div className="text-xl sm:text-2xl font-black text-[var(--text-primary)] tracking-tight">
                              {formatCurrency(modalPrice)}
                              <span className="text-xs font-semibold text-[var(--text-secondary)] ml-1">/ qtl</span>
                            </div>
                          </div>

                          <div className="text-right">
                            <span className="text-[10px] text-[var(--text-secondary)] block">Approx. Retail</span>
                            <span className="text-xs font-bold text-emerald-600 dark:text-[#00F5A0]">
                              ₹{(modalPrice / 100).toFixed(1)}/kg
                            </span>
                          </div>
                        </div>

                        {/* Price Range Visual Indicator Track */}
                        <div className="mt-2.5 space-y-1">
                          <div className="flex items-center justify-between text-[10px] text-[var(--text-secondary)] font-medium">
                            <span>Min: ₹{minPrice.toLocaleString()}</span>
                            <span>Max: ₹{maxPrice.toLocaleString()}</span>
                          </div>
                          <div className="h-1.5 w-full bg-[var(--surface-muted)] rounded-full overflow-hidden relative">
                            <div
                              className="h-full bg-gradient-to-r from-emerald-500 to-[#00F5A0] rounded-full"
                              style={{ width: `${rangePct}%` }}
                            />
                          </div>
                        </div>

                        {/* Daily Arrivals Metric */}
                        <div className="mt-3 pt-2.5 border-t border-[var(--border)] flex items-center justify-between text-xs">
                          <span className="text-[11px] text-[var(--text-secondary)] flex items-center gap-1">
                            <Scale className="w-3.5 h-3.5 text-[#168653]" />
                            Arrivals Today:
                          </span>
                          <span className="font-extrabold text-[var(--text-primary)]">
                            {item.arrivals_in_tonnes > 0 ? `${item.arrivals_in_tonnes} Tonnes` : "Active Trading"}
                          </span>
                        </div>
                      </div>

                      {/* Card Action Button */}
                      <button
                        type="button"
                        onClick={() => handleSelectCommodityForTrend(item.commodity_name)}
                        className={`w-full py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          isSelected
                            ? "bg-[#168653] text-white shadow-xs"
                            : "bg-[var(--surface-muted)] text-[var(--text-primary)] hover:bg-[#168653] hover:text-white"
                        }`}
                      >
                        <BarChart3 className="w-3.5 h-3.5" />
                        <span>{isSelected ? "Active in 30d Trend" : "Analyze Price Trend"}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* ========================================================================= */
            /* 3.B LIST VIEW: COMPREHENSIVE MANDI PRICE TABLE LEDGER                     */
            /* ========================================================================= */
            <div className="relative overflow-x-auto overflow-y-auto max-h-[560px] rounded-xl border border-[var(--border)] scrollbar-thin scrollbar-thumb-emerald-700/40 scrollbar-track-transparent">
              <table className="w-full text-xs text-left border-collapse">
                <thead className="sticky top-0 z-10 bg-[var(--surface)] shadow-xs">
                  <tr className="border-b border-[var(--border)] text-[var(--text-secondary)] text-[11px] bg-[var(--surface)] backdrop-blur-sm">
                    <th className="py-3 px-3 font-semibold bg-[var(--surface)]">Commodity &amp; Variety</th>
                    <th className="py-3 px-3 font-semibold bg-[var(--surface)]">Mandi &amp; District</th>
                    <th className="py-3 px-3 text-right font-semibold bg-[var(--surface)]">Min (₹/qtl)</th>
                    <th className="py-3 px-3 text-right font-semibold bg-[var(--surface)]">Max (₹/qtl)</th>
                    <th className="py-3 px-3 text-right font-semibold bg-[var(--surface)]">Modal Price</th>
                    <th className="py-3 px-3 text-right font-semibold bg-[var(--surface)]">Arrivals (T)</th>
                    <th className="py-3 px-3 text-center font-semibold bg-[var(--surface)]">Trend</th>
                    <th className="py-3 px-3 text-center font-semibold bg-[var(--surface)]">Reporting Date</th>
                    <th className="py-3 px-3 text-center font-semibold bg-[var(--surface)]">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]/60">
                  {paginatedPrices.map((item) => {
                    const isSelected = selectedCommodity === item.commodity_name;
                    return (
                      <tr
                        key={item.id}
                        className={`hover:bg-[var(--surface-muted)] transition-colors ${
                          isSelected ? "bg-[#168653]/10 font-medium" : ""
                        }`}
                      >
                        <td className="py-3 px-3">
                          <div className="font-bold text-[var(--text-primary)]">{item.commodity_name}</div>
                          <div className="text-[10px] text-[var(--text-secondary)]">{item.variety || "Standard"}</div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-semibold text-[var(--text-primary)]">{item.market_name}</div>
                          <div className="text-[10px] text-[var(--text-secondary)]">
                            {item.district}, {item.state}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right font-medium text-[var(--text-secondary)]">
                          {formatCurrency(item.min_price_per_quintal)}
                        </td>
                        <td className="py-3 px-3 text-right font-medium text-[var(--text-secondary)]">
                          {formatCurrency(item.max_price_per_quintal)}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <span className="font-black text-sm text-[var(--text-primary)]">
                            {formatCurrency(item.modal_price_per_quintal)}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right font-semibold text-[var(--text-primary)]">
                          {item.arrivals_in_tonnes} T
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              item.trend === "up"
                                ? "bg-[#00F5A0]/15 text-[#168653] dark:text-[#00F5A0]"
                                : item.trend === "down"
                                ? "bg-red-500/15 text-red-500"
                                : "bg-slate-500/15 text-slate-400"
                            }`}
                          >
                            {item.trend === "up" ? (
                              <TrendingUp className="w-3 h-3" />
                            ) : item.trend === "down" ? (
                              <TrendingDown className="w-3 h-3" />
                            ) : (
                              <Minus className="w-3 h-3" />
                            )}
                            {item.trend.toUpperCase()}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center text-[10px] text-[var(--text-secondary)]">
                          {item.last_reporting_date}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleSelectCommodityForTrend(item.commodity_name)}
                            className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-[#168653]/15 text-[#168653] dark:text-[#00F5A0] hover:bg-[#168653] hover:text-white transition-colors cursor-pointer"
                          >
                            Analyze
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Table & Grid Footer with Pagination Controls */}
          <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-[var(--text-secondary)] px-1 pt-3 gap-3 border-t border-[var(--border)]">
            <div className="flex items-center gap-2">
              <span>
                Showing <strong className="text-[var(--text-primary)]">{filteredPrices.length === 0 ? 0 : startIndex + 1}</strong> to{" "}
                <strong className="text-[var(--text-primary)]">{Math.min(startIndex + currentItemsPerPage, filteredPrices.length)}</strong> of{" "}
                <strong className="text-[var(--text-primary)]">{filteredPrices.length}</strong> items (
                <span className="font-semibold text-[#168653] dark:text-[#00F5A0]">
                  {viewMode === "grid" ? `${gridImagesPerPage} images/page` : `${listDetailsPerPage} details/page`}
                </span>
                )
              </span>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center gap-1.5 flex-wrap justify-center">
                <button
                  type="button"
                  onClick={() => handlePageChange(Math.max(currentPage - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-white dark:bg-[#101A15] text-[var(--text-primary)] font-bold text-xs hover:border-[#168653] disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  Previous
                </button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum = i + 1;
                    if (totalPages > 5 && currentPage > 3) {
                      pageNum = currentPage - 2 + i;
                      if (pageNum > totalPages) pageNum = totalPages - (4 - i);
                    }
                    if (pageNum < 1 || pageNum > totalPages) return null;
                    return (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => handlePageChange(pageNum)}
                        className={`w-7 h-7 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          currentPage === pageNum
                            ? "bg-[#168653] text-white shadow-xs"
                            : "border border-[var(--border)] bg-white dark:bg-[#101A15] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => handlePageChange(Math.min(currentPage + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-white dark:bg-[#101A15] text-[var(--text-primary)] font-bold text-xs hover:border-[#168653] disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 4. ADMIN DENSITY & GRID CONFIGURATION MODAL DIALOG                        */}
        {/* ========================================================================= */}
        {adminConfigOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="w-full max-w-lg rounded-3xl bg-[var(--surface)] border border-[var(--border)] p-6 shadow-2xl space-y-6">
              <div className="flex items-start justify-between pb-3 border-b border-[var(--border)]">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-[var(--text-primary)]">
                      Admin Page Density &amp; Grid Controls
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Set default image card quantities, detailed table rows, and grid columns for users.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setAdminConfigOpen(false)}
                  className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4 text-xs">
                {/* 1. Grid Mode Images Per Page */}
                <div>
                  <label className="block font-bold text-[var(--text-primary)] mb-1.5">
                    1. Images Per Page in Grid View (படங்கள் ஒரு பக்கத்திற்கு)
                  </label>
                  <p className="text-[11px] text-[var(--text-secondary)] mb-2">
                    Controls how many visual commodity photo cards render on each pagination cycle.
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    {GRID_IMAGES_PER_PAGE_OPTIONS.map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setGridImagesPerPage(val)}
                        className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          gridImagesPerPage === val
                            ? "bg-[#168653] text-white border-[#168653] shadow-xs"
                            : "bg-[var(--surface-muted)] text-[var(--text-primary)] border-[var(--border)] hover:border-[#168653]"
                        }`}
                      >
                        {val} Images
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. List Mode Details Per Page */}
                <div>
                  <label className="block font-bold text-[var(--text-primary)] mb-1.5">
                    2. Details Per Page in Table View (விவரங்களின் பட்டியல் எண்ணிக்கை)
                  </label>
                  <p className="text-[11px] text-[var(--text-secondary)] mb-2">
                    Controls how many tabular mandi records display in the detailed price ledger.
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {LIST_DETAILS_PER_PAGE_OPTIONS.map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setListDetailsPerPage(val)}
                        className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          listDetailsPerPage === val
                            ? "bg-[#168653] text-white border-[#168653] shadow-xs"
                            : "bg-[var(--surface-muted)] text-[var(--text-primary)] border-[var(--border)] hover:border-[#168653]"
                        }`}
                      >
                        {val} Records
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Grid Column Density */}
                <div>
                  <label className="block font-bold text-[var(--text-primary)] mb-1.5">
                    3. Grid Column Layout Structure (கட்டம் அமைப்பு)
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setGridCols("adaptive")}
                      className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        gridCols === "adaptive"
                          ? "bg-[#168653] text-white border-[#168653]"
                          : "bg-[var(--surface-muted)] text-[var(--text-primary)] border-[var(--border)]"
                      }`}
                    >
                      Adaptive (Auto)
                    </button>
                    <button
                      type="button"
                      onClick={() => setGridCols("3")}
                      className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        gridCols === "3"
                          ? "bg-[#168653] text-white border-[#168653]"
                          : "bg-[var(--surface-muted)] text-[var(--text-primary)] border-[var(--border)]"
                      }`}
                    >
                      3 Columns
                    </button>
                    <button
                      type="button"
                      onClick={() => setGridCols("4")}
                      className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        gridCols === "4"
                          ? "bg-[#168653] text-white border-[#168653]"
                          : "bg-[var(--surface-muted)] text-[var(--text-primary)] border-[var(--border)]"
                      }`}
                    >
                      4 Columns
                    </button>
                  </div>
                </div>

                {/* 4. Default View Preference */}
                <div>
                  <label className="block font-bold text-[var(--text-primary)] mb-1.5">
                    4. Default Display Mode for Farmers (தொடக்கக் காட்சி)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setViewMode("grid")}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        viewMode === "grid"
                          ? "bg-[#168653] text-white border-[#168653]"
                          : "bg-[var(--surface-muted)] text-[var(--text-primary)] border-[var(--border)]"
                      }`}
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                      <span>Grid View (Images)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode("list")}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        viewMode === "list"
                          ? "bg-[#168653] text-white border-[#168653]"
                          : "bg-[var(--surface-muted)] text-[var(--text-primary)] border-[var(--border)]"
                      }`}
                    >
                      <List className="w-3.5 h-3.5" />
                      <span>List View (Details)</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={resetAdminDefaults}
                  className="px-3.5 py-2 rounded-xl border border-[var(--border)] text-xs font-bold text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Defaults</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAdminConfigOpen(false)}
                    className="px-4 py-2 rounded-xl border border-[var(--border)] text-xs font-bold text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={saveAdminPreferences}
                    className="px-5 py-2 rounded-xl bg-[#168653] hover:bg-[#123B2A] text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
                  >
                    <Check className="w-4 h-4" />
                    <span>Save Admin Settings</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
