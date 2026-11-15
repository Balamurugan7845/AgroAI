"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type Language = "en" | "ta";

export const translations = {
  en: {
    appName: "AgroAI",
    tagline: "Intelligent Farm Planning & Agricultural Schemes Platform",
    dashboard: "Dashboard",
    schemes: "Government Schemes",
    predictions: "AI Prediction Engine",
    schemeAssistant: "Scheme AI Assistant",
    schemeTracker: "Application Tracker",
    documentVault: "Document Vault",
    diary: "Farm Diary",
    inventory: "Farm Inventory",
    market: "Market Intelligence",
    experts: "Expert Consultation",
    simulator: "What-If Simulator",
    adminCenter: "Admin Control Center",
    farms: "Farms & Plots",
    soil: "Soil Analysis",
    planning: "Cultivation Planning",
    calendar: "Farm Calendar",
    weather: "Weather & Forecast",
    expenses: "Expenses & Profit",
    sustainability: "Green Skills & Eco",
    history: "Farm History",
    reports: "Farm Dossier & Reports",
    alerts: "Advisories & Alerts",
    assistant: "Agro Voice AI",
    settings: "Settings",
    login: "Log In",
    register: "Register",
    logout: "Log Out",
    welcome: "Welcome back",
    activePlans: "Active Cultivation Plans",
    upcomingTasks: "Upcoming Activities",
    waterDemand: "Water Demand",
    soilHealth: "Soil Health Index",
    currentWeather: "Current Agrometeorology",
    agriculturalAlerts: "Agro-Advisories & Alerts",
    createFarm: "Create New Farm",
    addPlot: "Add Plot",
    generatePlan: "Generate Cultivation Plan",
    recordExpense: "Record Expense",
    askAssistant: "Ask AI Agronomist...",
    totalArea: "Total Farm Area",
    waterSource: "Water Source",
    irrigationMethod: "Irrigation Method",
    soilType: "Soil Type",
    crop: "Crop",
    season: "Season",
    suitability: "Suitability",
    netIrrigation: "Net Irrigation Needed",
    targetYield: "Target Yield",
    breakEven: "Break-Even Price",
    netProfit: "Projected Net Profit",
    sustainabilityScore: "Sustainability Score",
    english: "English",
    tamil: "தமிழ்",
    viewDetails: "View Details",
    checkEligibility: "Check Eligibility",
    applyNow: "How to Apply",
    saveScheme: "Save Scheme",
    saved: "Saved",
    statusCompleted: "Completed",
    statusPending: "Pending",
    statusInProgress: "In Progress",
    statusSkipped: "Skipped",
    verifiedOfficial: "Verified Official Scheme",
    centralGovt: "Central Government",
    stateGovt: "Government of Tamil Nadu",
    deadline: "Deadline",
    benefits: "Benefits & Subsidy",
    eligibility: "Eligibility Criteria",
    requiredDocs: "Required Documents",
    about: "About AgroAI",
    contact: "Helpline & Contact",
  },
  ta: {
    appName: "அக்ரோ ஏஐ (AgroAI)",
    tagline: "அறிவார்ந்த பண்ணைத் திட்டமிடல் & அரசு திட்டங்கள் கையேடு",
    dashboard: "முகப்பு கட்டுப்பாட்டகம்",
    schemes: "அரசு வேளாண் திட்டங்கள்",
    predictions: "AI கணிப்பு & பரிந்துரைகள்",
    schemeAssistant: "திட்ட வழிகாட்டி AI",
    schemeTracker: "விண்ணப்ப கண்காணிப்பு",
    documentVault: "ஆவண பெட்டகம் (Vault)",
    diary: "பண்ணை குறிப்பேடு",
    inventory: "இருப்பு மேலாண்மை",
    market: "சந்தை நிலவரம்",
    experts: "விவசாய நிபுணர் ஆலோசனை",
    simulator: "மாற்று திட்ட உருவகப்படுத்தி",
    adminCenter: "நிர்வாக கட்டுப்பாட்டகம்",
    farms: "பண்ணைகள் & நிலங்கள்",
    soil: "மண் பரிசோதனை",
    planning: "சாகுபடி திட்டமிடல்",
    calendar: "பண்ணை நாட்காட்டி",
    weather: "வானிலை & முன்னறிவிப்பு",
    expenses: "செலவு & லாப கணக்கு",
    sustainability: "பசுமை & சுற்றுச்சூழல்",
    history: "பண்ணை வரலாறு",
    reports: "பண்ணை அறிக்கை & பதிவிறக்கம்",
    alerts: "வானிலை எச்சரிக்கைகள்",
    assistant: "வேளாண் குரல் AI",
    settings: "அமைப்புகள்",
    login: "உள்நுழைக",
    register: "பதிவு செய்க",
    logout: "வெளியேறு",
    welcome: "நல்வரவு",
    activePlans: "செயலில் உள்ள சாகுபடி திட்டங்கள்",
    upcomingTasks: "வரவிருக்கும் பண்ணை பணிகள்",
    waterDemand: "பயிர் நீர் தேவை",
    soilHealth: "மண் வள குறியீடு",
    currentWeather: "தற்போதைய வானிலை",
    agriculturalAlerts: "வேளாண் வானிலை எச்சரிக்கைகள்",
    createFarm: "புதிய பண்ணை பதிவு",
    addPlot: "நிலப் பிரிவு சேர்க்க",
    generatePlan: "சாகுபடி திட்டம் உருவாக்குக",
    recordExpense: "செலவு பதிவு செய்க",
    askAssistant: "வேளாண் உதவியாளரிடம் கேட்க...",
    totalArea: "மொத்த பண்ணை பரப்பளவு",
    waterSource: "நீர் ஆதாரம்",
    irrigationMethod: "பாசன முறை",
    soilType: "மண் வகை",
    crop: "பயிர்",
    season: "பருவம்",
    suitability: "பயிர் பொருத்தம்",
    netIrrigation: "தேவைப்படும் நிகர பாசனம்",
    targetYield: "இலக்கு மகசூல்",
    breakEven: "அடங்கலான விலை (Break-Even)",
    netProfit: "எதிர்பார்க்கப்படும் நிகர லாபம்",
    sustainabilityScore: "நிலையான வேளாண்மை மதிப்பெண்",
    english: "English",
    tamil: "தமிழ்",
    viewDetails: "விவரங்களை பார்க்க",
    checkEligibility: "தகுதி சரிபார்க்க",
    applyNow: "விண்ணப்பிப்பது எப்படி",
    saveScheme: "திட்டத்தை சேமி",
    saved: "சேமிக்கப்பட்டது",
    statusCompleted: "முடிக்கப்பட்டது",
    statusPending: "நிலுவையில்",
    statusInProgress: "செயலில்",
    statusSkipped: "தவிர்க்கப்பட்டது",
    verifiedOfficial: "அங்கீகரிக்கப்பட்ட அரசு திட்டம்",
    centralGovt: "மத்திய அரசு",
    stateGovt: "தமிழ்நாடு அரசு",
    deadline: "கடைசி நாள்",
    benefits: "பயன்கள் & மானியம்",
    eligibility: "விண்ணப்ப தகுதிகள்",
    requiredDocs: "தேவையான ஆவணங்கள்",
    about: "AgroAI பற்றி",
    contact: "உதவி மையம் & தொடர்பு",
  },
};

interface I18nContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: typeof translations["en"];
}

const I18nContext = createContext<I18nContextType>({
  language: "en",
  setLanguage: () => {},
  t: translations.en,
});

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>("en");

  useEffect(() => {
    const saved = localStorage.getItem("agroai_lang") as Language;
    if (saved === "en" || saved === "ta") {
      setLanguageState(saved);
      if (typeof document !== "undefined") {
        document.documentElement.lang = saved;
      }
    } else if (typeof document !== "undefined") {
      document.documentElement.lang = "en";
      localStorage.setItem("agroai_lang", "en");
    }

    const handleStorage = (e: StorageEvent) => {
      if (e.key === "agroai_lang" && (e.newValue === "en" || e.newValue === "ta")) {
        setLanguageState(e.newValue);
        if (typeof document !== "undefined") {
          document.documentElement.lang = e.newValue;
        }
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("agroai_lang", lang);
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
      window.dispatchEvent(new CustomEvent("agroai_lang_changed", { detail: lang }));
    }

    // Persist to user preferences in background if authenticated
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("agroai_token") : null;
      if (token) {
        // Use the env-aware API base URL instead of hardcoded /api/v1
        const apiBase = (() => {
          let url = process.env.NEXT_PUBLIC_API_URL?.trim() ?? "";
          if (url) {
            url = url.replace(/\/+$/, "");
            if (!url.endsWith("/api/v1")) url = `${url}/api/v1`;
            return url;
          }
          return "/api/v1";
        })();
        fetch(`${apiBase}/settings`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ language: lang }),
        }).catch(() => {});
      }
    } catch (_) {}
  };

  return (
    <I18nContext.Provider value={{ language, setLanguage, t: translations[language] }}>
      {children}
    </I18nContext.Provider>
  );
};

export const useI18n = () => useContext(I18nContext);
