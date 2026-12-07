"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AdminControlCenterHeader } from "@/components/admin/AdminControlCenterHeader";
import { useAuth } from "@/lib/auth-context";
import { useI18n } from "@/lib/i18n";
import { apiRequest } from "@/lib/api-client";
import {
  BotMessageSquare,
  ShieldCheck,
  ShieldAlert,
  Sliders,
  Save,
  CheckCircle2,
  AlertTriangle,
  Activity,
  Languages,
  Mic,
  Volume2,
  Cpu,
  RefreshCw,
  Sparkles,
  Layers,
  ArrowRight,
  BookOpen,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Server,
  Cloud,
  Check,
  X,
  FileText,
  Upload,
  AlertCircle
} from "lucide-react";

interface AssistantConfig {
  llm_provider: "gemini" | "local_llm";
  gemini_api_key?: string;
  gemini_api_key_masked?: string;
  gemini_model: string;
  local_llm_url: string;
  local_llm_model: string;
  enable_offline_fallback: boolean;
  system_prompt: string;
  default_language: string;
  voice_female_profile: string;
  voice_male_profile: string;
  temperature: number;
  max_tokens: number;
  enable_neural_tts: boolean;
  enable_cv_disease_engine: boolean;
  rag_enabled: boolean;
  rag_chunk_size: number;
  rag_top_k: number;
}

interface RAGDocument {
  id: string;
  title: string;
  category: string;
  chunksCount: number;
  fileSizeKb: number;
  embeddingModel: string;
  source: string;
  status: string;
  lastIndexed: string;
  sampleChunk?: string;
}

export default function AdminAssistantPage() {
  const { user } = useAuth();
  const { language } = useI18n();

  const [config, setConfig] = useState<AssistantConfig>({
    llm_provider: "gemini",
    gemini_api_key: "",
    gemini_model: "gemini-1.5-flash",
    local_llm_url: "http://localhost:11434",
    local_llm_model: "qwen3:8b",
    enable_offline_fallback: true,
    system_prompt: "You are AgroAI Assistant, an agronomical copilot calibrated for Indian and Tamil Nadu farmers. Provide verified TNAU and ICAR agronomic guidance.",
    default_language: "ta",
    voice_female_profile: "ta-IN-PallaviNeural",
    voice_male_profile: "ta-IN-ValluvarNeural",
    temperature: 0.3,
    max_tokens: 768,
    enable_neural_tts: true,
    enable_cv_disease_engine: true,
    rag_enabled: true,
    rag_chunk_size: 512,
    rag_top_k: 4,
  });

  const [ragDocs, setRagDocs] = useState<RAGDocument[]>([]);
  const [ollamaModels, setOllamaModels] = useState<string[]>([]);
  const [loadingOllamaModels, setLoadingOllamaModels] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);
  const [testingProvider, setTestingProvider] = useState<string | null>(null);
  const [providerTestResult, setProviderTestResult] = useState<any>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Ingest Document Modal
  const [showIngestModal, setShowIngestModal] = useState(false);
  const [docTitle, setDocTitle] = useState("");
  const [docCategory, setDocCategory] = useState("Agronomy");
  const [docSource, setDocSource] = useState("Tamil Nadu Agricultural University");
  const [docContent, setDocContent] = useState("");
  const [isIngesting, setIsIngesting] = useState(false);

  // Test prompt sandbox
  const [testQuery, setTestQuery] = useState("நெல் குலை நோய் வராமல் தடுக்க என்ன உரம் இட வேண்டும்?");
  const [testResult, setTestResult] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    loadAssistantAdminData();
  }, []);

  const fetchOllamaModels = async (customUrl?: string) => {
    setLoadingOllamaModels(true);
    try {
      const targetUrl = customUrl || config.local_llm_url || "http://localhost:11434";
      const res = await apiRequest<any>(`/admin/assistant/ollama-models?url=${encodeURIComponent(targetUrl)}`);
      if (res && Array.isArray(res.models) && res.models.length > 0) {
        setOllamaModels(res.models);
        if (!config.local_llm_model || !res.models.includes(config.local_llm_model)) {
          setConfig((prev) => ({ ...prev, local_llm_model: res.models[0] }));
        }
      }
    } catch (e) {
      console.warn("Could not query Ollama models", e);
    } finally {
      setLoadingOllamaModels(false);
    }
  };

  const loadAssistantAdminData = async () => {
    setLoading(true);
    try {
      const [cfg, ragRes] = await Promise.all([
        apiRequest<any>("/admin/assistant/config"),
        apiRequest<any>("/admin/rag/documents").catch(() => ({ documents: [] })),
      ]);
      setConfig({
        ...cfg,
        enable_offline_fallback: cfg.enable_offline_fallback !== false,
      });
      setRagDocs(ragRes.documents || []);
      fetchOllamaModels(cfg.local_llm_url || "http://localhost:11434");
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to load assistant admin settings");
    } finally {
      setLoading(false);
    }
  };

  const handleTestProvider = async (targetProvider: "gemini" | "ollama") => {
    setTestingProvider(targetProvider);
    setProviderTestResult(null);
    try {
      const res = await apiRequest<any>("/admin/assistant/test-provider", {
        method: "POST",
        body: JSON.stringify({
          provider: targetProvider,
          gemini_api_key: config.gemini_api_key,
          gemini_model: config.gemini_model,
          ollama_url: config.local_llm_url,
          ollama_model: config.local_llm_model,
        }),
      });
      setProviderTestResult(res);
      if (targetProvider === "ollama" && res.installed_models) {
        setOllamaModels(res.installed_models);
      }
    } catch (err: any) {
      setProviderTestResult({
        success: false,
        status: "FAILED",
        message: err.message || "Connection test failed",
      });
    } finally {
      setTestingProvider(null);
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const res = await apiRequest<any>("/admin/assistant/config", {
        method: "PUT",
        body: JSON.stringify(config),
      });
      setConfig(res.config);
      setSuccessMsg(res.message || "AI Assistant & LLM provider configuration successfully saved and deployed!");
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to update AI Assistant configuration");
    } finally {
      setSaving(false);
    }
  };

  const handleIngestDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle.trim()) return;

    setIsIngesting(true);
    try {
      const res = await apiRequest<any>("/admin/rag/documents/upload", {
        method: "POST",
        body: JSON.stringify({
          title: docTitle,
          category: docCategory,
          source: docSource,
          content: docContent,
        }),
      });
      setSuccessMsg(res.message);
      setShowIngestModal(false);
      setDocTitle("");
      setDocContent("");
      await loadAssistantAdminData();
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      alert(err.message || "Failed to ingest document");
    } finally {
      setIsIngesting(false);
    }
  };

  const handleDeleteDocument = async (id: string) => {
    if (!confirm("Are you sure you want to purge this document vectors from the RAG index?")) return;
    try {
      await apiRequest(`/admin/rag/documents/${id}`, { method: "DELETE" });
      setRagDocs((prev) => prev.filter((d) => d.id !== id));
      setSuccessMsg("Document removed from RAG corpus.");
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      alert("Failed to delete document: " + err.message);
    }
  };

  const handleTestInference = async () => {
    if (!testQuery.trim()) return;
    setTesting(true);
    setTestResult(null);

    try {
      const resp = await apiRequest<{ answer: string }>("/assistant/chat", {
        method: "POST",
        body: JSON.stringify({
          message: testQuery,
          language: config.default_language,
        }),
      });
      setTestResult(resp.answer);
    } catch (err: any) {
      setTestResult(`Test failed: ${err.message}`);
    } finally {
      setTesting(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="py-24 text-center">
          <div className="w-10 h-10 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs font-semibold text-slate-500">Loading AI Assistant & LLM settings...</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-7xl mx-auto pb-16 font-sans">
        {/* Admin Navigation Hub */}
        <AdminControlCenterHeader activeTab="assistant" />

        {/* Header Hero Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 text-white shadow-lg border border-emerald-800/40">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 flex items-center gap-1.5">
                <BotMessageSquare className="w-3.5 h-3.5 text-emerald-300" />
                AI Guidance &amp; LLM Provider Control
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/20 border border-amber-400/30 text-amber-200">
                Admin Exclusive
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              AI Assistant, LLM &amp; RAG Architecture
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/80 mt-1 max-w-2xl leading-relaxed">
              Configure inference engine (Google Gemini Cloud API vs Local Self-Hosted LLM), manage vector RAG documents, and adjust multilingual precision.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/assistant"
              className="px-4 py-2 text-xs font-bold rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white transition-colors flex items-center gap-1.5"
            >
              <span>Open Voice AI</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {successMsg && (
          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Section 1: LLM Engine Provider Card */}
        <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[var(--surface)] border border-slate-200 dark:border-[var(--border)] shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-[var(--border)]">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Cpu className="w-4 h-4 text-emerald-600 dark:text-[#00F5A0]" />
                LLM Inference Provider &amp; API Key Management
              </h2>
              <p className="text-xs text-slate-500 dark:text-emerald-200/70 mt-0.5">
                Default: Cloud API (Google Gemini). Automatic Fallback: Local Self-Hosted Model (Ollama) when offline or no internet.
              </p>
            </div>

            {/* Provider Switch Buttons */}
            <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-[var(--surface-muted)] border border-slate-200 dark:border-[var(--border)]">
              <button
                type="button"
                onClick={() => setConfig({ ...config, llm_provider: "gemini" })}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  config.llm_provider === "gemini"
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                }`}
              >
                <Cloud className="w-3.5 h-3.5" />
                <span>Primary: Gemini Cloud</span>
              </button>

              <button
                type="button"
                onClick={() => setConfig({ ...config, llm_provider: "local_llm" })}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  config.llm_provider === "local_llm"
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                }`}
              >
                <Server className="w-3.5 h-3.5" />
                <span>Primary: Local Ollama</span>
              </button>
            </div>
          </div>

          {/* Cloud API Key Configuration (Primary: Gemini) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Cloud className="w-3.5 h-3.5 text-blue-500" />
                1. Cloud LLM Configuration (Default Online Engine)
              </span>
              <button
                type="button"
                onClick={() => handleTestProvider("gemini")}
                disabled={testingProvider === "gemini"}
                className="px-3 py-1 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 text-blue-700 dark:text-blue-300 text-xs font-bold border border-blue-500/20 flex items-center gap-1.5 cursor-pointer transition-all"
              >
                <RefreshCw className={`w-3 h-3 ${testingProvider === "gemini" ? "animate-spin" : ""}`} />
                <span>{testingProvider === "gemini" ? "Testing Cloud..." : "Test Gemini Key"}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-emerald-100 mb-1">
                  Google Gemini API Key
                </label>
                <div className="relative">
                  <input
                    type={showApiKey ? "text" : "password"}
                    value={config.gemini_api_key || ""}
                    onChange={(e) => setConfig({ ...config, gemini_api_key: e.target.value })}
                    placeholder="Enter or paste Gemini API Key (e.g. AIzaSy...)"
                    className="w-full pr-10 pl-3 py-2 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white font-mono text-xs focus:ring-2 focus:ring-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowApiKey(!showApiKey)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                  Admins can change and rotate this key. Stored securely and persists to backend.
                </p>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-emerald-100 mb-1">
                  Cloud Model Version
                </label>
                <select
                  value={config.gemini_model}
                  onChange={(e) => setConfig({ ...config, gemini_model: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white text-xs font-semibold focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="gemini-1.5-flash">gemini-1.5-flash (Fast, Low Latency • Recommended)</option>
                  <option value="gemini-1.5-pro">gemini-1.5-pro (Deep Multilingual Agronomy Reasoning)</option>
                  <option value="gemini-2.0-flash-exp">gemini-2.0-flash-exp (Next-Gen Experimental Engine)</option>
                </select>
                <p className="text-[10px] text-slate-400 mt-1">
                  Native understanding of agricultural Tamil and Indian regional agrarian contexts.
                </p>
              </div>
            </div>
          </div>

          {/* Local LLM Offline Fallback Configuration (Ollama) */}
          <div className="pt-4 border-t border-slate-100 dark:border-[var(--border)] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Server className="w-3.5 h-3.5 text-emerald-500" />
                  2. Local LLM Model Configuration (Ollama Offline Fallback)
                </span>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  When internet connection is unavailable or cloud API fails, the system automatically routes to Local Ollama.
                </p>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => fetchOllamaModels()}
                  disabled={loadingOllamaModels}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-[var(--surface-muted)] text-slate-700 dark:text-slate-300 text-xs font-bold border border-slate-200 dark:border-[var(--border)] flex items-center gap-1.5 cursor-pointer"
                  title="Rescan installed Ollama models"
                >
                  <RefreshCw className={`w-3 h-3 ${loadingOllamaModels ? "animate-spin" : ""}`} />
                  <span>Scan Models</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleTestProvider("ollama")}
                  disabled={testingProvider === "ollama"}
                  className="px-3 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-[#00F5A0] text-xs font-bold border border-emerald-500/20 flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  <RefreshCw className={`w-3 h-3 ${testingProvider === "ollama" ? "animate-spin" : ""}`} />
                  <span>{testingProvider === "ollama" ? "Testing Ollama..." : "Test Local Ollama"}</span>
                </button>
              </div>
            </div>

            {/* Offline Fallback Toggle */}
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                <div>
                  <span className="text-xs font-bold text-emerald-800 dark:text-emerald-200 block">
                    Automatic Offline Fallback: Active
                  </span>
                  <span className="text-[11px] text-emerald-700/80 dark:text-emerald-300/80">
                    If internet drops, queries automatically fall back to local Ollama ({config.local_llm_model}) with zero downtime.
                  </span>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={config.enable_offline_fallback}
                  onChange={(e) => setConfig({ ...config, enable_offline_fallback: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-10 h-5 bg-slate-300 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 dark:text-emerald-100 mb-1">
                  Local Ollama Base URL
                </label>
                <input
                  type="text"
                  value={config.local_llm_url}
                  onChange={(e) => setConfig({ ...config, local_llm_url: e.target.value })}
                  placeholder="http://localhost:11434"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white font-mono text-xs focus:ring-2 focus:ring-emerald-500"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Default local daemon port: <code className="text-emerald-600 dark:text-[#00F5A0]">http://localhost:11434</code>
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-bold text-slate-700 dark:text-emerald-100">
                    Installed Local Model (Ollama)
                  </label>
                  {ollamaModels.length > 0 && (
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-[#00F5A0]">
                      {ollamaModels.length} models detected
                    </span>
                  )}
                </div>

                {ollamaModels.length > 0 ? (
                  <select
                    value={config.local_llm_model}
                    onChange={(e) => setConfig({ ...config, local_llm_model: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white text-xs font-semibold focus:ring-2 focus:ring-emerald-500"
                  >
                    {ollamaModels.map((m) => (
                      <option key={m} value={m}>
                        {m} {m === "qwen3:8b" ? "(Recommended for Agri)" : ""}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={config.local_llm_model}
                    onChange={(e) => setConfig({ ...config, local_llm_model: e.target.value })}
                    placeholder="qwen3:8b, llama3.2, mistral..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white font-mono text-xs focus:ring-2 focus:ring-emerald-500"
                  />
                )}
                <p className="text-[10px] text-slate-400 mt-1">
                  Selected local LLM loads into memory/VRAM for offline inference when internet is unavailable.
                </p>
              </div>
            </div>
          </div>

          {/* Test Provider Handshake Result Display */}
          {providerTestResult && (
            <div
              className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2.5 animate-fade-in ${
                providerTestResult.success
                  ? "bg-emerald-500/10 text-emerald-700 dark:text-[#00F5A0] border border-emerald-500/30"
                  : "bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-500/30"
              }`}
            >
              {providerTestResult.success ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-[#00F5A0]" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
              )}
              <div className="flex-1">
                <span className="font-bold block">
                  [{providerTestResult.provider || "Handshake Test"}]: {providerTestResult.status}
                </span>
                <span className="font-normal block text-[11px] mt-0.5">
                  {providerTestResult.message} ({providerTestResult.latencyMs}ms latency)
                </span>
              </div>
            </div>
          )}

          {/* Save Configuration Action Bar */}
          <div className="pt-3 flex items-center justify-between border-t border-slate-100 dark:border-[var(--border)]">
            <span className="text-[11px] text-slate-500">
              Changes apply instantly across all farmer assistant chats and voice sessions.
            </span>

            <button
              type="button"
              onClick={handleSaveConfig}
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#123B2A] to-[#168653] hover:from-[#168653] hover:to-[#10B981] text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? "Deploying Configuration..." : "Save & Deploy LLM Settings"}</span>
            </button>
          </div>
        </div>

        {/* Section 2: Agricultural RAG Document Corpus */}
        <div className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[var(--surface)] border border-slate-200 dark:border-[var(--border)] shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-[var(--border)]">
            <div>
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-emerald-600 dark:text-[#00F5A0]" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Agricultural RAG Document Corpus &amp; pgvector
                </h2>
              </div>
              <p className="text-xs text-slate-500 dark:text-emerald-200/70 mt-0.5">
                Authoritative agronomic guidelines, crop protection manuals, and government subsidy policies indexed for grounding.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowIngestModal(true)}
              className="px-3.5 py-2 rounded-xl bg-[#168653] hover:bg-[#123B2A] text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm cursor-pointer self-start sm:self-auto"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Ingest Agronomy Document</span>
            </button>
          </div>

          {/* Document Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {ragDocs.map((doc) => (
              <div
                key={doc.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-slate-50/50 dark:bg-[var(--surface-muted)] space-y-2.5 text-xs hover:border-[#168653] transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white line-clamp-1">{doc.title}</h3>
                    <div className="text-[10px] text-slate-400 mt-0.5">{doc.source}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-[#00F5A0] shrink-0">
                    {doc.chunksCount} chunks
                  </span>
                </div>

                {doc.sampleChunk && (
                  <p className="text-[11px] text-slate-600 dark:text-emerald-200/70 bg-white dark:bg-[#101A15] p-2.5 rounded-lg border border-slate-200/60 dark:border-[var(--border)] leading-relaxed italic">
                    &quot;{doc.sampleChunk}&quot;
                  </p>
                )}

                <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-200/50 dark:border-[var(--border)]/50">
                  <span>{doc.embeddingModel} • {doc.fileSizeKb} KB</span>
                  <button
                    type="button"
                    onClick={() => handleDeleteDocument(doc.id)}
                    className="text-rose-500 hover:text-rose-600 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Purge</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 3: Hyperparameters & Interactive Prompt Sandbox */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Hyperparameters Form */}
          <form onSubmit={handleSaveConfig} className="lg:col-span-7 p-5 sm:p-6 rounded-2xl bg-white dark:bg-[var(--surface)] border border-slate-200 dark:border-[var(--border)] shadow-xs space-y-4">
            <div className="pb-3 border-b border-slate-100 dark:border-[var(--border)] flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-emerald-600 dark:text-[#00F5A0]" />
                Hyperparameters &amp; Voice Tuning
              </h2>
              <span className="text-[10px] font-semibold text-slate-400">TNAU Grounded</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-emerald-100 mb-1">
                System Instructions (Master Agronomic Grounding)
              </label>
              <textarea
                rows={3}
                value={config.system_prompt}
                onChange={(e) => setConfig({ ...config, system_prompt: e.target.value })}
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white text-xs leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-emerald-100 mb-1">
                  Default Language Strategy
                </label>
                <select
                  value={config.default_language}
                  onChange={(e) => setConfig({ ...config, default_language: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white"
                >
                  <option value="auto">Auto-Detect (Tamil / English / Thanglish)</option>
                  <option value="ta">Enforce Tamil (தமிழ்)</option>
                  <option value="en">Enforce English</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-emerald-100 mb-1">
                  Neural TTS Voice Profile
                </label>
                <select
                  value={config.voice_female_profile}
                  onChange={(e) => setConfig({ ...config, voice_female_profile: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white"
                >
                  <option value="ta-IN-PallaviNeural">ta-IN-PallaviNeural (Standard Tamil)</option>
                  <option value="en-IN-NeerjaNeural">en-IN-NeerjaNeural (Indian English)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-emerald-100 mb-1">
                  Temperature ({config.temperature})
                </label>
                <input
                  type="range"
                  min="0.0"
                  max="1.0"
                  step="0.05"
                  value={config.temperature}
                  onChange={(e) => setConfig({ ...config, temperature: parseFloat(e.target.value) })}
                  className="w-full accent-emerald-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-emerald-100 mb-1">
                  Max Output Tokens
                </label>
                <input
                  type="number"
                  min="128"
                  max="2048"
                  step="64"
                  value={config.max_tokens}
                  onChange={(e) => setConfig({ ...config, max_tokens: parseInt(e.target.value, 10) })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white text-xs"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-[var(--border)] flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-md shadow-emerald-950/30 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>Save &amp; Deploy AI Config</span>
              </button>
            </div>
          </form>

          {/* Live Prompt Sandbox */}
          <div className="lg:col-span-5 p-5 sm:p-6 rounded-2xl bg-white dark:bg-[var(--surface)] border border-slate-200 dark:border-[var(--border)] shadow-xs space-y-4">
            <div className="pb-3 border-b border-slate-100 dark:border-[var(--border)]">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-600 dark:text-[#00F5A0]" />
                Live RAG Inference Sandbox
              </h3>
              <p className="text-xs text-slate-500 dark:text-emerald-200/70 mt-0.5">
                Simulate farmer queries using the active provider ({config.llm_provider === "gemini" ? "Gemini Cloud API" : "Local Ollama"}).
              </p>
            </div>

            <div className="space-y-3">
              <input
                type="text"
                value={testQuery}
                onChange={(e) => setTestQuery(e.target.value)}
                placeholder="Ask agronomical query in Tamil or English..."
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-[var(--border)] bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white"
              />

              <button
                type="button"
                onClick={handleTestInference}
                disabled={testing}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white/10 dark:hover:bg-white/15 text-white text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {testing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-[#00F5A0]" />}
                <span>Run Grounded Test</span>
              </button>

              {testResult && (
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[var(--surface-muted)] border border-slate-200 dark:border-[var(--border)] text-xs text-slate-800 dark:text-emerald-100 whitespace-pre-wrap leading-relaxed max-h-56 overflow-y-auto">
                  {testResult}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Modal: Ingest Agronomy Document */}
        {showIngestModal && (
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
            <div className="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-2xl max-w-lg w-full p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[var(--border)]">
                <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Upload className="w-4 h-4 text-[#00F5A0]" />
                  Ingest RAG Document into pgvector
                </h3>
                <button
                  onClick={() => setShowIngestModal(false)}
                  className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-[var(--surface-muted)] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleIngestDocument} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-emerald-100 mb-1">
                    Document Title
                  </label>
                  <input
                    type="text"
                    required
                    value={docTitle}
                    onChange={(e) => setDocTitle(e.target.value)}
                    placeholder="e.g. TNAU Pulses & Oilseeds Advisory 2026"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white font-medium"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-emerald-100 mb-1">
                      Category
                    </label>
                    <select
                      value={docCategory}
                      onChange={(e) => setDocCategory(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white"
                    >
                      <option value="Agronomy">Agronomy</option>
                      <option value="Crop Protection">Crop Protection</option>
                      <option value="Soil & Nutrients">Soil &amp; Nutrients</option>
                      <option value="Water Management">Water Management</option>
                      <option value="Government Schemes">Government Schemes</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 dark:text-emerald-100 mb-1">
                      Institutional Source
                    </label>
                    <input
                      type="text"
                      value={docSource}
                      onChange={(e) => setDocSource(e.target.value)}
                      placeholder="e.g. TNAU Coimbatore"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 dark:text-emerald-100 mb-1">
                    Document Content / Advisory Text
                  </label>
                  <textarea
                    rows={5}
                    required
                    value={docContent}
                    onChange={(e) => setDocContent(e.target.value)}
                    placeholder="Paste agricultural research paper, crop advisory guidelines, or government scheme SOP text..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white font-medium resize-none leading-relaxed"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">
                    Text will be chunked into 512-token segments with semantic embeddings created automatically.
                  </p>
                </div>

                <div className="pt-2 flex justify-end gap-2 border-t border-slate-100 dark:border-[var(--border)]">
                  <button
                    type="button"
                    onClick={() => setShowIngestModal(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[var(--border)] font-semibold text-slate-600 dark:text-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isIngesting}
                    className="px-4 py-2 rounded-xl bg-[#168653] hover:bg-[#123B2A] text-white font-bold shadow-md cursor-pointer disabled:opacity-50"
                  >
                    {isIngesting ? "Chunking & Indexing..." : "Ingest Document"}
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
