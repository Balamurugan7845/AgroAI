"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useAuth } from "@/lib/auth-context";
import { api } from "@/lib/api-client";
import {
  User,
  MapPin,
  Sprout,
  Droplets,
  Layers,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Save,
  Globe,
  Phone,
  Mail,
  ShieldCheck,
  Building,
} from "lucide-react";

interface OnboardingFormState {
  fullName: string;
  phoneNumber: string;
  email: string;
  preferredLanguage: string;
  state: string;
  district: string;
  taluk: string;
  village: string;
  farmName: string;
  farmSizeAcre: number;
  ownershipType: string;
  soilType: string;
  waterSource: string;
  irrigationMethod: string;
  primaryCrops: string[];
}

const TN_DISTRICTS = [
  "Thanjavur",
  "Tiruvarur",
  "Nagapattinam",
  "Madurai",
  "Coimbatore",
  "Tiruchirappalli",
  "Salem",
  "Erode",
  "Dindigul",
  "Tirunelveli",
  "Cuddalore",
  "Villupuram",
  "Vellore",
  "Kanchipuram",
];

const SOIL_TYPES = [
  "Alluvial Soil (Delta region)",
  "Black Cotton Soil (Regur)",
  "Red Sandy Loam",
  "Clayey Loam",
  "Coastal Saline Sandy Soil",
  "Laterite Soil",
];

const WATER_SOURCES = [
  "Borewell (Deep Aquifer)",
  "Canal / River (Cauvery Network)",
  "Open Well",
  "Farm Pond / Rainwater Harvesting",
  "Community Tank (Eri)",
];

const IRRIGATION_METHODS = [
  "Drip Irrigation (Micro-irrigation)",
  "Sprinkler System",
  "Furrow / Basin Surface Flooding",
  "Alternate Wetting and Drying (AWD)",
];

const COMMON_CROPS = [
  { id: "paddy", name: "Paddy / Rice (நெல்)" },
  { id: "sugarcane", name: "Sugarcane (கரும்பு)" },
  { id: "banana", name: "Banana (வாழை)" },
  { id: "cotton", name: "Cotton (பருத்தி)" },
  { id: "groundnut", name: "Groundnut (வேர்க்கடலை)" },
  { id: "blackgram", name: "Black Gram (உளுந்து)" },
  { id: "maize", name: "Maize / Corn (மக்காச்சோளம்)" },
  { id: "turmeric", name: "Turmeric (மஞ்சள்)" },
  { id: "coconut", name: "Coconut (தென்னை)" },
];

export default function OnboardingPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [formData, setFormData] = useState<OnboardingFormState>({
    fullName: user?.fullName || "",
    phoneNumber: "",
    email: user?.email || "",
    preferredLanguage: "ta",
    state: "Tamil Nadu",
    district: "Thanjavur",
    taluk: "Kumbakonam",
    village: "",
    farmName: "Cauvery Delta Main Farm",
    farmSizeAcre: 3.5,
    ownershipType: "Owned",
    soilType: "Alluvial Soil (Delta region)",
    waterSource: "Canal / River (Cauvery Network)",
    irrigationMethod: "Alternate Wetting and Drying (AWD)",
    primaryCrops: ["paddy"],
  });

  const toggleCrop = (cropId: string) => {
    setFormData((prev) => {
      const exists = prev.primaryCrops.includes(cropId);
      if (exists) {
        return { ...prev, primaryCrops: prev.primaryCrops.filter((c) => c !== cropId) };
      } else {
        return { ...prev, primaryCrops: [...prev.primaryCrops, cropId] };
      }
    });
  };

  const handleNext = () => {
    setErrorMessage("");
    if (currentStep === 1) {
      if (!formData.fullName.trim()) {
        setErrorMessage("Please enter your full name.");
        return;
      }
    } else if (currentStep === 2) {
      if (!formData.district || !formData.village.trim()) {
        setErrorMessage("Please enter your district and village.");
        return;
      }
    } else if (currentStep === 3) {
      if (!formData.farmName.trim() || formData.farmSizeAcre <= 0) {
        setErrorMessage("Please provide a valid farm name and land area.");
        return;
      }
    }
    setCurrentStep((s) => Math.min(s + 1, 4));
  };

  const handleBack = () => {
    setCurrentStep((s) => Math.max(s - 1, 1));
  };

  const handleFinish = async () => {
    setIsSubmitting(true);
    setErrorMessage("");
    try {
      // 1. Create farm record via API
      await api.post("/farms", {
        name: formData.farmName,
        district: formData.district,
        state: formData.state,
        taluk: formData.taluk,
        village: formData.village,
        totalAreaAcre: formData.farmSizeAcre,
        soilType: formData.soilType,
        waterSource: formData.waterSource,
        irrigationMethod: formData.irrigationMethod,
      });

      // 2. Save preferences
      await api.put("/settings", {
        preferredLanguage: formData.preferredLanguage,
        state: formData.state,
        district: formData.district,
      });

      setSaveSuccess(true);
      setTimeout(() => {
        router.push("/dashboard");
      }, 1200);
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to save onboarding information. Proceeding with local setup.");
      setTimeout(() => {
        router.push("/dashboard");
      }, 1500);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout requireAuth={false}>
      <div className="max-w-4xl mx-auto py-6 px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#168653]/10 text-[#168653] dark:text-[#86B94A] text-xs font-semibold mb-2">
            <Sprout className="w-3.5 h-3.5" />
            Farmer Onboarding Setup
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
            Welcome to AgroAI Smart Platform
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1 max-w-xl mx-auto">
            Configure your farm profile to receive precision crop recommendations, automated water management schedules, and subsidized government schemes.
          </p>
        </div>

        {/* Stepper Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-between max-w-2xl mx-auto relative">
            <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-[var(--border)] -translate-y-1/2 z-0" />
            <div
              className="absolute top-1/2 left-0 h-0.5 bg-[#168653] -translate-y-1/2 transition-all duration-300 z-0"
              style={{ width: `${((currentStep - 1) / 3) * 100}%` }}
            />

            {[
              { num: 1, label: "Farmer Info", icon: User },
              { num: 2, label: "Location", icon: MapPin },
              { num: 3, label: "Farm & Soil", icon: Layers },
              { num: 4, label: "Crops & Irrigation", icon: Sprout },
            ].map((step) => {
              const Icon = step.icon;
              const isActive = currentStep === step.num;
              const isDone = currentStep > step.num;
              return (
                <div key={step.num} className="relative z-10 flex flex-col items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs transition-colors duration-200 ${
                      isDone
                        ? "bg-[#168653] text-white"
                        : isActive
                        ? "bg-[#123B2A] text-white ring-4 ring-[#168653]/20"
                        : "bg-[var(--surface-muted)] text-[var(--text-secondary)] border border-[var(--border)]"
                    }`}
                  >
                    {isDone ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-4 h-4" />}
                  </div>
                  <span
                    className={`text-[11px] font-medium mt-1.5 hidden sm:block ${
                      isActive ? "text-[#168653] font-bold" : "text-[var(--text-secondary)]"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Form Card */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 shadow-sm">
          {errorMessage && (
            <div className="mb-6 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
              <span className="font-bold">Error:</span> {errorMessage}
            </div>
          )}

          {saveSuccess && (
            <div className="mb-6 p-4 rounded-xl bg-green-500/10 border border-green-500/30 text-green-700 dark:text-green-300 text-sm font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[#168653]" />
              Farm onboarding profile configured successfully! Redirecting to Dashboard...
            </div>
          )}

          {/* Step 1: Farmer Information */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
                <User className="w-5 h-5 text-[#168653]" />
                Step 1: Personal & Contact Information
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Provide your identity details for official scheme verification and agricultural advisories.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Farmer Full Name *
                  </label>
                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="e.g., Balamurugan Ramanathan"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--background)] text-sm focus:outline-none focus:ring-2 focus:ring-[#168653]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Phone Number (for SMS & Voice Alerts)
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 absolute left-3 top-3 text-[var(--text-secondary)]" />
                    <input
                      type="tel"
                      value={formData.phoneNumber}
                      onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--background)] text-sm focus:outline-none focus:ring-2 focus:ring-[#168653]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3 top-3 text-[var(--text-secondary)]" />
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="farmer@agroai.org"
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--background)] text-sm focus:outline-none focus:ring-2 focus:ring-[#168653]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Preferred Advisory Language
                  </label>
                  <div className="relative">
                    <Globe className="w-4 h-4 absolute left-3 top-3 text-[var(--text-secondary)]" />
                    <select
                      value={formData.preferredLanguage}
                      onChange={(e) => setFormData({ ...formData, preferredLanguage: e.target.value })}
                      className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--background)] text-sm focus:outline-none focus:ring-2 focus:ring-[#168653]"
                    >
                      <option value="ta">தமிழ் (Tamil - Voice & Regional Advice)</option>
                      <option value="en">English (Official & Standard Reports)</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Regional Location */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#168653]" />
                Step 2: Farm Location & Regional Jurisdiction
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Accurate village and taluk data ensures localized weather forecasts from regional meteorological stations and mandi pricing.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    State
                  </label>
                  <input
                    type="text"
                    disabled
                    value={formData.state}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] text-sm font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    District *
                  </label>
                  <select
                    value={formData.district}
                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--background)] text-sm focus:outline-none focus:ring-2 focus:ring-[#168653]"
                  >
                    {TN_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Taluk / Block
                  </label>
                  <input
                    type="text"
                    value={formData.taluk}
                    onChange={(e) => setFormData({ ...formData, taluk: e.target.value })}
                    placeholder="e.g., Kumbakonam"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--background)] text-sm focus:outline-none focus:ring-2 focus:ring-[#168653]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Village / Revenue Division *
                  </label>
                  <input
                    type="text"
                    value={formData.village}
                    onChange={(e) => setFormData({ ...formData, village: e.target.value })}
                    placeholder="e.g., Thirunageswaram"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--background)] text-sm focus:outline-none focus:ring-2 focus:ring-[#168653]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Farm & Soil Characteristics */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
                <Layers className="w-5 h-5 text-[#168653]" />
                Step 3: Farm Name, Acreage & Soil Classification
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Used directly by the AI model ensemble for calculating fertilizer dosages and expected quintal yields.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Farm Identifier Name *
                  </label>
                  <input
                    type="text"
                    value={formData.farmName}
                    onChange={(e) => setFormData({ ...formData, farmName: e.target.value })}
                    placeholder="e.g., Cauvery Delta Main Farm"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--background)] text-sm focus:outline-none focus:ring-2 focus:ring-[#168653]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Total Cultivable Land Area (in Acres) *
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    value={formData.farmSizeAcre}
                    onChange={(e) => setFormData({ ...formData, farmSizeAcre: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--background)] text-sm focus:outline-none focus:ring-2 focus:ring-[#168653]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Predominant Soil Classification
                  </label>
                  <select
                    value={formData.soilType}
                    onChange={(e) => setFormData({ ...formData, soilType: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--background)] text-sm focus:outline-none focus:ring-2 focus:ring-[#168653]"
                  >
                    {SOIL_TYPES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Irrigation & Primary Crops */}
          {currentStep === 4 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-[var(--text-primary)] flex items-center gap-2">
                <Droplets className="w-5 h-5 text-[#168653]" />
                Step 4: Water Source, Irrigation & Target Crops
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Enables evapotranspiration (ETc) water demand scheduling and pest vulnerability early warnings.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Primary Water Source
                  </label>
                  <select
                    value={formData.waterSource}
                    onChange={(e) => setFormData({ ...formData, waterSource: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--background)] text-sm focus:outline-none focus:ring-2 focus:ring-[#168653]"
                  >
                    {WATER_SOURCES.map((w) => (
                      <option key={w} value={w}>
                        {w}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Irrigation System
                  </label>
                  <select
                    value={formData.irrigationMethod}
                    onChange={(e) => setFormData({ ...formData, irrigationMethod: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--background)] text-sm focus:outline-none focus:ring-2 focus:ring-[#168653]"
                  >
                    {IRRIGATION_METHODS.map((im) => (
                      <option key={im} value={im}>
                        {im}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-2">
                    Select Your Major Planned Crops (Select all that apply)
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {COMMON_CROPS.map((crop) => {
                      const isSelected = formData.primaryCrops.includes(crop.id);
                      return (
                        <button
                          key={crop.id}
                          type="button"
                          onClick={() => toggleCrop(crop.id)}
                          className={`p-2.5 rounded-xl text-left border text-xs font-semibold transition-all ${
                            isSelected
                              ? "bg-[#168653]/15 border-[#168653] text-[#123B2A] dark:text-[#86B94A]"
                              : "bg-[var(--background)] border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--text-secondary)]"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span>{crop.name}</span>
                            {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-[#168653]" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Stepper Navigation Buttons */}
          <div className="flex items-center justify-between pt-8 border-t border-[var(--border)] mt-8">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={handleBack}
                disabled={isSubmitting}
                className="px-4 py-2 rounded-xl border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--surface-muted)] transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Previous Step
              </button>
            ) : (
              <div />
            )}

            {currentStep < 4 ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-6 py-2.5 rounded-xl bg-[#168653] hover:bg-[#123B2A] text-white text-xs font-bold shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                Continue to Step {currentStep + 1}
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                disabled={isSubmitting}
                className="px-7 py-2.5 rounded-xl bg-[#168653] hover:bg-[#123B2A] text-white text-xs font-extrabold shadow-md transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Saving Farm Profile...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Complete Setup & Go to Dashboard
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

