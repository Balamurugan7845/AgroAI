"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { apiRequest } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n";
import {
  IndianRupee,
  ArrowLeft,
  Calendar,
  CreditCard,
  Building,
  FileText,
  AlertTriangle,
  CheckCircle2,
  MapPin,
  Sprout,
  Save,
  Tag,
  Receipt
} from "lucide-react";

interface FarmOption {
  id: number;
  name: string;
  district?: string;
}

const CATEGORIES = [
  { id: "fertilizers", label_en: "Fertilizers & Nutrients", label_ta: "உரங்கள் & ஊட்டச்சத்து", icon: Sprout },
  { id: "seeds", label_en: "Seeds & Seedlings", label_ta: "விதைகள் & நாற்றுகள்", icon: Sprout },
  { id: "labour", label_en: "Hired Farm Labour", label_ta: "விவசாய கூலி உழைப்பு", icon: Sprout },
  { id: "machinery", label_en: "Machinery & Fuel", label_ta: "டிராக்டர் & எரிபொருள்", icon: Sprout },
  { id: "irrigation", label_en: "Irrigation & Electricity", label_ta: "பாசனம் & மின்கட்டணம்", icon: Sprout },
  { id: "pesticides", label_en: "Plant Protection / Pesticides", label_ta: "பூச்சிக்கொல்லி மருந்துகள்", icon: Sprout },
  { id: "transportation", label_en: "Transport & Mandi Freight", label_ta: "சந்தை போக்குவரத்து செலவு", icon: Sprout },
  { id: "other", label_en: "Other Miscellaneous", label_ta: "இதர செலவுகள்", icon: Sprout },
];

export default function NewExpenseRecordPage() {
  const router = useRouter();
  const { language } = useI18n();
  const isTamil = language === "ta";

  const [farms, setFarms] = useState<FarmOption[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form Fields
  const [formFarmId, setFormFarmId] = useState<string>("");
  const [formCategory, setFormCategory] = useState("fertilizers");
  const [formAmount, setFormAmount] = useState<string>("4500");
  const [formDate, setFormDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [formVendor, setFormVendor] = useState<string>("");
  const [formPaymentMethod, setFormPaymentMethod] = useState<string>("cash");
  const [formReceiptNumber, setFormReceiptNumber] = useState<string>("");
  const [formDescription, setFormDescription] = useState<string>("");

  useEffect(() => {
    async function loadFarms() {
      try {
        const data = await apiRequest<any[]>("/api/v1/farms");
        if (Array.isArray(data) && data.length > 0) {
          setFarms(data);
          setFormFarmId(data[0].id.toString());
        }
      } catch {
        setFarms([
          { id: 1, name: "Thanjavur Delta Farm A", district: "Thanjavur" },
          { id: 2, name: "Cauvery North Plot", district: "Tiruvarur" }
        ]);
        setFormFarmId("1");
      }
    }
    loadFarms();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(formAmount);

    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setErrorMsg(isTamil ? "சரியான செலவுத் தொகையை உள்ளிடவும்." : "Please enter a valid expense amount greater than 0.");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const payload = {
      farmId: formFarmId ? parseInt(formFarmId, 10) : 1,
      farm_id: formFarmId ? parseInt(formFarmId, 10) : 1,
      category: formCategory,
      amount: parsedAmount,
      amountInr: parsedAmount,
      amount_inr: parsedAmount,
      expenseDate: formDate,
      expense_date: formDate,
      vendor: formVendor.trim() || undefined,
      vendorName: formVendor.trim() || undefined,
      paymentMethod: formPaymentMethod,
      payment_method: formPaymentMethod,
      receiptNumber: formReceiptNumber.trim() || undefined,
      receipt_number: formReceiptNumber.trim() || undefined,
      description: formDescription.trim() || "Cultivation input expenditure",
      notes: formDescription.trim() || "Cultivation input expenditure",
    };

    try {
      await apiRequest("/api/v1/expenses", {
        method: "POST",
        body: payload,
      });

      setSuccessMsg(isTamil ? "செலவு விவரம் வெற்றிகரமாக பதிவு செய்யப்பட்டது!" : "Expense recorded successfully in ledger!");
      setTimeout(() => {
        router.push("/expenses");
      }, 900);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to record expense");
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
            href="/expenses"
            className="inline-flex items-center gap-2 text-xs font-bold text-[var(--text-secondary)] hover:text-[#168653] dark:hover:text-[#00F5A0] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isTamil ? "செலவு பதிவேட்டிற்கு திரும்பு" : "Back to Expenses Ledger"}</span>
          </Link>
          <span className="text-xs px-2.5 py-1 rounded-full bg-[#168653]/15 text-[#168653] dark:text-[#00F5A0] font-bold border border-[#168653]/30">
            {isTamil ? "புதிய செலவு பதிவு" : "Record Expense"}
          </span>
        </div>

        {/* Page Header */}
        <div className="p-6 rounded-3xl bg-gradient-to-br from-[#0F2F1D] via-[#11281E] to-[#0A1A12] border border-[#00F5A0]/25 shadow-xl text-white">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-2xl bg-[#00F5A0]/15 border border-[#00F5A0]/30 flex items-center justify-center text-[#00F5A0]">
              <IndianRupee className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight">
                {isTamil ? "பண்ணை உள்ளீட்டு செலவை பதிவு செய்" : "Record Cultivation Expense"}
              </h1>
              <p className="text-xs text-emerald-100/70">
                {isTamil
                  ? "உரங்கள், விதைகள், கூலி, இயந்திர வாடகை மற்றும் போக்குவரத்து செலவுகளை பதிவு செய்து ஏக்கர் வாரியான லாப நட்டத்தை கணக்கிடுங்கள்."
                  : "Track input costs, hired labour wages, and fuel consumption to compute seasonal cost-of-cultivation per acre."}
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

        {/* Main Form */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 rounded-3xl bg-[var(--surface)] border border-[var(--border)] shadow-sm space-y-6">
          {/* Section 1: Financial & Farm Details */}
          <div>
            <h2 className="text-sm font-bold text-[var(--text-primary)] mb-3 flex items-center gap-2">
              <IndianRupee className="w-4 h-4 text-[#168653] dark:text-[#00F5A0]" />
              {isTamil ? "1. தொகை & பண்ணை விவரங்கள்" : "1. Amount & Farm Allocation"}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5">
                  {isTamil ? "செலவுத் தொகை (₹) *" : "Expense Amount (₹) *"}
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-2.5 text-xs font-bold text-[var(--text-secondary)]">₹</span>
                  <input
                    type="number"
                    required
                    min="1"
                    step="1"
                    placeholder="e.g. 4500"
                    value={formAmount}
                    onChange={(e) => setFormAmount(e.target.value)}
                    className="w-full pl-8 pr-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] font-bold text-sm border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#168653]" />
                  {isTamil ? "செலவு செய்த தேதி *" : "Expense Date *"}
                </label>
                <input
                  type="date"
                  required
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#168653]" />
                  {isTamil ? "பண்ணை தேர்வு *" : "Assigned Farm *"}
                </label>
                <select
                  value={formFarmId}
                  onChange={(e) => setFormFarmId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
                >
                  {farms.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} {f.district ? `(${f.district})` : ""}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="h-px bg-[var(--border)]" />

          {/* Section 2: Expense Category */}
          <div>
            <h2 className="text-sm font-bold text-[var(--text-primary)] mb-3 flex items-center gap-2">
              <Tag className="w-4 h-4 text-[#168653] dark:text-[#00F5A0]" />
              {isTamil ? "2. செலவின் வகை *" : "2. Expense Category *"}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {CATEGORIES.map((cat) => {
                const isSelected = formCategory === cat.id;
                return (
                  <button
                    type="button"
                    key={cat.id}
                    onClick={() => setFormCategory(cat.id)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? "bg-[#168653] text-white border-[#168653] shadow-md font-bold"
                        : "bg-[var(--surface-muted)] text-[var(--text-primary)] border-[var(--border)] hover:border-[#168653]/50"
                    }`}
                  >
                    <p className="text-xs truncate">{isTamil ? cat.label_ta : cat.label_en}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="h-px bg-[var(--border)]" />

          {/* Section 3: Vendor & Payment Metadata */}
          <div>
            <h2 className="text-sm font-bold text-[var(--text-primary)] mb-3 flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[#168653] dark:text-[#00F5A0]" />
              {isTamil ? "3. விற்பனையாளர் & கட்டண முறை" : "3. Payee & Payment Method"}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5 flex items-center gap-1">
                  <Building className="w-3.5 h-3.5 text-[#168653]" />
                  {isTamil ? "விற்பனையாளர் / கடை பெயர்" : "Vendor / Payee Name"}
                </label>
                <input
                  type="text"
                  placeholder={isTamil ? "எ.கா: முத்து அக்ரோ ஏஜென்சி" : "e.g. Muthu Agro Inputs, Thanjavur"}
                  value={formVendor}
                  onChange={(e) => setFormVendor(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5">
                  {isTamil ? "கட்டண முறை *" : "Payment Mode *"}
                </label>
                <select
                  value={formPaymentMethod}
                  onChange={(e) => setFormPaymentMethod(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
                >
                  <option value="cash">{isTamil ? "ரொக்கம் (Cash in Hand)" : "Cash in Hand"}</option>
                  <option value="upi">{isTamil ? "UPI (GPay / PhonePe / Paytm)" : "UPI (GPay, PhonePe)"}</option>
                  <option value="bank_transfer">{isTamil ? "வங்கி பரிமாற்றம் (Bank / NEFT)" : "Bank Transfer / NEFT"}</option>
                  <option value="credit">{isTamil ? "கடன் முறை (Dealer Credit / Pay Later)" : "Dealer Credit (Pay Later)"}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5 flex items-center gap-1">
                  <Receipt className="w-3.5 h-3.5 text-[#168653]" />
                  {isTamil ? "ரசீது / பில் எண்" : "Invoice / Receipt Number"}
                </label>
                <input
                  type="text"
                  placeholder="e.g. INV-2024-8841"
                  value={formReceiptNumber}
                  onChange={(e) => setFormReceiptNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40"
                />
              </div>
            </div>

            {/* Description / Notes */}
            <div className="mt-4">
              <label className="block text-xs font-bold text-[var(--text-secondary)] mb-1.5">
                {isTamil ? "செலவு விவரக் குறிப்புகள்" : "Expense Details & Field Remarks"}
              </label>
              <textarea
                rows={3}
                placeholder={isTamil ? "வாங்கிய பொருட்களின் எண்ணிக்கை, மூட்டைகள், அல்லது பணி விவரங்களை எழுதுங்கள்..." : "Details on quantity purchased (e.g. 4 bags of Neem coated Urea, 1 bottle pesticide)..."}
                value={formDescription}
                onChange={(e) => setFormDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-muted)] text-[var(--text-primary)] text-xs border border-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[#00F5A0]/40 resize-none"
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[var(--border)]">
            <Link
              href="/expenses"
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
              <span>{submitting ? (isTamil ? "பதிவு செய்யப்படுகிறது..." : "Saving...") : (isTamil ? "செலவை பதிவு செய்" : "Save Expense Record")}</span>
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}

