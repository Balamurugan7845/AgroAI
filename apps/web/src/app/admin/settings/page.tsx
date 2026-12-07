"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AdminControlCenterHeader } from "@/components/admin/AdminControlCenterHeader";
import { PageDensitySettingsSection } from "@/components/admin/PageDensitySettingsSection";
import { apiRequest } from "@/lib/api-client";
import {
  Settings,
  ShieldCheck,
  Database,
  CloudSun,
  TrendingUp,
  Cpu,
  Save,
  CheckCircle2,
  RefreshCw,
  Server,
  Globe,
  BotMessageSquare,
  Key,
  Cloud,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";

export default function AdminSettingsPage() {
  const [isSaved, setIsSaved] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);
  const [geminiApiKey, setGeminiApiKey] = useState("");
  const [geminiModel, setGeminiModel] = useState("gemini-1.5-flash");
  const [llmProvider, setLlmProvider] = useState("gemini");
  const [ollamaUrl, setOllamaUrl] = useState("http://localhost:11434");
  const [ollamaModel, setOllamaModel] = useState("qwen3:8b");
  const [offlineFallback, setOfflineFallback] = useState(true);

  useEffect(() => {
    apiRequest<any>("/admin/assistant/config")
      .then((cfg) => {
        if (cfg) {
          setGeminiApiKey(cfg.gemini_api_key || "");
          setGeminiModel(cfg.gemini_model || "gemini-1.5-flash");
          setLlmProvider(cfg.llm_provider || "gemini");
          setOllamaUrl(cfg.local_llm_url || "http://localhost:11434");
          setOllamaModel(cfg.local_llm_model || "qwen3:8b");
          setOfflineFallback(cfg.enable_offline_fallback !== false);
        }
      })
      .catch((e) => console.warn("Failed to load settings LLM config", e));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest("/admin/assistant/config", {
        method: "PUT",
        body: JSON.stringify({
          gemini_api_key: geminiApiKey,
          gemini_model: geminiModel,
          llm_provider: llmProvider,
          local_llm_url: ollamaUrl,
          local_llm_model: ollamaModel,
          enable_offline_fallback: offlineFallback,
        }),
      });
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3500);
    } catch (e) {
      console.error("Save config error", e);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-6xl w-full mx-auto pb-16">
        {/* Admin Navigation Hub */}
        <AdminControlCenterHeader activeTab="settings" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#168653]/10 text-[#168653] dark:text-[#86B94A] text-xs font-semibold mb-1">
              <Settings className="w-3.5 h-3.5" />
              Platform Architecture &amp; Governance
            </div>
            <h1 className="text-2xl font-black text-[var(--text-primary)]">
              Enterprise System Settings &amp; Integrations
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Configure external government API adapters, ML inference service connectivity, and database synchronization.
            </p>
          </div>

          {/* Quick Anchor Navigation Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <a
              href="#density-settings"
              className="px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-[#168653] dark:text-[#00F5A0] border border-emerald-500/30 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <span>📐 Page Limits &amp; Alignment</span>
            </a>
            <a
              href="#llm-settings"
              className="px-3 py-1.5 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border)] text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <span>🤖 AI &amp; LLM Provider</span>
            </a>
            <a
              href="#service-settings"
              className="px-3 py-1.5 rounded-xl bg-[var(--surface)] hover:bg-[var(--surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border)] text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <span>🌐 External Feeds</span>
            </a>
          </div>
        </div>

        {isSaved && (
          <div className="p-3.5 rounded-xl bg-green-500/10 border border-green-500/30 text-green-700 dark:text-green-300 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#168653]" />
            System integration configurations successfully updated.
          </div>
        )}

        {/* Page Density & Screen Alignment Settings for Individual Pages */}
        <div id="density-settings" className="scroll-mt-20">
          <PageDensitySettingsSection />
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          {/* AI & LLM Inference Engine & API Keys Card */}
          <div id="llm-settings" className="scroll-mt-20 bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[var(--border)]">
              <div>
                <h2 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
                  <BotMessageSquare className="w-4 h-4 text-[#168653]" />
                  AI &amp; LLM Provider Configuration
                </h2>
                <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                  Admin-managed Google Gemini Cloud API Key with automatic offline fallback to Local Ollama.
                </p>
              </div>

              <Link
                href="/admin/assistant"
                className="text-xs font-bold text-[#168653] dark:text-[#34D399] hover:underline flex items-center gap-1 self-start sm:self-auto"
              >
                <span>Voice AI Maintainer &amp; RAG</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-[var(--text-primary)] mb-1">
                  Primary Inference Provider
                </label>
                <select
                  value={llmProvider}
                  onChange={(e) => setLlmProvider(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--background)] font-semibold text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#168653]"
                >
                  <option value="gemini">Google Gemini Cloud (Recommended • Fast &amp; Multilingual)</option>
                  <option value="ollama">Local Ollama LLM (100% Offline • No Internet)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[var(--text-primary)] mb-1">
                  Gemini API Key
                </label>
                <div className="relative">
                  <input
                    type={showApiKey ? "text" : "password"}
                    value={geminiApiKey}
                    onChange={(e) => setGeminiApiKey(e.target.value)}
                    placeholder="Enter or paste Gemini API Key"
                    className="w-full pr-10 pl-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--background)] font-mono focus:outline-none focus:ring-2 focus:ring-[#168653]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowApiKey(!showApiKey)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[var(--text-primary)] mb-1">
                  Local Ollama URL (Offline Fallback)
                </label>
                <input
                  type="text"
                  value={ollamaUrl}
                  onChange={(e) => setOllamaUrl(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--background)] font-mono focus:outline-none focus:ring-2 focus:ring-[#168653]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[var(--text-primary)] mb-1">
                  Local Ollama Model
                </label>
                <input
                  type="text"
                  value={ollamaModel}
                  onChange={(e) => setOllamaModel(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--background)] font-mono focus:outline-none focus:ring-2 focus:ring-[#168653]"
                />
              </div>
            </div>

            {/* Offline Fallback Banner */}
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#168653] animate-pulse shrink-0" />
                <span className="font-semibold text-emerald-900 dark:text-emerald-200">
                  Automatic Offline Fallback: If internet connection drops, assistant seamlessly switches to {ollamaModel} with no downtime.
                </span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0 ml-3">
                <input
                  type="checkbox"
                  checked={offlineFallback}
                  onChange={(e) => setOfflineFallback(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#168653]"></div>
              </label>
            </div>
          </div>

          {/* Service Endpoints */}
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
              <Server className="w-4 h-4 text-[#168653]" />
              Core Microservice Endpoints
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-[var(--text-secondary)] mb-1">
                  Express API Backend URL
                </label>
                <input
                  type="text"
                  defaultValue="http://localhost:5000/api/v1"
                  className="w-full px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--background)] font-mono focus:outline-none focus:ring-2 focus:ring-[#168653]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[var(--text-secondary)] mb-1">
                  AgroAI ML Inference Engine (Unified TypeScript Stack)
                </label>
                <input
                  type="text"
                  defaultValue="In-Process (http://localhost:5000/api/v1/predictions)"
                  readOnly
                  className="w-full px-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--background)] font-mono focus:outline-none focus:ring-2 focus:ring-[#168653] opacity-80"
                />
              </div>
            </div>
          </div>

          {/* External Integrations */}
          <div id="service-settings" className="scroll-mt-20 bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#168653]" />
              Government & External Integration Adapters
            </h2>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--border)] flex items-center justify-between">
                <div>
                  <div className="font-bold text-[var(--text-primary)]">
                    AGMARKNET / data.gov.in Mandi Price Synchronization
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                    Syncs daily wholesale mandi commodity prices across 32 Tamil Nadu APMC markets.
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-green-500/15 text-green-700 dark:text-green-300 font-extrabold text-[10px]">
                  ENABLED (ACTIVE)
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--border)] flex items-center justify-between">
                <div>
                  <div className="font-bold text-[var(--text-primary)]">
                    Open-Meteo & IMD Agro-Meteorological Weather Feed
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                    Live hourly ET₀ evapotranspiration and regional convective storm alerts.
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-green-500/15 text-green-700 dark:text-green-300 font-extrabold text-[10px]">
                  CONNECTED
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-[var(--background)] border border-[var(--border)] flex items-center justify-between">
                <div>
                  <div className="font-bold text-[var(--text-primary)]">
                    ESA Copernicus Sentinel-2 Multi-Spectral Imagery
                  </div>
                  <div className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                    Automated 10m NDVI canopy vigor indexing every 5 days.
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-green-500/15 text-green-700 dark:text-green-300 font-extrabold text-[10px]">
                  CONNECTED
                </span>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#168653] hover:bg-[#123B2A] text-white text-xs font-bold shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Save System Configurations
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}

