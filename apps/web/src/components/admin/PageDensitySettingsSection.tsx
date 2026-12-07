"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  MANAGED_PAGES,
  ManagedPageId,
  ScreenDensityConfig,
  getAllPageDensityConfigs,
  savePageDensityConfig,
  syncPageDensityFromBackend,
} from "@/lib/page-density";
import {
  LayoutGrid,
  Smartphone,
  Tablet,
  Laptop,
  Monitor,
  CheckCircle2,
  Save,
  RotateCcw,
  ExternalLink,
  SlidersHorizontal,
  Layers,
  Sparkles,
  Eye,
  Columns,
  Rows,
  TrendingUp,
  Sprout,
  Landmark,
  Database,
  BookOpen,
  MapPin,
  FlaskConical,
  BrainCircuit,
  Users,
} from "lucide-react";

const PAGE_ICONS: Record<ManagedPageId, any> = {
  market: TrendingUp,
  crops: Sprout,
  schemes: Landmark,
  datasets: Database,
  diary: BookOpen,
  farms: MapPin,
  plots: Layers,
  fertilizer: FlaskConical,
  decision_center: BrainCircuit,
  community: Users,
};

export const PageDensitySettingsSection: React.FC = () => {
  const [configs, setConfigs] = useState<Record<ManagedPageId, ScreenDensityConfig>>(getAllPageDensityConfigs());
  const [selectedPage, setSelectedPage] = useState<ManagedPageId>("market");
  const [previewScreen, setPreviewScreen] = useState<"mobile" | "tablet" | "laptop" | "desktop">("laptop");
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  useEffect(() => {
    setConfigs(getAllPageDensityConfigs());
    syncPageDensityFromBackend().then((latest) => {
      if (latest) setConfigs(latest);
    });
  }, []);

  const currentConfig = configs[selectedPage] || MANAGED_PAGES[selectedPage].defaultConfig;
  const pageMeta = MANAGED_PAGES[selectedPage];
  const PageIcon = PAGE_ICONS[selectedPage];

  const updateCurrentConfig = (updates: Partial<ScreenDensityConfig>) => {
    setConfigs((prev) => ({
      ...prev,
      [selectedPage]: {
        ...prev[selectedPage],
        ...updates,
      },
    }));
  };

  const handleSave = () => {
    savePageDensityConfig(selectedPage, currentConfig);
    setSaveSuccess(`Page density & responsive alignment for "${pageMeta.nameEn}" successfully updated.`);
    setTimeout(() => setSaveSuccess(null), 3500);
  };

  const handleResetDefaults = () => {
    const def = MANAGED_PAGES[selectedPage].defaultConfig;
    updateCurrentConfig(def);
    savePageDensityConfig(selectedPage, def);
    setSaveSuccess(`Reset "${pageMeta.nameEn}" to default alignment & page limits.`);
    setTimeout(() => setSaveSuccess(null), 3000);
  };

  // Preview computed columns
  const getPreviewColsClass = () => {
    switch (previewScreen) {
      case "mobile":
        return currentConfig.mobileCols === 2 ? "grid-cols-2" : "grid-cols-1";
      case "tablet":
        if (currentConfig.tabletCols === 1) return "grid-cols-1";
        if (currentConfig.tabletCols === 3) return "grid-cols-3";
        return "grid-cols-2";
      case "laptop":
        if (currentConfig.laptopCols === 1) return "grid-cols-1";
        if (currentConfig.laptopCols === 2) return "grid-cols-2";
        if (currentConfig.laptopCols === 4) return "grid-cols-4";
        return "grid-cols-3";
      case "desktop":
      default:
        if (currentConfig.desktopCols === 1) return "grid-cols-1";
        if (currentConfig.desktopCols === 2) return "grid-cols-2";
        if (currentConfig.desktopCols === 3) return "grid-cols-3";
        if (currentConfig.desktopCols === 5) return "grid-cols-5";
        return "grid-cols-4";
    }
  };

  const getPreviewItemsCount = () => {
    switch (previewScreen) {
      case "mobile":
        return Math.min(currentConfig.mobileItems, 4);
      case "tablet":
        return Math.min(currentConfig.tabletItems, 6);
      case "laptop":
        return Math.min(currentConfig.laptopItems, 9);
      case "desktop":
      default:
        return Math.min(currentConfig.desktopItems, 9);
    }
  };

  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 sm:p-6 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border)]">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-400 text-xs font-bold mb-1">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Responsive Alignment &amp; Limits
          </div>
          <h2 className="text-base sm:text-lg font-black text-[var(--text-primary)]">
            Page-Specific Density &amp; Screen Alignment Manager
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5 max-w-2xl">
            Configure horizontal grid columns, card orientation, and vertical page limits for individual pages across Mobile, Tablet, Laptop, and Large Screen displays.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#168653] hover:bg-[#123B2A] text-white text-xs font-bold shadow-xs transition-all cursor-pointer active:scale-95"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Settings</span>
          </button>
          <Link
            href={pageMeta.path}
            target="_blank"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[var(--border)] hover:bg-[var(--surface-muted)] text-xs font-bold text-[#168653] dark:text-[#00F5A0] transition-colors cursor-pointer"
          >
            <span>Open Live {pageMeta.nameEn.split(" & ")[0]}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {saveSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-[#00F5A0] text-xs font-semibold flex items-center gap-2 animate-fade-in shadow-xs">
          <CheckCircle2 className="w-4 h-4 text-[#00F5A0] shrink-0" />
          <span>{saveSuccess}</span>
        </div>
      )}

      {/* 1. Page Selector Tabs */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="block text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">
            Select Individual Target Page (பக்க தேர்வு)
          </label>
          <span className="text-[11px] font-semibold text-[#168653] dark:text-[#00F5A0] bg-[#168653]/10 px-2 py-0.5 rounded-md">
            {Object.keys(MANAGED_PAGES).length} Pages Configured
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {(Object.keys(MANAGED_PAGES) as ManagedPageId[]).map((pid) => {
            const p = MANAGED_PAGES[pid];
            const Icon = PAGE_ICONS[pid];
            const isSelected = selectedPage === pid;
            return (
              <button
                key={pid}
                type="button"
                onClick={() => setSelectedPage(pid)}
                className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[#168653] text-white shadow-xs scale-[1.02]"
                    : "bg-[var(--surface-muted)] text-[var(--text-primary)] hover:border-[#168653]/40 border border-[var(--border)]"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 shrink-0 ${isSelected ? "text-white" : "text-[#168653] dark:text-[#00F5A0]"}`} />
                <span>{p.nameEn.split(" & ")[0]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Target Page Info Banner */}
      <div className="p-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] flex items-center justify-between text-xs">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#168653]/15 text-[#168653] dark:text-[#00F5A0] flex items-center justify-center font-bold">
            <PageIcon className="w-4 h-4" />
          </div>
          <div>
            <div className="font-extrabold text-[var(--text-primary)] flex items-center gap-2">
              <span>{pageMeta.nameEn}</span>
              <span className="text-[11px] font-semibold text-[#168653] dark:text-[#00F5A0]">({pageMeta.nameTa})</span>
            </div>
            <div className="text-[11px] text-[var(--text-secondary)]">Path: <code className="font-mono">{pageMeta.path}</code> &bull; {pageMeta.description}</div>
          </div>
        </div>
      </div>

      {/* 2. Responsive Screen Matrix (Vertical Limit & Horizontal Columns) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-[var(--text-secondary)] uppercase tracking-wider">
            Screen-Specific Horizontal Columns &amp; Vertical Page Limits
          </label>
          <span className="text-[11px] text-[var(--text-secondary)]">Different settings per device size</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {/* Card A: Mobile Screen */}
          <div className="p-4 rounded-xl bg-[var(--surface-muted)]/70 border border-[var(--border)] space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
              <span className="text-xs font-extrabold text-[var(--text-primary)] flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-emerald-600 dark:text-[#00F5A0]" />
                Mobile (&lt; 640px)
              </span>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-bold">
                Handheld
              </span>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-[var(--text-secondary)]">
                Horizontal Columns:
              </label>
              <select
                value={currentConfig.mobileCols}
                onChange={(e) => updateCurrentConfig({ mobileCols: Number(e.target.value) as 1 | 2 })}
                className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] cursor-pointer"
              >
                <option value={1}>1 Column (Full Width)</option>
                <option value={2}>2 Columns (Compact Grid)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-[var(--text-secondary)]">
                Vertical Items / Page:
              </label>
              <select
                value={currentConfig.mobileItems}
                onChange={(e) => updateCurrentConfig({ mobileItems: Number(e.target.value) })}
                className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-black text-[#168653] dark:text-[#00F5A0] cursor-pointer"
              >
                {[4, 6, 8, 10, 12, 16].map((n) => (
                  <option key={n} value={n}>{n} items per page</option>
                ))}
              </select>
            </div>
          </div>

          {/* Card B: Tablet Screen */}
          <div className="p-4 rounded-xl bg-[var(--surface-muted)]/70 border border-[var(--border)] space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
              <span className="text-xs font-extrabold text-[var(--text-primary)] flex items-center gap-1.5">
                <Tablet className="w-4 h-4 text-sky-500" />
                Tablet (640-1024px)
              </span>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-sky-500/10 text-sky-600 dark:text-sky-300 font-bold">
                Mid View
              </span>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-[var(--text-secondary)]">
                Horizontal Columns:
              </label>
              <select
                value={currentConfig.tabletCols}
                onChange={(e) => updateCurrentConfig({ tabletCols: Number(e.target.value) as 1 | 2 | 3 })}
                className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] cursor-pointer"
              >
                <option value={1}>1 Column (Full Width)</option>
                <option value={2}>2 Columns (Spacious)</option>
                <option value={3}>3 Columns (Compact)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-[var(--text-secondary)]">
                Vertical Items / Page:
              </label>
              <select
                value={currentConfig.tabletItems}
                onChange={(e) => updateCurrentConfig({ tabletItems: Number(e.target.value) })}
                className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-black text-[#168653] dark:text-[#00F5A0] cursor-pointer"
              >
                {[6, 8, 9, 12, 16, 20].map((n) => (
                  <option key={n} value={n}>{n} items per page</option>
                ))}
              </select>
            </div>
          </div>

          {/* Card C: Laptop Screen */}
          <div className="p-4 rounded-xl bg-[var(--surface-muted)]/70 border border-[var(--border)] space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
              <span className="text-xs font-extrabold text-[var(--text-primary)] flex items-center gap-1.5">
                <Laptop className="w-4 h-4 text-purple-500" />
                Laptop (1024-1440px)
              </span>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-purple-500/10 text-purple-600 dark:text-purple-300 font-bold">
                Standard
              </span>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-[var(--text-secondary)]">
                Horizontal Columns:
              </label>
              <select
                value={currentConfig.laptopCols}
                onChange={(e) => updateCurrentConfig({ laptopCols: Number(e.target.value) as 1 | 2 | 3 | 4 })}
                className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] cursor-pointer"
              >
                <option value={1}>1 Column (Full Width)</option>
                <option value={2}>2 Columns (Wide)</option>
                <option value={3}>3 Columns (Roomy)</option>
                <option value={4}>4 Columns (Dense)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-[var(--text-secondary)]">
                Vertical Items / Page:
              </label>
              <select
                value={currentConfig.laptopItems}
                onChange={(e) => updateCurrentConfig({ laptopItems: Number(e.target.value) })}
                className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-black text-[#168653] dark:text-[#00F5A0] cursor-pointer"
              >
                {[9, 12, 16, 20, 24].map((n) => (
                  <option key={n} value={n}>{n} items per page</option>
                ))}
              </select>
            </div>
          </div>

          {/* Card D: Large Desktop Screen */}
          <div className="p-4 rounded-xl bg-[var(--surface-muted)]/70 border border-[var(--border)] space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
              <span className="text-xs font-extrabold text-[var(--text-primary)] flex items-center gap-1.5">
                <Monitor className="w-4 h-4 text-amber-500" />
                Desktop (&gt; 1440px)
              </span>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-300 font-bold">
                Ultra-Wide
              </span>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-[var(--text-secondary)]">
                Horizontal Columns:
              </label>
              <select
                value={currentConfig.desktopCols}
                onChange={(e) => updateCurrentConfig({ desktopCols: Number(e.target.value) as 1 | 2 | 3 | 4 | 5 })}
                className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] cursor-pointer"
              >
                <option value={1}>1 Column (Single Flow)</option>
                <option value={2}>2 Columns (Comfortable)</option>
                <option value={3}>3 Columns (Standard)</option>
                <option value={4}>4 Columns (Dense)</option>
                <option value={5}>5 Columns (Panoramic)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-[var(--text-secondary)]">
                Vertical Items / Page:
              </label>
              <select
                value={currentConfig.desktopItems}
                onChange={(e) => updateCurrentConfig({ desktopItems: Number(e.target.value) })}
                className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-black text-[#168653] dark:text-[#00F5A0] cursor-pointer"
              >
                {[12, 16, 20, 24, 32, 48].map((n) => (
                  <option key={n} value={n}>{n} items per page</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Global Card Orientation & Table Limit */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs">
        <div>
          <label className="block font-bold text-[var(--text-primary)] mb-1">
            Card Alignment Orientation (அச்சு வடிவம்)
          </label>
          <select
            value={currentConfig.cardOrientation}
            onChange={(e) => updateCurrentConfig({ cardOrientation: e.target.value as "vertical" | "horizontal" })}
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] font-bold text-[var(--text-primary)] cursor-pointer"
          >
            <option value="vertical">Vertical Portrait (Image on Top, Details Below)</option>
            <option value="horizontal">Horizontal Row (Image on Left, Details on Right)</option>
          </select>
        </div>

        <div>
          <label className="block font-bold text-[var(--text-primary)] mb-1">
            Table / List Mode Rows Per Page
          </label>
          <select
            value={currentConfig.listRows}
            onChange={(e) => updateCurrentConfig({ listRows: Number(e.target.value) })}
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] font-bold text-[var(--text-primary)] cursor-pointer"
          >
            {[10, 15, 20, 25, 50, 100].map((n) => (
              <option key={n} value={n}>{n} rows per page</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block font-bold text-[var(--text-primary)] mb-1">
            Default Landing View Mode
          </label>
          <select
            value={currentConfig.defaultViewMode}
            onChange={(e) => updateCurrentConfig({ defaultViewMode: e.target.value as "grid" | "list" })}
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] font-bold text-[var(--text-primary)] cursor-pointer"
          >
            <option value="grid">Grid View with Images</option>
            <option value="list">Detailed Table View</option>
          </select>
        </div>
      </div>

      {/* 4. Live Visual Layout Preview */}
      <div className="p-4 rounded-2xl bg-[var(--surface-muted)] border border-[var(--border)] space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-[#168653] dark:text-[#00F5A0]" />
            <span className="text-xs font-bold text-[var(--text-primary)]">
              Interactive Layout Preview (நேரலை மாதிரி தோற்றம்)
            </span>
          </div>

          <div className="flex items-center gap-1 bg-[var(--surface)] p-1 rounded-xl border border-[var(--border)]">
            {(["mobile", "tablet", "laptop", "desktop"] as const).map((sc) => (
              <button
                key={sc}
                type="button"
                onClick={() => setPreviewScreen(sc)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold capitalize transition-all cursor-pointer ${
                  previewScreen === sc
                    ? "bg-[#168653] text-white shadow-2xs"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {sc}
              </button>
            ))}
          </div>
        </div>

        {/* Mock Simulated Cards Grid */}
        <div className={`grid ${getPreviewColsClass()} gap-3 pt-2`}>
          {Array.from({ length: getPreviewItemsCount() }, (_, i) => (
            <div
              key={i}
              className={`p-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] shadow-2xs text-xs space-y-2 ${
                currentConfig.cardOrientation === "horizontal" ? "flex items-center gap-3 space-y-0" : ""
              }`}
            >
              <div
                className={`rounded-lg bg-gradient-to-br from-[#168653]/30 to-[#00F5A0]/20 flex items-center justify-center font-bold text-[#168653] dark:text-[#00F5A0] shrink-0 ${
                  currentConfig.cardOrientation === "horizontal" ? "w-14 h-14" : "w-full h-20"
                }`}
              >
                🌾 Item #{i + 1}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-extrabold text-[var(--text-primary)] truncate">Sample Commodity</div>
                <div className="text-[10px] text-[var(--text-secondary)] truncate">₹2,450/qtl &bull; APMC Market</div>
                <div className="text-[9px] font-bold text-[#168653] dark:text-[#00F5A0] mt-1">Arrivals: 45 Tonnes</div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-[10px] text-[var(--text-secondary)] text-right">
          Previewing <strong>{getPreviewItemsCount()}</strong> simulated cards in <strong>{getPreviewColsClass().split(" ")[0]}</strong> format on {previewScreen}.
        </div>
      </div>

      {/* 5. Save & Reset Actions */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-[var(--border)]">
        <button
          type="button"
          onClick={handleResetDefaults}
          className="w-full sm:w-auto px-4 py-2 rounded-xl border border-[var(--border)] text-xs font-bold text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset {pageMeta.nameEn.split(" ")[0]} to Factory Defaults</span>
        </button>

        <button
          type="button"
          onClick={handleSave}
          className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#168653] hover:bg-[#123B2A] text-white text-xs font-bold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
        >
          <Save className="w-4 h-4" />
          <span>Save Page Limits &amp; Alignment</span>
        </button>
      </div>
    </div>
  );
};
