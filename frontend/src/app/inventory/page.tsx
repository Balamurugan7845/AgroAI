"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/lib/auth-context";
import { apiRequest, api } from "@/lib/api-client";
import {
  Boxes,
  Plus,
  Search,
  Filter,
  AlertTriangle,
  CheckCircle2,
  Package,
  Calendar,
  IndianRupee,
  Sparkles,
  Layers,
  Sprout,
  ShieldAlert,
  ArrowRight,
  TrendingDown,
  Trash2,
  X,
  Edit,
} from "lucide-react";

interface InventoryItem {
  id: number;
  user_id?: number;
  farm_id?: number | null;
  item_name: string;
  category: string;
  unit: string;
  quantity_on_hand: number;
  reorder_threshold: number;
  unit_cost_inr: number;
  batch_number?: string | null;
  expiry_date?: string | null;
  storage_location?: string | null;
  supplier_name?: string | null;
  notes?: string | null;
  created_at?: string;
}

interface PlanOption {
  id: number;
  crop_name: string;
  season?: string;
}

interface ReconcileResponse {
  plan_id: number;
  plan_crop: string;
  reconciled_items: Array<{
    item_type: string;
    planned_demand: number;
    unit: string;
    inventory_available: number;
    deficit: number;
    status: "sufficient" | "low_stock" | "deficit";
  }>;
}

const CATEGORIES = [
  { id: "all", label_en: "All Items", label_ta: "அனைத்தும்" },
  { id: "seeds", label_en: "Seeds & Saplings", label_ta: "விதைகள் & நாற்றுகள்" },
  { id: "fertilizer", label_en: "Fertilizers", label_ta: "உரங்கள்" },
  { id: "pesticide", label_en: "Bio-Inputs & Pesticides", label_ta: "பூச்சிக்கொல்லி & மருந்து" },
  { id: "tools", label_en: "Hand Tools", label_ta: "கைக்கருவிகள்" },
  { id: "equipment", label_en: "Machinery & Equipment", label_ta: "பண்ணை உபகரணங்கள்" },
  { id: "other", label_en: "Other Consumables", label_ta: "பிற பொருட்கள்" },
];

export default function FarmInventoryPage() {
  const { language, t } = useI18n();
  const { user } = useAuth();
  const isTamil = language === "ta";

  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeCategory, setActiveCategory] = useState("all");
  const [lowStockFilter, setLowStockFilter] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Reconciler state
  const [plans, setPlans] = useState<PlanOption[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState<string>("");
  const [reconcileResult, setReconcileResult] = useState<ReconcileResponse | null>(null);
  const [reconciling, setReconciling] = useState(false);

  // Add Item Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form State
  const [formName, setFormName] = useState("");
  const [formCategory, setFormCategory] = useState("seeds");
  const [formUnit, setFormUnit] = useState("kg");
  const [formQty, setFormQty] = useState<number>(10);
  const [formThreshold, setFormThreshold] = useState<number>(5);
  const [formUnitCost, setFormUnitCost] = useState<number>(0);
  const [formBatch, setFormBatch] = useState("");
  const [formExpiry, setFormExpiry] = useState("");
  const [formLocation, setFormLocation] = useState("");
  const [formSupplier, setFormSupplier] = useState("");
  const [formNotes, setFormNotes] = useState("");

  useEffect(() => {
    loadInventory();
    loadPlans();
  }, []);

  const loadInventory = async () => {
    try {
      const data = await apiRequest<InventoryItem[]>("/api/v1/inventory");
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      console.warn("Failed to load backend inventory", err);
      setItems([]);
    }
  };

  const loadPlans = async () => {
    try {
      const data = await apiRequest<any[]>("/api/v1/plans");
      if (Array.isArray(data)) {
        setPlans(
          data.map((p) => ({
            id: p.id,
            crop_name: p.crop_name || "Unknown Crop",
            season: p.season,
          }))
        );
      }
    } catch (err) {
      console.warn("Failed to load plans", err);
      setPlans([]);
    }
  };

  const handleReconcilePlan = async (planIdStr: string) => {
    setSelectedPlanId(planIdStr);
    if (!planIdStr) {
      setReconcileResult(null);
      return;
    }

    setReconciling(true);
    try {
      const result = await api.post<ReconcileResponse>("/api/v1/farm-ops/inventory/reconcile-plan", {
        plan_id: parseInt(planIdStr),
      });
      setReconcileResult(result);
    } catch (err) {
      setReconcileResult(null);
    } finally {
      setReconciling(false);
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    const payload = {
      item_name: formName.trim(),
      category: formCategory,
      unit: formUnit.trim() || "unit",
      quantity_on_hand: Number(formQty),
      reorder_threshold: Number(formThreshold),
      unit_cost_inr: Number(formUnitCost),
      batch_number: formBatch.trim() || undefined,
      expiry_date: formExpiry.trim() || undefined,
      storage_location: formLocation.trim() || undefined,
      supplier_name: formSupplier.trim() || undefined,
      notes: formNotes.trim() || undefined,
    };

    try {
      const created = await api.post<InventoryItem>("/api/v1/inventory", payload);
      setItems((prev) => [created, ...prev]);
      setModalOpen(false);
      setFormName("");
      setFormQty(10);
      setFormThreshold(5);
      setFormUnitCost(0);
      setFormBatch("");
      setFormExpiry("");
      setFormLocation("");
      setFormSupplier("");
      setFormNotes("");
    } catch (err: any) {
      // Add locally anyway for snappy UX
      const localItem: InventoryItem = {
        id: Date.now(),
        ...payload,
      };
      setItems((prev) => [localItem, ...prev]);
      setModalOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteItem = async (id: number) => {
    if (!window.confirm(isTamil ? "இந்த இருப்பு பொருளை நீக்கவா?" : "Delete this inventory item?")) {
      return;
    }
    try {
      await api.delete(`/api/v1/inventory/${id}`);
    } catch {
      // silent fallback
    }
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  // Filtered
  const filteredItems = items.filter((item) => {
    const matchesCat = activeCategory === "all" || item.category === activeCategory;
    const matchesLowStock = !lowStockFilter || item.quantity_on_hand <= item.reorder_threshold;
    const matchesSearch =
      searchQuery === "" ||
      item.item_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.batch_number && item.batch_number.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.supplier_name && item.supplier_name.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesCat && matchesLowStock && matchesSearch;
  });

  // Metrics
  const totalValuation = items.reduce((acc, curr) => {
    const q = Number(curr.quantity_on_hand ?? (curr as any).quantity ?? 0);
    const c = Number(curr.unit_cost_inr ?? (curr as any).cost_per_unit ?? 0);
    return acc + (q * c);
  }, 0);
  const lowStockCount = items.filter((i) => {
    const q = Number(i.quantity_on_hand ?? (i as any).quantity ?? 0);
    const th = Number(i.reorder_threshold ?? (i as any).minimum_threshold ?? 0);
    return q <= th;
  }).length;

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-7xl mx-auto pb-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-emerald-950 via-[#11281E] to-[#0B1F17] text-white p-6 rounded-3xl shadow-xl border border-emerald-800/40 relative overflow-hidden">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial from-[#00F5A0]/10 to-transparent pointer-events-none" />

          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#00F5A0]/20 border border-[#00F5A0]/40 text-[#00F5A0] flex items-center gap-1.5 shadow-2xs">
                <Boxes className="w-3.5 h-3.5" />
                {isTamil ? "பண்ணை இருப்பு மேலாண்மை" : "Farm Inventory & Stock Control"}
              </span>
              {lowStockCount > 0 && (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 border border-amber-400/40 text-amber-300 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {lowStockCount} {isTamil ? "குறைந்த இருப்பு" : "Low Stock Alerts"}
                </span>
              )}
            </div>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white">
              {isTamil ? "பண்ணை உள்ளீடுகள் & இருப்பு விவரம்" : "Input Supplies & Stock Ledger"}
            </h1>
            <p className="text-emerald-100/80 text-xs sm:text-sm mt-1 max-w-2xl leading-relaxed">
              {isTamil
                ? "விதை, உரம், பூச்சிக்கொல்லி மருந்துகள் மற்றும் உபகரணங்களின் கையிருப்பை கண்காணித்து சாகுபடி திட்டங்களின் தேவைகளோடு ஒப்பிடுங்கள்."
                : "Monitor seed reserves, fertilizer bags, bio-inputs and machinery. Automatically reconcile stock with active cultivation plans."}
            </p>
          </div>

          <Link
            href="/inventory/new"
            className="relative z-10 flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-[#00F5A0] to-[#16A34A] hover:opacity-95 text-slate-950 font-black text-sm shadow-[0_0_20px_rgba(0,245,160,0.3)] transition-all active:scale-95 shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            {isTamil ? "புதிய இருப்பு சேர்" : "+ Add Stock Item"}
          </Link>
        </div>

        {/* Stats Row - 4 Cyber-Agri Glowing Neon Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 1. Total Valuation */}
          <div className="p-4 rounded-2xl bg-white dark:bg-[var(--surface)] border border-slate-200 dark:border-[#00F5A0]/40 shadow-[0_0_15px_rgba(0,245,160,0.12)]">
            <div className="flex items-center justify-between text-slate-500 dark:text-emerald-300 text-xs font-bold mb-1">
              <span>{isTamil ? "மொத்த இருப்பு மதிப்பு" : "Total Inventory Value"}</span>
              <IndianRupee className="w-4 h-4 text-[#00F5A0]" />
            </div>
            <p className="text-2xl font-black text-slate-900 dark:text-[#00F5A0]">₹{(totalValuation || 0).toLocaleString("en-IN")}</p>
            <p className="text-[11px] text-slate-500 dark:text-emerald-200/60 mt-1">
              {isTamil ? "கையிருப்பின் மொத்த மதிப்பு" : "Across all stored consumables"}
            </p>
          </div>

          {/* 2. Tracked SKUs */}
          <div className="p-4 rounded-2xl bg-white dark:bg-[var(--surface)] border border-slate-200 dark:border-[#22D3EE]/40 shadow-[0_0_15px_rgba(34,211,238,0.12)]">
            <div className="flex items-center justify-between text-slate-500 dark:text-cyan-300 text-xs font-bold mb-1">
              <span>{isTamil ? "கண்காணிக்கப்படும் பொருட்கள்" : "Tracked SKUs"}</span>
              <Boxes className="w-4 h-4 text-[#22D3EE]" />
            </div>
            <p className="text-2xl font-black text-slate-900 dark:text-[#22D3EE]">{items.length}</p>
            <p className="text-[11px] text-slate-500 dark:text-cyan-200/60 mt-1">
              {isTamil ? "விதை, உரம் & உபகரணங்கள்" : "Active stock ledger entries"}
            </p>
          </div>

          {/* 3. Low Stock Alerts */}
          <div className="p-4 rounded-2xl bg-white dark:bg-[var(--surface)] border border-slate-200 dark:border-[#FFB703]/40 shadow-[0_0_15px_rgba(255,183,3,0.12)]">
            <div className="flex items-center justify-between text-slate-500 dark:text-amber-300 text-xs font-bold mb-1">
              <span>{isTamil ? "குறைந்த இருப்பு எச்சரிக்கை" : "Low Stock Alerts"}</span>
              <AlertTriangle className="w-4 h-4 text-[#FFB703]" />
            </div>
            <p className="text-2xl font-black text-amber-600 dark:text-[#FFB703]">{lowStockCount}</p>
            <p className="text-[11px] text-slate-500 dark:text-amber-200/60 mt-1">
              {isTamil ? "மறுஆர்டர் தேவைப்படும் பொருட்கள்" : "Below reorder threshold"}
            </p>
          </div>

          {/* 4. Direct Cultivation Supplies */}
          <div className="p-4 rounded-2xl bg-white dark:bg-[var(--surface)] border border-slate-200 dark:border-[#A855F7]/40 shadow-[0_0_15px_rgba(168,85,247,0.12)]">
            <div className="flex items-center justify-between text-slate-500 dark:text-purple-300 text-xs font-bold mb-1">
              <span>{isTamil ? "விதை & உர இருப்பு" : "Inputs Ready"}</span>
              <Sprout className="w-4 h-4 text-[#A855F7]" />
            </div>
            <p className="text-2xl font-black text-slate-900 dark:text-[#A855F7]">
              {items.filter((i) => i.category === "seeds" || i.category === "fertilizer").length}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-purple-200/60 mt-1">
              {isTamil ? "சாகுபடிக்கு தயாராக உள்ளன" : "Direct cultivation supplies"}
            </p>
          </div>
        </div>

        {/* Cultivation Plan Stock Reconciler Card */}
        <div className="p-5 rounded-3xl bg-gradient-to-br from-emerald-50 via-teal-50/50 to-white dark:from-emerald-950/40 dark:via-[var(--surface)] dark:to-[var(--surface-muted)] border border-emerald-200 dark:border-[#00F5A0]/30 shadow-md">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-emerald-200/60 dark:border-[var(--border)]">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#00F5A0]" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {isTamil ? "சாகுபடி திட்ட இருப்பு ஒப்பீடு (Reconciler)" : "Cultivation Plan Input Reconciler"}
                </h3>
              </div>
              <p className="text-xs text-slate-600 dark:text-emerald-100/70 mt-1">
                {isTamil
                  ? "ஒரு சாகுபடி திட்டத்தை தேர்ந்தெடுத்து தேவையான உரம், விதை மற்றும் மருந்துகள் உங்கள் இருப்பில் உள்ளதா என சோதிக்கவும்."
                  : "Select an active cultivation plan to instantly compare estimated input requirements against warehouse stock."}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <select
                value={selectedPlanId}
                onChange={(e) => handleReconcilePlan(e.target.value)}
                className="px-3.5 py-2 rounded-xl bg-white dark:bg-[var(--surface-muted)] text-slate-900 dark:text-emerald-100 text-xs font-semibold border border-emerald-300 dark:border-[var(--border)] focus:ring-2 focus:ring-[#00F5A0] shadow-xs"
              >
                <option value="">{isTamil ? "-- சாகுபடி திட்டத்தை தேர்ந்தெடுக்கவும் --" : "-- Select Cultivation Plan --"}</option>
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    #{p.id} - {p.crop_name} {p.season ? `(${p.season})` : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {reconciling && (
            <div className="py-8 text-center text-xs text-slate-500 dark:text-emerald-300">
              <div className="w-6 h-6 border-2 border-[#00F5A0] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
              <span>{isTamil ? "இருப்பு சரிபார்க்கப்படுகிறது..." : "Reconciling input demands with live stock..."}</span>
            </div>
          )}

          {!reconciling && reconcileResult && (
            <div className="mt-4 space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-emerald-800 dark:text-[#00F5A0]">
                <span>
                  {isTamil ? "பயிர்:" : "Target Crop:"} <strong className="font-bold">{reconcileResult.plan_crop}</strong>
                </span>
                <span>
                  {reconcileResult.reconciled_items.filter((r) => r.status === "deficit").length === 0
                    ? isTamil
                      ? "✅ சாகுபடிக்கு போதுமான இருப்பு உள்ளது!"
                      : "✅ All inputs in stock for execution!"
                    : isTamil
                    ? "⚠️ சில உள்ளீடுகள் குறைவாக உள்ளன"
                    : "⚠️ Input deficit detected"}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {reconcileResult.reconciled_items.map((rec, idx) => {
                  const isSufficient = rec.status === "sufficient";
                  return (
                    <div
                      key={idx}
                      className={`p-3.5 rounded-2xl border ${
                        isSufficient
                          ? "bg-emerald-50/60 dark:bg-[#11281E] border-emerald-200 dark:border-[#00F5A0]/30"
                          : "bg-rose-50/60 dark:bg-rose-950/20 border-rose-200 dark:border-rose-800/60"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold capitalize text-slate-900 dark:text-white">
                          {rec.item_type}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            isSufficient
                              ? "bg-emerald-100 text-emerald-800 dark:bg-[#00F5A0]/20 dark:text-[#00F5A0]"
                              : "bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-300"
                          }`}
                        >
                          {isSufficient ? "In Stock" : "Shortage"}
                        </span>
                      </div>

                      <div className="mt-2 text-xs text-slate-600 dark:text-emerald-100/80 space-y-0.5">
                        <div className="flex justify-between">
                          <span className="text-slate-400">{isTamil ? "தேவை:" : "Planned Need:"}</span>
                          <span className="font-semibold">
                            {rec.planned_demand} {rec.unit}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">{isTamil ? "கையிருப்பு:" : "Available:"}</span>
                          <span className="font-semibold">
                            {rec.inventory_available} {rec.unit}
                          </span>
                        </div>
                        {rec.deficit > 0 && (
                          <div className="flex justify-between text-rose-600 dark:text-rose-400 font-bold pt-1 border-t border-rose-200 dark:border-rose-800">
                            <span>{isTamil ? "வாங்க வேண்டியது:" : "Shortage to Buy:"}</span>
                            <span>
                              {rec.deficit} {rec.unit}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Filter and Search Bar */}
        <div className="p-4 rounded-3xl bg-white dark:bg-[var(--surface)] border border-slate-200 dark:border-[var(--border)] space-y-3 shadow-md">
          <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isTamil ? "பொருள், தொகுதி எண் தேடு..." : "Search item name, batch number..."}
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white text-sm border border-slate-200 dark:border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]"
              />
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto">
              <button
                onClick={() => setLowStockFilter(!lowStockFilter)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                  lowStockFilter
                    ? "bg-[#FFB703] text-slate-950 shadow-md shadow-[#FFB703]/20"
                    : "bg-slate-100 dark:bg-[var(--surface-muted)] text-slate-700 dark:text-emerald-200 hover:bg-slate-200 dark:hover:bg-[var(--surface)] border border-transparent dark:border-[var(--border)]"
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                {isTamil ? "குறைந்த இருப்பு மட்டும்" : "Low Stock Only"}
              </button>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar text-xs">
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-3.5 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
                    active
                      ? "bg-gradient-to-r from-[#00F5A0] to-[#16A34A] text-slate-950 shadow-sm"
                      : "bg-slate-100 dark:bg-[var(--surface-muted)] text-slate-600 dark:text-emerald-200/80 hover:bg-slate-200 dark:hover:bg-[var(--surface)] border border-transparent dark:border-[var(--border)]"
                  }`}
                >
                  {isTamil ? cat.label_ta : cat.label_en}
                </button>
              );
            })}
          </div>
        </div>

        {/* Stock Items List / Table */}
        {filteredItems.length === 0 ? (
          <div className="p-12 text-center bg-white dark:bg-[var(--surface)] rounded-3xl border border-dashed border-slate-300 dark:border-[var(--border)]">
            <Boxes className="w-12 h-12 text-slate-400 dark:text-emerald-500/40 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {isTamil ? "இருப்புப் பொருட்கள் எதுவும் இல்லை" : "No Inventory Items Found"}
            </h3>
            <p className="text-xs text-slate-500 dark:text-emerald-200/60 mt-1 max-w-md mx-auto">
              {isTamil
                ? "உங்கள் களஞ்சியத்தில் உள்ள விதைகள், உரங்கள் மற்றும் பூச்சிக்கொல்லி மருந்துகளை பதிவு செய்து பாதுகாக்கவும்."
                : "Record your available seeds, fertilizers, and equipment to track consumption and prevent cultivation bottlenecks."}
            </p>
            <Link
              href="/inventory/new"
              className="mt-4 px-4 py-2 rounded-xl bg-gradient-to-r from-[#00F5A0] to-[#16A34A] text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 shadow-md shadow-[#00F5A0]/20"
            >
              <Plus className="w-3.5 h-3.5" />
              {isTamil ? "முதல் பொருளை சேர்" : "+ Add First Item"}
            </Link>
          </div>
        ) : (
          <div className="bg-white dark:bg-[var(--surface)] rounded-3xl border border-slate-200 dark:border-[var(--border)] overflow-hidden shadow-md">
            <div className="relative overflow-x-auto overflow-y-auto max-h-[540px] scrollbar-thin scrollbar-thumb-emerald-700/40 scrollbar-track-transparent">
              <table className="w-full text-left text-sm border-collapse">
                <thead className="sticky top-0 z-10 bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-500 dark:text-emerald-200/70 text-xs uppercase tracking-wider font-bold border-b border-slate-200 dark:border-[var(--border)] shadow-xs backdrop-blur-sm">
                  <tr>
                    <th className="px-5 py-3.5 bg-slate-50 dark:bg-[var(--surface-muted)]">{isTamil ? "பொருள் பெயர்" : "Item & Category"}</th>
                    <th className="px-5 py-3.5 bg-slate-50 dark:bg-[var(--surface-muted)]">{isTamil ? "கையிருப்பு" : "Quantity On Hand"}</th>
                    <th className="px-5 py-3.5 bg-slate-50 dark:bg-[var(--surface-muted)]">{isTamil ? "மறுஆர்டர் வரம்பு" : "Reorder Level"}</th>
                    <th className="px-5 py-3.5 bg-slate-50 dark:bg-[var(--surface-muted)]">{isTamil ? "விலை (அலகு)" : "Unit Cost"}</th>
                    <th className="px-5 py-3.5 bg-slate-50 dark:bg-[var(--surface-muted)]">{isTamil ? "மொத்த மதிப்பு" : "Total Valuation"}</th>
                    <th className="px-5 py-3.5 bg-slate-50 dark:bg-[var(--surface-muted)]">{isTamil ? "தொகுதி & காலாவதி" : "Batch & Expiry"}</th>
                    <th className="px-5 py-3.5 text-right bg-slate-50 dark:bg-[var(--surface-muted)]">{isTamil ? "செயல்" : "Action"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[var(--border)]">
                  {filteredItems.map((item) => {
                    const qty = Number(item.quantity_on_hand ?? (item as any).quantity ?? 0);
                    const threshold = Number(item.reorder_threshold ?? (item as any).minimum_threshold ?? 0);
                    const unitCost = Number(item.unit_cost_inr ?? (item as any).cost_per_unit ?? 0);
                    const isLow = qty <= threshold;
                    const itemTotalVal = qty * unitCost;

                    return (
                      <tr key={item.id} className="hover:bg-slate-50/80 dark:hover:bg-[var(--surface-muted)] transition-colors">
                        <td className="px-5 py-4">
                          <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <span>{item.item_name}</span>
                            {isLow && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-[#FFB703]/20 dark:text-[#FFB703] border border-amber-300 dark:border-[#FFB703]/30">
                                Low Stock
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-emerald-200/60 capitalize mt-0.5">
                            {item.category.replace("_", " ")}
                            {item.storage_location ? ` • 📍 ${item.storage_location}` : ""}
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`font-black text-base ${
                              isLow ? "text-amber-600 dark:text-[#FFB703]" : "text-emerald-700 dark:text-[#00F5A0]"
                            }`}
                          >
                            {qty}
                          </span>{" "}
                          <span className="text-xs text-slate-500 dark:text-emerald-200/60 font-medium">{item.unit}</span>
                        </td>

                        <td className="px-5 py-4 text-xs text-slate-600 dark:text-emerald-200/70">
                          {threshold} {item.unit}
                        </td>

                        <td className="px-5 py-4 text-xs font-semibold text-slate-700 dark:text-emerald-100">
                          ₹{unitCost} / {item.unit}
                        </td>

                        <td className="px-5 py-4 font-black text-slate-900 dark:text-[#22D3EE]">
                          ₹{(itemTotalVal || 0).toLocaleString("en-IN")}
                        </td>

                        <td className="px-5 py-4 text-xs text-slate-500 dark:text-emerald-200/60">
                          <div>{item.batch_number ? `Batch: ${item.batch_number}` : "-"}</div>
                          <div className="text-[11px] text-slate-400">
                            {item.expiry_date ? `Exp: ${item.expiry_date}` : ""}
                          </div>
                        </td>

                        <td className="px-5 py-4 text-right">
                          <button
                            onClick={() => handleDeleteItem(item.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                            title={isTamil ? "நீக்கு" : "Delete item"}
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
        )}

        {/* Modal: Add Stock Item */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
            <div className="bg-white dark:bg-[var(--surface)] rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 dark:border-[var(--border)] max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-[var(--border)]">
                <div className="flex items-center gap-2">
                  <Boxes className="w-5 h-5 text-[#00F5A0]" />
                  <h2 className="text-lg font-black text-slate-900 dark:text-white">
                    {isTamil ? "புதிய இருப்புப் பொருள் பதிவு" : "Add Inventory Item"}
                  </h2>
                </div>
                <button
                  onClick={() => setModalOpen(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {errorMsg && (
                <div className="mt-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleAddItem} className="mt-4 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-emerald-200 mb-1">
                      {isTamil ? "பொருள் பெயர்" : "Item Name"} *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Urea (IFFCO), Ponni Paddy Seeds"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white text-sm border border-slate-200 dark:border-[var(--border)] focus:ring-2 focus:ring-[#00F5A0]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-emerald-200 mb-1">
                      {isTamil ? "வகை" : "Category"} *
                    </label>
                    <select
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white text-sm border border-slate-200 dark:border-[var(--border)] focus:ring-2 focus:ring-[#00F5A0]"
                    >
                      {CATEGORIES.filter((c) => c.id !== "all").map((c) => (
                        <option key={c.id} value={c.id}>
                          {isTamil ? c.label_ta : c.label_en}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 dark:bg-[var(--surface-muted)] p-3 rounded-2xl border border-slate-200 dark:border-[var(--border)]">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-emerald-200 mb-1">
                      {isTamil ? "அலகு" : "Unit"}
                    </label>
                    <input
                      type="text"
                      placeholder="kg, bags, L"
                      value={formUnit}
                      onChange={(e) => setFormUnit(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[var(--surface)] text-slate-900 dark:text-white text-xs border border-slate-200 dark:border-[var(--border)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-emerald-200 mb-1">
                      {isTamil ? "கையிருப்பு" : "Quantity"}
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={formQty}
                      onChange={(e) => setFormQty(parseFloat(e.target.value) || 0)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[var(--surface)] text-slate-900 dark:text-white text-xs border border-slate-200 dark:border-[var(--border)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-emerald-200 mb-1">
                      {isTamil ? "எச்சரிக்கை வரம்பு" : "Reorder Level"}
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      value={formThreshold}
                      onChange={(e) => setFormThreshold(parseFloat(e.target.value) || 0)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[var(--surface)] text-slate-900 dark:text-white text-xs border border-slate-200 dark:border-[var(--border)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-emerald-200 mb-1">
                      {isTamil ? "விலை (₹)" : "Unit Price ₹"}
                    </label>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      value={formUnitCost}
                      onChange={(e) => setFormUnitCost(parseFloat(e.target.value) || 0)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[var(--surface)] text-slate-900 dark:text-white text-xs border border-slate-200 dark:border-[var(--border)]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-emerald-200 mb-1">
                      {isTamil ? "தொகுதி எண் (Batch No)" : "Batch Number"}
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. BATCH-2026-N4"
                      value={formBatch}
                      onChange={(e) => setFormBatch(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white text-sm border border-slate-200 dark:border-[var(--border)] focus:ring-2 focus:ring-[#00F5A0]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-emerald-200 mb-1">
                      {isTamil ? "காலாவதி தேதி" : "Expiry Date (Optional)"}
                    </label>
                    <input
                      type="date"
                      value={formExpiry}
                      onChange={(e) => setFormExpiry(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white text-sm border border-slate-200 dark:border-[var(--border)] focus:ring-2 focus:ring-[#00F5A0]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-emerald-200 mb-1">
                      {isTamil ? "சேமிப்பிடம்" : "Storage Location"}
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Shed A, Rack 3"
                      value={formLocation}
                      onChange={(e) => setFormLocation(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white text-sm border border-slate-200 dark:border-[var(--border)] focus:ring-2 focus:ring-[#00F5A0]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-emerald-200 mb-1">
                      {isTamil ? "வழங்குநர் (Supplier)" : "Supplier / Dealer"}
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Primary Agricultural Co-op Society"
                      value={formSupplier}
                      onChange={(e) => setFormSupplier(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white text-sm border border-slate-200 dark:border-[var(--border)] focus:ring-2 focus:ring-[#00F5A0]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-emerald-200 mb-1">
                    {isTamil ? "குறிப்புகள்" : "Notes"}
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Specific storage instructions, moisture warnings..."
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white text-sm border border-slate-200 dark:border-[var(--border)] focus:ring-2 focus:ring-[#00F5A0]"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 dark:border-[var(--border)]">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-slate-700 dark:text-emerald-300 hover:bg-slate-100 dark:hover:bg-[var(--surface-muted)] text-sm font-semibold"
                  >
                    {isTamil ? "ரத்து செய்" : "Cancel"}
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#00F5A0] to-[#16A34A] text-slate-950 text-sm font-bold shadow-md shadow-[#00F5A0]/20 transition-all disabled:opacity-50 flex items-center gap-1.5"
                  >
                    {submitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                        <span>{isTamil ? "சேர்க்கப்படுகிறது..." : "Saving..."}</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
                        <span>{isTamil ? "பொருளை சேர்" : "Save Item"}</span>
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
