"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  LayoutDashboard,
  MapPin,
  Sprout,
  BookOpen,
  CalendarDays,
  LineChart,
  BrainCircuit,
  FlaskConical,
  Activity,
  Droplets,
  SlidersHorizontal,
  Layers,
  TrendingUp,
  Landmark,
  FolderLock,
  Stethoscope,
  Users,
  IndianRupee,
  Boxes,
  FileText,
  BotMessageSquare,
  Bell,
  Settings,
  X,
  ArrowRight
} from "lucide-react";

interface SearchItem {
  name: string;
  category: string;
  href: string;
  icon: any;
  keywords: string[];
}

const SEARCH_ITEMS: SearchItem[] = [
  // Overview
  { name: "Dashboard", category: "Overview", href: "/dashboard", icon: LayoutDashboard, keywords: ["home", "kpi", "overview", "farm"] },
  // Farm Management
  { name: "My Farms", category: "Farm Management", href: "/farms", icon: MapPin, keywords: ["land", "survey", "patta", "acres"] },
  { name: "Plots", category: "Farm Management", href: "/plots", icon: MapPin, keywords: ["field", "soil", "acreage"] },
  { name: "Crop Management", category: "Farm Management", href: "/crops", icon: Sprout, keywords: ["paddy", "cotton", "seeds", "samba"] },
  { name: "Farm Diary", category: "Farm Management", href: "/diary", icon: BookOpen, keywords: ["log", "daily", "activity", "weeding"] },
  { name: "Crop Calendar", category: "Farm Management", href: "/crop-calendar", icon: CalendarDays, keywords: ["schedule", "timeline", "sowing", "harvest"] },
  { name: "Harvest Planning", category: "Farm Management", href: "/harvest", icon: LineChart, keywords: ["yield", "production", "storage", "labour"] },
  // AI Agriculture
  { name: "Crop Recommendation", category: "AI Agriculture", href: "/crop-recommendation", icon: Sprout, keywords: ["ml", "xgboost", "random forest", "soil suitability"] },
  { name: "Soil Analysis", category: "AI Agriculture", href: "/soil-analysis", icon: FlaskConical, keywords: ["npk", "ph", "carbon", "test card"] },
  { name: "Disease Detection", category: "AI Agriculture", href: "/disease-detection", icon: Activity, keywords: ["leaf", "opencv", "blast", "blight", "brown spot"] },
  { name: "Yield Prediction", category: "AI Agriculture", href: "/yield-prediction", icon: LineChart, keywords: ["regression", "harvest forecast", "quintals"] },
  { name: "Water Management", category: "AI Agriculture", href: "/water-management", icon: Droplets, keywords: ["irrigation", "fao-56", "awd", "drip", "etc"] },
  { name: "Fertilizer Guidance", category: "AI Agriculture", href: "/fertilizer-guidance", icon: Sprout, keywords: ["stcr", "urea", "dap", "mop", "nutrition"] },
  { name: "Decision Center", category: "AI Agriculture", href: "/decision-center", icon: BrainCircuit, keywords: ["cockpit", "priorities", "advisory", "action"] },
  { name: "AI Farm Simulator", category: "AI Agriculture", href: "/simulator", icon: Layers, keywords: ["what if", "scenario", "cost profit"] },
  // Market & Services
  { name: "Market Intelligence", category: "Market & Services", href: "/market", icon: TrendingUp, keywords: ["mandi", "agmarknet", "prices", "rates", "modal"] },
  { name: "Government Schemes", category: "Market & Services", href: "/schemes", icon: Landmark, keywords: ["pm-kisan", "pmksy", "subsidy", "tamil nadu"] },
  { name: "Document Vault", category: "Market & Services", href: "/documents", icon: FolderLock, keywords: ["aadhaar", "patta", "chitta", "adangal"] },
  { name: "Expert Consultation", category: "Market & Services", href: "/experts", icon: Stethoscope, keywords: ["agronomist", "scientist", "consult"] },
  { name: "Farmer Community", category: "Market & Services", href: "/community", icon: Users, keywords: ["forum", "discussion", "questions"] },
  // Tools
  { name: "Farm Expenses", category: "Tools", href: "/expenses", icon: IndianRupee, keywords: ["cost", "input", "seeds", "fertilizer", "labour"] },
  { name: "Input Inventory", category: "Tools", href: "/inventory", icon: Boxes, keywords: ["stock", "bags", "urea", "seeds"] },
  { name: "Analytical Reports", category: "Tools", href: "/reports", icon: FileText, keywords: ["dossier", "export", "pdf"] },
  { name: "AgroAI Voice Assistant", category: "Tools", href: "/assistant", icon: BotMessageSquare, keywords: ["copilot", "tamil", "voice", "rag"] },
  // System
  { name: "Notifications & Alerts", category: "System", href: "/notifications", icon: Bell, keywords: ["weather warning", "risk", "advisory"] },
  { name: "Settings Center", category: "System", href: "/settings", icon: Settings, keywords: ["theme", "dark mode", "accent", "language", "profile"] },
];

export const CommandMenu: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose,
}) => {
  const [query, setQuery] = useState("");
  const router = useRouter();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        if (isOpen) onClose();
        else {
          // Open triggered from parent or global listener
        }
      }
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filtered = query.trim() === ""
    ? SEARCH_ITEMS
    : SEARCH_ITEMS.filter((item) => {
        const q = query.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.keywords.some((k) => k.toLowerCase().includes(q))
        );
      });

  const handleSelect = (href: string) => {
    onClose();
    router.push(href);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-fade-in"
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-xl bg-[var(--surface)] border border-[var(--border)] rounded-2xl shadow-2xl overflow-hidden z-10 animate-slide-up">
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-[var(--border)] gap-3 bg-[var(--surface-muted)]/50">
          <Search className="w-5 h-5 text-[#168653]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search AgroAI pages, tools, schemes, crops, or mandis... (Ctrl+K)"
            className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] focus:outline-hidden"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="p-1 rounded-lg hover:bg-[var(--surface-muted)] text-[var(--text-secondary)]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-[var(--surface)] border border-[var(--border)] text-[var(--text-secondary)] shadow-xs">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="max-h-96 overflow-y-auto p-2 divide-y divide-[var(--border)]/40 scrollbar-thin">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-xs text-[var(--text-secondary)]">
              No matching modules or features found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            filtered.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.href}
                  onClick={() => handleSelect(item.href)}
                  className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-[var(--surface-muted)] transition-colors text-left group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#168653]/10 text-[#168653] dark:text-[#86B94A] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-[var(--text-primary)] group-hover:text-[#168653] transition-colors">
                        {item.name}
                      </div>
                      <div className="text-[10px] text-[var(--text-secondary)]">
                        {item.category}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-[var(--text-secondary)] opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                </button>
              );
            })
          )}
        </div>

        {/* Footer info */}
        <div className="px-4 py-2 border-t border-[var(--border)] bg-[var(--surface-muted)]/30 flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
          <span>Navigate with mouse or keyboard</span>
          <span className="font-semibold text-[#168653]">AgroAI Navigation Engine</span>
        </div>
      </div>
    </div>
  );
};
