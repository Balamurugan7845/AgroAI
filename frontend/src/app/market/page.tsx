"use client";

import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { apiRequest } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n";
import { formatCurrency } from "@/lib/utils";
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
  BarChart3,
  HelpCircle,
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
  id: number;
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

export default function MarketIntelligencePage() {
  const { t } = useI18n();

  const [prices, setPrices] = useState<MarketPrice[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingTrends, setLoadingTrends] = useState<boolean>(false);
  const [syncing, setSyncing] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedDistrict, setSelectedDistrict] = useState<string>("All");
  const [selectedCommodity, setSelectedCommodity] = useState<string>("Paddy (Dhan)");
  const [trendsData, setTrendsData] = useState<any>(null);
  const [mandiComparison, setMandiComparison] = useState<any>(null);
  const [sourceStatus, setSourceStatus] = useState<any>(null);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  // Pagination for Mandi Ledger
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(10);

  useEffect(() => {
    loadMarketData();
  }, []);

  useEffect(() => {
    if (selectedCommodity) {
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
        trend: p.trend || "stable",
        arrivals_in_tonnes: Number(p.arrivals_in_tonnes ?? p.arrival_tonnes ?? 0),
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

      // Normalize trends
      if (trends) {
        let historyArray = trends.historicalDaily || [];
        if ((!historyArray || historyArray.length === 0) && Array.isArray(trends.history)) {
          historyArray = trends.history.map((h: any) => ({
            date: h.date,
            displayDate: new Date(h.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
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

      // Normalize mandis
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
    return matchesSearch && matchesDistrict;
  });

  // Reset to page 1 on search or filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedDistrict, itemsPerPage]);

  const totalPages = Math.ceil(filteredPrices.length / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedPrices = filteredPrices.slice(startIndex, startIndex + itemsPerPage);

  const uniqueDistricts = ["All", ...Array.from(new Set(prices.map((p) => p.district).filter(Boolean)))];
  const uniqueCommodities = Array.from(new Set(prices.map((p) => p.commodity_name).filter(Boolean)));

  return (
    <DashboardLayout>
      <div className="space-y-8 pb-20">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#168653]/15 text-[#00F5A0] dark:text-[#86B94A] text-xs font-bold mb-1.5">
              <TrendingUp className="w-3.5 h-3.5" />
              AGMARKNET & e-NAM Authoritative Feed
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] tracking-tight">
              Live Mandi Price & Market Intelligence
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1 max-w-3xl">
              Daily wholesale modal prices, mandi arrival volumes, and comparative transport realization for Tamil Nadu regulated markets.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={triggerMarketSync}
              disabled={syncing}
              className="px-4 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-[#168653] to-[#00F5A0] text-slate-950 flex items-center gap-2 shadow-sm hover:opacity-95 transition-all cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${syncing ? "animate-spin" : ""}`} />
              {syncing ? "Syncing AGMARKNET..." : "Sync Market Feed"}
            </button>
          </div>
        </div>

        {syncMessage && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-[#00F5A0] text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#00F5A0]" />
            {syncMessage}
          </div>
        )}

        {/* 1. Market Source Status & Freshness Ribbon */}
        {sourceStatus?.sources && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {sourceStatus.sources.map((src: any) => (
              <div key={src.sourceCode} className="p-3.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] shadow-2xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">
                    {src.sourceCode}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-[#00F5A0]/15 text-[#00F5A0]">
                    {src.status}
                  </span>
                </div>
                <div className="text-xs font-bold text-[var(--text-primary)] truncate">{src.sourceName}</div>
                <div className="text-[10px] text-[var(--text-secondary)] flex items-center gap-1 mt-1">
                  <Clock className="w-3 h-3 text-[#168653]" />
                  Freshness: {src.dataFreshnessHours}h ago • {src.recordsSyncedToday} records
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 2. Interactive Commodity Trend & Best Selling Market Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Historical Trend Chart */}
          <div className="lg:col-span-7 bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-[#00F5A0]">
                  Price Pattern Analysis
                </span>
                <h2 className="text-sm font-bold text-[var(--text-primary)] mt-0.5 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-[#168653]" />
                  30-Day Modal Price History: {selectedCommodity}
                </h2>
              </div>

              <select
                value={selectedCommodity}
                onChange={(e) => setSelectedCommodity(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)]"
              >
                {uniqueCommodities.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {loadingTrends ? (
              <div className="h-64 flex flex-col items-center justify-center space-y-2">
                <div className="w-8 h-8 border-2 border-[#00F5A0] border-t-transparent rounded-full animate-spin" />
                <span className="text-xs text-[var(--text-secondary)]">Analyzing 30-day modal trend pattern...</span>
              </div>
            ) : trendsData?.historicalDaily && trendsData.historicalDaily.length > 0 ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--text-secondary)]">
                    Current Modal: <strong className="text-[var(--text-primary)] font-black">₹{trendsData.currentModalPrice}/qtl</strong>
                  </span>
                  <span className={`font-bold flex items-center gap-1 ${
                    trendsData.thirtyDayChangePct >= 0 ? "text-[#00F5A0]" : "text-red-500"
                  }`}>
                    {trendsData.thirtyDayChangePct >= 0 ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                    {trendsData.thirtyDayChangePct > 0 ? `+${trendsData.thirtyDayChangePct}` : trendsData.thirtyDayChangePct}% (30d change)
                  </span>
                </div>

                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trendsData.historicalDaily}>
                      <defs>
                        <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#00F5A0" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#00F5A0" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                      <XAxis dataKey="displayDate" tick={{ fontSize: 10 }} />
                      <YAxis
                        domain={["auto", "auto"]}
                        tickFormatter={(v) => `₹${v}`}
                        tick={{ fontSize: 10 }}
                      />
                      <Tooltip
                        formatter={(value: any) => [`₹${value}/qtl`, "Modal Price"]}
                        labelFormatter={(label) => `Date: ${label}`}
                      />
                      <Area
                        type="monotone"
                        dataKey="modalPrice"
                        stroke="#00F5A0"
                        strokeWidth={2.5}
                        fill="url(#priceGradient)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <div className="text-[10px] text-[var(--text-secondary)] text-right">
                  Reporting Source: AGMARKNET Daily Returns. Daily data reflects actual market close.
                </div>
              </div>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-[var(--text-secondary)]">
                <BarChart3 className="w-8 h-8 opacity-30 text-[#00F5A0] mb-2" />
                <span className="text-xs">No price history available for {selectedCommodity}</span>
              </div>
            )}
          </div>

          {/* Best Mandi Comparison & Net Realization */}
          <div className="lg:col-span-5 bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 shadow-xs space-y-4">
            <div className="pb-3 border-b border-[var(--border)]">
              <span className="text-[10px] font-black uppercase tracking-wider text-[#FFB703]">
                Mandi Arbitrage & Transport Realization
              </span>
              <h2 className="text-sm font-bold text-[var(--text-primary)] mt-0.5 flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#FFB703]" />
                Best Selling Market (for 50 Quintals)
              </h2>
            </div>

            {loadingTrends ? (
              <div className="p-8 text-center space-y-2">
                <div className="w-7 h-7 border-2 border-[#FFB703] border-t-transparent rounded-full animate-spin mx-auto" />
                <span className="text-xs text-[var(--text-secondary)]">Calculating transport net realization...</span>
              </div>
            ) : mandiComparison?.bestMarket ? (
              <>
                <div className="p-4 rounded-xl bg-gradient-to-br from-[#168653]/15 to-[#00F5A0]/10 border border-[#00F5A0]/30 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-[#00F5A0] uppercase tracking-wider">
                      🏆 Recommended Selling Market
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#00F5A0]/20 text-[#00F5A0] font-bold">
                      {mandiComparison.bestMarket.distanceKm} km away
                    </span>
                  </div>
                  <div className="text-base font-black text-[var(--text-primary)]">
                    {mandiComparison.bestMarket.marketName}
                  </div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    District: {mandiComparison.bestMarket.district} • Rate: ₹{mandiComparison.bestMarket.modalPricePerQuintal}/qtl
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

                {/* Other Alternative Markets */}
                {mandiComparison?.allMarkets && mandiComparison.allMarkets.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-bold text-[var(--text-secondary)] uppercase">
                      Alternative Mandi Realizations
                    </div>
                    <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                      {mandiComparison.allMarkets.map((m: any, i: number) => (
                        <div
                          key={i}
                          className="p-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] flex items-center justify-between text-xs"
                        >
                          <div>
                            <div className="font-semibold text-[var(--text-primary)]">{m.marketName}</div>
                            <div className="text-[10px] text-[var(--text-secondary)]">₹{m.modalPricePerQuintal}/qtl • {m.distanceKm} km</div>
                          </div>
                          <div className="text-right">
                            <div className="font-black text-[var(--text-primary)]">{formatCurrency(m.netRealizationInr)}</div>
                            <div className="text-[10px] text-[var(--text-secondary)]">Net Return</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="p-8 text-center text-[var(--text-secondary)]">
                <Truck className="w-8 h-8 opacity-30 text-[#FFB703] mx-auto mb-2" />
                <span className="text-xs">No mandi arbitrage data for {selectedCommodity}</span>
              </div>
            )}
          </div>
        </div>

        {/* 3. Comprehensive Mandi Price Table with Filters & Inner Scroll */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
            <div className="flex items-center gap-2.5">
              <h2 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#168653]" />
                Regulated Mandi Daily Price Ledger
              </h2>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#168653]/15 text-[#168653] dark:text-[#00F5A0] border border-[#168653]/20">
                {filteredPrices.length} Records
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[var(--text-secondary)]" />
                <input
                  type="text"
                  placeholder="Search commodity or mandi..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 pr-3 py-1.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653]"
                />
              </div>

              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653]"
              >
                {uniqueDistricts.map((d) => (
                  <option key={d} value={d}>District: {d}</option>
                ))}
              </select>

              <select
                value={itemsPerPage}
                onChange={(e) => setItemsPerPage(Number(e.target.value))}
                className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs font-semibold text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[#168653]"
              >
                <option value={10}>10 per page</option>
                <option value={20}>20 per page</option>
                <option value={50}>50 per page</option>
                <option value={100}>100 per page</option>
              </select>
            </div>
          </div>

          {/* Scrollable Container with Sticky Table Header */}
          <div className="relative overflow-x-auto overflow-y-auto max-h-[520px] rounded-xl border border-[var(--border)]/70 scrollbar-thin scrollbar-thumb-emerald-700/40 scrollbar-track-transparent">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="sticky top-0 z-10 bg-[var(--surface)] shadow-xs">
                <tr className="border-b border-[var(--border)] text-[var(--text-secondary)] text-[11px] bg-[var(--surface)] backdrop-blur-sm">
                  <th className="text-left py-3 px-3 font-semibold bg-[var(--surface)]">Commodity & Variety</th>
                  <th className="text-left py-3 px-3 font-semibold bg-[var(--surface)]">Mandi & District</th>
                  <th className="text-right py-3 px-3 font-semibold bg-[var(--surface)]">Min (₹/qtl)</th>
                  <th className="text-right py-3 px-3 font-semibold bg-[var(--surface)]">Max (₹/qtl)</th>
                  <th className="text-right py-3 px-3 font-semibold bg-[var(--surface)]">Modal Price</th>
                  <th className="text-right py-3 px-3 font-semibold bg-[var(--surface)]">Arrivals (Tonnes)</th>
                  <th className="text-center py-3 px-3 font-semibold bg-[var(--surface)]">Trend</th>
                  <th className="text-center py-3 px-3 font-semibold bg-[var(--surface)]">Reporting Date</th>
                  <th className="text-center py-3 px-3 font-semibold bg-[var(--surface)]">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]/60">
                {paginatedPrices.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-[var(--text-secondary)]">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Building2 className="w-8 h-8 opacity-30 text-[#168653]" />
                        <span className="font-medium text-sm text-[var(--text-primary)]">No mandi price records match the current filter</span>
                        <span className="text-xs opacity-75">Try clearing the search query or selecting &quot;District: All&quot;</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedPrices.map((item) => (
                    <tr key={item.id} className="hover:bg-[var(--surface-muted)] transition-colors">
                      <td className="py-3 px-3">
                        <div className="font-bold text-[var(--text-primary)]">{item.commodity_name}</div>
                        <div className="text-[10px] text-[var(--text-secondary)]">{item.variety || "Standard"}</div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-[var(--text-primary)]">{item.market_name}</div>
                        <div className="text-[10px] text-[var(--text-secondary)]">{item.district}, {item.state}</div>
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
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          item.trend === "up"
                            ? "bg-[#00F5A0]/15 text-[#00F5A0]"
                            : item.trend === "down"
                            ? "bg-red-500/15 text-red-500"
                            : "bg-slate-500/15 text-slate-400"
                        }`}>
                          {item.trend === "up" ? <TrendingUp className="w-3 h-3" /> : item.trend === "down" ? <TrendingDown className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                          {item.trend.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center text-[10px] text-[var(--text-secondary)]">
                        {item.last_reporting_date}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className="px-2 py-0.5 rounded-md text-[9px] font-bold bg-[#168653]/15 text-[#168653] dark:text-[#86B94A]">
                          {item.source}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Table Footer with Active Records Counter & Pagination Controls */}
          <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-[var(--text-secondary)] px-1 pt-2 gap-3 border-t border-[var(--border)]">
            <div className="flex items-center gap-2">
              <span>
                Showing <strong className="text-[var(--text-primary)]">{filteredPrices.length === 0 ? 0 : startIndex + 1}</strong> to{" "}
                <strong className="text-[var(--text-primary)]">{Math.min(startIndex + itemsPerPage, filteredPrices.length)}</strong> of{" "}
                <strong className="text-[var(--text-primary)]">{filteredPrices.length}</strong> market price records
              </span>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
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
                        onClick={() => setCurrentPage(pageNum)}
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
                  onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-white dark:bg-[#101A15] text-[var(--text-primary)] font-bold text-xs hover:border-[#168653] disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  Next / See More
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
