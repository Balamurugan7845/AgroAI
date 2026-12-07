"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { apiRequest } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n";
import {
  Boxes,
  ArrowLeft,
  Calendar,
  IndianRupee,
  Building,
  AlertTriangle,
  CheckCircle2,
  Package,
  Layers,
  Save,
  Tag,
  Warehouse,
  ShieldCheck
} from "lucide-react";

const CATEGORIES = [
  { id: "fertilizer", label_en: "Fertilizer & Soil Inputs", label_ta: "உரங்கள் & மண் உள்ளீடுகள்", unit: "bags" },
  { id: "seed", label_en: "Seeds & Nursery Stock", label_ta: "விதைகள் & நாற்றுகள்", unit: "kg" },
  { id: "pesticide", label_en: "Pesticide & Crop Protection", label_ta: "பூச்சிக்கொல்லி மருந்துகள்", unit: "liters" },
  { id: "bio_input", label_en: "Bio-Inputs & Organic Formulations", label_ta: "இயற்கை உரங்கள் & நுண்ணுயிர்", unit: "kg" },
  { id: "fuel", label_en: "Fuel & Machinery Lubricants", label_ta: "டீசல் & இயந்திர எண்ணெய்", unit: "liters" },
  { id: "tool", label_en: "Tools, Spares & Equipment", label_ta: "கருவிகள் & உதிரிபாகங்கள்", unit: "units" },
];

export default function NewInventoryStockPage() {
  const router = useRouter();
  const { language } = useI18n();
  const isTamil = language === "ta";

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form Fields
  const [formName, setFormName] = useState("");
  const [formCategory, setFormCategory] = useState("fertilizer");
  const [formQty, setFormQty] = useState<number>(20);
  const [formUnit, setFormUnit] = useState("bags");
  const [formUnitCost, setFormUnitCost] = useState<number>(350);
  const [formThreshold, setFormThreshold] = useState<number>(5);
  const [formLocation, setFormLocation] = useState("Main Farm Barn Shed 1");
  const [formSupplier, setFormSupplier] = useState("IFFCO Agro Supply");
  const [formBatch, setFormBatch] = useState("");
  const [formExpiry, setFormExpiry] = useState("");
  const [formNotes, setFormNotes] = useState("");

  const handleCategoryChange = (catId: string) => {
    setFormCategory(catId);
    const cat = CATEGORIES.find((c) => c.id === catId);
    if (cat) {
      setFormUnit(cat.unit);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      setErrorMsg(isTamil ? "பொருளின் பெயரை உள்ளிடவும்." : "Please enter the inventory item name.");
      return;
    }

    if (formQty < 0) {
      setErrorMsg(isTamil ? "கையிருப்பு அளவு எதிர்மறையாக இருக்கக்கூடாது." : "Quantity on hand cannot be negative.");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const payload = {
      name: formName.trim(),
      item_name: formName.trim(),
      category: formCategory,
      quantity_on_hand: Number(formQty) || 0,
      quantity: Number(formQty) || 0,
      unit_of_measure: formUnit,
      unit: formUnit,
      unit_cost_inr: Number(formUnitCost) || 0,
      unit_cost: Number(formUnitCost) || 0,
      reorder_threshold: Number(formThreshold) || 0,
      minimum_threshold: Number(formThreshold) || 0,
      storage_location: formLocation.trim() || "Main Farm Barn",
      supplier: formSupplier.trim() || undefined,
      batch_number: formBatch.trim() || undefined,
      expiry_date: formExpiry || undefined,
      notes: formNotes.trim() || undefined,
    };

    try {
      await apiRequest("/api/v1/inventory", {
        method: "POST",
        body: payload,
      });

      setSuccessMsg(isTamil ? "இருப்பு பொருள் வெற்றிகரமாக சேர்க்கப்பட்டது!" : "Stock item added successfully to farm inventory!");
      setTimeout(() => {
        router.push("/inventory");
      }, 900);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to add inventory stock item");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6 pb-16">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between">
          <Link
            href="/inventory"
            className="inline-flex items-center gap-2 text-xs font-bold text-[var(--text-secondary)] hover:text-[#168653] dark:hover:text-[#00F5A0] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isTamil ? "இருப்பு பட்டியலுக்கு திரும்பு" : "Back to Farm Inventory"}</span>
          </Link>
          <span className="text-xs px-2.5 py-1 rounded-full bg-[#168653]/15 text-[#168653] dark:text-[#00F5A0] font-bold border border-[#168653]/30">
            {isTamil ? "புதிய இருப்பு சேர்க்க" : "Add Stock Item"}
          </span>
        </div>

        {/* Page Header */}
        <div className="p-6 rounded-3xl bg-gradient-to-br from-[#0F2F1D] via-[#11281E] to-[#0A1A12] border border-[#00F5A0]/25 shadow-xl text-white">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-2xl bg-[#00F5A0]/15 border border-[#00F5A0]/30 flex items-center justify-center text-[#00F5A0]">
              <Boxes className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight">
                {isTamil ? "புதிய பண்ணை இருப்பு உள்ளீட்டை சேர்" : "Add Farm Inventory Stock Item"}
              </h1>
              <p className="text-xs text-emerald-100/70">
                {isTamil
                  ? "விதைகள், உரங்கள், பூச்சிக்கொல்லிகள் மற்றும் கருவிகளின் கையிருப்பை பதிவு செய்து தட்டுப்பாடு எச்சரிக்கைகளை பெறுங்கள்."
                  : "Track seed sacks, chemical drums, bio-fertilizers and spare parts with automatic low-stock reorder thresholds."}
              </p>
            </div>
          </div>
        </div>

        {/* Status Alerts */}
        {errorMsg && (
          <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-2 font-bold animate-pulse">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-sm space-y-6">
          {/* Section 1: Product Identification */}
          <div>
            <h2 className="text-sm font-bold text-[var(--text-primary)] mb-3 flex items-center gap-2">
              <Package className="w-4 h-4 text-[#168653] dark:text-[#00F5A0]" />
              {isTamil ? "1. பொருளின் விவரம் & பிரிவு" : "1. Item Identification & Category"}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5">
                  {isTamil ? "பொருளின் பெயர் *" : "Stock Item Name *"}
                </label>
                <input
                  type="text"
                  required
                  placeholder={isTamil ? "எ.கா: யூரியா 46% N (IFFCO), நெல் கோ-51 விதைகள்" : "e.g. Urea 46% N (IFFCO), Paddy CO-51 Certified Seeds"}
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5">
                  {isTamil ? "பிரிவு *" : "Category *"}
                </label>
                <select
                  value={formCategory}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {isTamil ? c.label_ta : c.label_en}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="h-px bg-[var(--border)]" />

          {/* Section 2: Stock Quantities & Unit Costs */}
          <div>
            <h2 className="text-sm font-bold text-[var(--text-primary)] mb-3 flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#168653] dark:text-[#00F5A0]" />
              {isTamil ? "2. கையிருப்பு அளவு & விலை" : "2. Quantity & Reorder Levels"}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5">
                  {isTamil ? "கையிருப்பு அளவு *" : "Quantity on Hand *"}
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  required
                  value={formQty}
                  onChange={(e) => setFormQty(parseFloat(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40 font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5">
                  {isTamil ? "அளவீட்டு அலகு *" : "Unit of Measure *"}
                </label>
                <select
                  value={formUnit}
                  onChange={(e) => setFormUnit(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
                >
                  <option value="bags">{isTamil ? "மூட்டைகள் (Bags)" : "Bags"}</option>
                  <option value="kg">{isTamil ? "கிலோகிராம் (Kg)" : "Kilograms (kg)"}</option>
                  <option value="liters">{isTamil ? "லிட்டர் (Liters)" : "Liters"}</option>
                  <option value="packets">{isTamil ? "பாக்கெட்டுகள் (Packets)" : "Packets"}</option>
                  <option value="tonnes">{isTamil ? "டன் (Tonnes)" : "Tonnes"}</option>
                  <option value="units">{isTamil ? "எண்ணிக்கை (Units)" : "Units / Pieces"}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5 flex items-center gap-1">
                  <IndianRupee className="w-3.5 h-3.5 text-[#168653]" />
                  {isTamil ? "அலகு விலை (₹)" : "Unit Cost (₹)"}
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={formUnitCost}
                  onChange={(e) => setFormUnitCost(parseFloat(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                  {isTamil ? "குறைந்தபட்ச எச்சரிக்கை" : "Reorder Threshold"}
                </label>
                <input
                  type="number"
                  min="0"
                  value={formThreshold}
                  onChange={(e) => setFormThreshold(parseFloat(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
                />
              </div>
            </div>
          </div>

          <div className="h-px bg-[var(--border)]" />

          {/* Section 3: Storage Location & Supply Metadata */}
          <div>
            <h2 className="text-sm font-bold text-[var(--text-primary)] mb-3 flex items-center gap-2">
              <Warehouse className="w-4 h-4 text-[#168653] dark:text-[#00F5A0]" />
              {isTamil ? "3. சேமிப்பு இடம் & விநியோகஸ்தர்" : "3. Location & Supply Chain"}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5">
                  {isTamil ? "சேமிப்புக் கிடங்கு / இடம்" : "Storage Shed / Location"}
                </label>
                <input
                  type="text"
                  placeholder="e.g. Main Farm Barn Shed 1, North Fertilizer Room"
                  value={formLocation}
                  onChange={(e) => setFormLocation(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5 flex items-center gap-1">
                  <Building className="w-3.5 h-3.5 text-[#168653]" />
                  {isTamil ? "விநியோகஸ்தர் / நிறுவனம்" : "Supplier / Brand"}
                </label>
                <input
                  type="text"
                  placeholder="e.g. IFFCO, SPIC, National Seeds Corp"
                  value={formSupplier}
                  onChange={(e) => setFormSupplier(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5 flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-[#168653]" />
                  {isTamil ? "தொகுதி எண் (Batch / Lot Number)" : "Batch / Lot Number"}
                </label>
                <input
                  type="text"
                  placeholder="e.g. LOT-2024-TN-991"
                  value={formBatch}
                  onChange={(e) => setFormBatch(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#168653]" />
                  {isTamil ? "காலாவதி தேதி (இருப்பின்)" : "Expiry Date (Optional)"}
                </label>
                <input
                  type="date"
                  value={formExpiry}
                  onChange={(e) => setFormExpiry(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
                />
              </div>
            </div>

            {/* Notes */}
            <div className="mt-4">
              <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5">
                {isTamil ? "பாதுகாப்பு & சேமிப்பு குறிப்புகள்" : "Safety & Storage Instructions"}
              </label>
              <textarea
                rows={3}
                placeholder={isTamil ? "ஈரப்பதம் இல்லாத உலர்ந்த இடத்தில் வைக்கவும், நேரடி சூரிய ஒளியை தவிர்க்கவும்..." : "Keep in dry, well-ventilated area away from direct sunlight and livestock access..."}
                value={formNotes}
                onChange={(e) => setFormNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40 resize-none"
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--border)]">
            <Link
              href="/inventory"
              className="px-5 py-2.5 rounded-xl border border-[var(--border)] text-xs font-bold text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] transition-colors"
            >
              {isTamil ? "ரத்து செய்" : "Cancel"}
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-[#168653] hover:bg-[#123B2A] text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{submitting ? (isTamil ? "சேமிக்கப்படுகிறது..." : "Saving...") : (isTamil ? "இருப்பில் சேர்" : "Save Stock Item")}</span>
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}

