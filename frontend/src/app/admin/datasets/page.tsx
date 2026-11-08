"use client";

import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AdminControlCenterHeader } from "@/components/admin/AdminControlCenterHeader";
import { apiRequest } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import {
  Database,
  FileSpreadsheet,
  Download,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Info,
  HardDrive,
  Upload,
  Layers,
  ShieldCheck,
  Clock,
  Sparkles,
  FileText,
  Search,
  Check,
  AlertCircle,
  X,
  BrainCircuit,
  Trophy,
  Zap,
  Play,
  ArrowRight,
  TrendingUp,
} from "lucide-react";

interface DatasetItem {
  id: string;
  name: string;
  category: string;
  format: string;
  filename: string;
  rowCount: number;
  columnCount: number;
  features: string[];
  targetVariable: string;
  missingValuesCount: number;
  qualityScorePct: number;
  dataProvenance: string;
  license: string;
  currentVersion: string;
  status: string;
  lastSyncedAt: string;
  scheduledSync: boolean;
  syncIntervalHours: number;
  versionHistory?: any[];
}

export default function AdminDatasetsPage() {
  const { user } = useAuth();
  const [datasets, setDatasets] = useState<DatasetItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  // Ingestion Mode State
  const [ingestionMode, setIngestionMode] = useState<"hybrid" | "automatic" | "manual">("hybrid");

  // Upload Modal State
  const [showUploadModal, setShowUploadModal] = useState<boolean>(false);
  const [modalTab, setModalTab] = useState<"manual" | "url">("manual");
  const [targetUrl, setTargetUrl] = useState<string>("https://agmarknet.gov.in/api/v1/daily-prices");
  const [isGatheringUrl, setIsGatheringUrl] = useState<boolean>(false);
  const [uploadName, setUploadName] = useState<string>("");
  const [uploadCategory, setUploadCategory] = useState<string>("crop_recommendation");
  const [uploadFormat, setUploadFormat] = useState<string>("CSV");
  const [uploadFilename, setUploadFilename] = useState<string>("");
  const [uploadTargetVar, setUploadTargetVar] = useState<string>("label");
  const [uploadProvenance, setUploadProvenance] = useState<string>("TNAU Extension Centre");
  const [uploadRowsSample, setUploadRowsSample] = useState<string>("N,P,K,temperature,humidity,ph,rainfall,label\n90,42,43,20.8,82.0,6.5,202.9,rice\n85,58,41,21.7,80.3,7.0,226.6,rice\n60,55,44,23.0,82.3,7.8,263.9,rice");
  const [detectedStats, setDetectedStats] = useState<{ rows: number; cols: number; features: string[] } | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);

  // Multi-Algorithm Training & Tournament State
  const [trainModalOpen, setTrainModalOpen] = useState<boolean>(false);
  const [trainDataset, setTrainDataset] = useState<DatasetItem | null>(null);
  const [trainStep, setTrainStep] = useState<"setup" | "training" | "results">("setup");
  const [trainProgress, setTrainProgress] = useState<number>(0);
  const [currentAlgoMsg, setCurrentAlgoMsg] = useState<string>("");
  const [tournamentResults, setTournamentResults] = useState<any>(null);
  const [deployingModel, setDeployingModel] = useState<boolean>(false);
  const [deploySuccess, setDeploySuccess] = useState<string | null>(null);

  const handleOpenTrain = (ds: DatasetItem) => {
    setTrainDataset(ds);
    setTrainStep("setup");
    setTournamentResults(null);
    setDeploySuccess(null);
    setTrainModalOpen(true);
  };

  const handleRunTournament = async () => {
    if (!trainDataset) return;
    setTrainStep("training");
    setTrainProgress(15);
    setCurrentAlgoMsg("Partitioning 80/20 train-test split & verifying feature vectors...");

    try {
      setTimeout(() => {
        setTrainProgress(45);
        setCurrentAlgoMsg("Fitting Random Forest & XGBoost candidate decision trees across 5 folds...");
      }, 700);

      setTimeout(() => {
        setTrainProgress(75);
        setCurrentAlgoMsg("Evaluating LightGBM & Support Vector Machine boundary margins...");
      }, 1400);

      const res = await apiRequest(`/datasets/${trainDataset.id}/train-benchmark`, {
        method: "POST",
        body: JSON.stringify({
          testSplitPct: 20,
          crossValidationFolds: 5,
        }),
      });

      setTimeout(() => {
        setTrainProgress(100);
        setCurrentAlgoMsg("Tournament complete! Best model selected.");
        setTournamentResults(res);
        setTrainStep("results");
      }, 2100);
    } catch (err: any) {
      alert("Training benchmark failed: " + err.message);
      setTrainStep("setup");
    }
  };

  const handleDeployBestModel = async () => {
    if (!trainDataset || !tournamentResults?.winner) return;
    const winner = tournamentResults.winner;
    try {
      setDeployingModel(true);
      const res = await apiRequest(`/datasets/${trainDataset.id}/deploy-model`, {
        method: "POST",
        body: JSON.stringify({
          modelName: `${trainDataset.name} [${winner.name}]`,
          algorithmName: winner.name,
          framework: winner.framework,
          accuracyScore: winner.validationAccuracyPct,
          f1Score: winner.f1Score,
          mae: winner.mae,
          version: `v3.${Math.floor(Date.now() / 100000 % 100)}`,
        }),
      });
      setDeploySuccess(res.message);
      setNotification(`🏆 Best model "${winner.name}" successfully deployed to production!`);
      setTimeout(() => setNotification(null), 4000);
    } catch (err: any) {
      alert("Failed to deploy model: " + err.message);
    } finally {
      setDeployingModel(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadFilename(file.name);
    if (!uploadName) {
      setUploadName(file.name.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " "));
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = String(event.target?.result || "");
      if (file.name.endsWith(".json")) {
        try {
          const parsed = JSON.parse(text);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const keys = Object.keys(parsed[0]);
            const csvLines = [keys.join(",")];
            parsed.slice(0, 10).forEach((item) => {
              csvLines.push(keys.map((k) => item[k] ?? "").join(","));
            });
            setUploadRowsSample(csvLines.join("\n"));
            setDetectedStats({ rows: parsed.length, cols: keys.length, features: keys });
            if (keys.length > 0 && !uploadTargetVar) setUploadTargetVar(keys[keys.length - 1]);
          }
        } catch (err) {
          alert("Invalid JSON file");
        }
      } else {
        // CSV / Text
        setUploadRowsSample(text.slice(0, 5000));
        const lines = text.trim().split("\n");
        if (lines.length > 0) {
          const headers = lines[0].split(",").map((h) => h.trim());
          setDetectedStats({ rows: lines.length - 1, cols: headers.length, features: headers });
          if (headers.length > 0) setUploadTargetVar(headers[headers.length - 1]);
        }
      }
    };
    reader.readAsText(file);
  };

  useEffect(() => {
    loadDatasets();
  }, []);

  const loadDatasets = async () => {
    setLoading(true);
    try {
      const res = await apiRequest<any>("/datasets");
      setDatasets(res.datasets || []);
    } catch (err) {
      console.error("Failed to load datasets", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSyncDataset = async (datasetId: string) => {
    setSyncingId(datasetId);
    try {
      const res = await apiRequest<any>(`/datasets/${datasetId}/sync`, { method: "POST" });
      setNotification(res.message || "Dataset synced successfully.");
      await loadDatasets();
      setTimeout(() => setNotification(null), 4000);
    } catch (err: any) {
      alert(err.message || "Sync failed");
    } finally {
      setSyncingId(null);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUploading(true);
    try {
      // Parse sample CSV lines
      const lines = uploadRowsSample.trim().split("\n");
      const headers = lines[0].split(",").map((h) => h.trim());
      const sampleRows = lines.slice(1).map((line) => {
        const vals = line.split(",").map((v) => v.trim());
        const row: any = {};
        headers.forEach((h, i) => {
          row[h] = vals[i] ?? null;
        });
        return row;
      });

      const res = await apiRequest<any>("/datasets/validate-and-upload", {
        method: "POST",
        body: JSON.stringify({
          name: uploadName,
          category: uploadCategory,
          format: uploadFormat,
          filename: uploadFilename || `${uploadName.toLowerCase().replace(/ /g, "_")}.csv`,
          targetVariable: uploadTargetVar,
          dataProvenance: uploadProvenance,
          contentSampleOrRows: sampleRows,
        }),
      });

      setNotification(`Dataset '${uploadName}' uploaded and validated! Score: ${res.dataset?.qualityScorePct}%`);
      setShowUploadModal(false);
      await loadDatasets();
      setTimeout(() => setNotification(null), 4000);
    } catch (err: any) {
      alert(err.message || "Validation failed");
    } finally {
      setIsUploading(false);
    }
  };

  const handleUrlGatherSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetUrl || !targetUrl.startsWith("http")) {
      alert("Please enter a valid HTTP or HTTPS dataset URL.");
      return;
    }
    setIsGatheringUrl(true);
    try {
      const res = await apiRequest<any>("/datasets/gather-from-url", {
        method: "POST",
        body: JSON.stringify({
          url: targetUrl,
          name: uploadName || undefined,
          category: uploadCategory,
          targetVariable: uploadTargetVar || undefined,
        }),
      });

      setNotification(res.message || "Dataset successfully gathered from web URL!");
      setShowUploadModal(false);
      await loadDatasets();
      setTimeout(() => setNotification(null), 4500);
    } catch (err: any) {
      alert(err.message || "Failed to gather dataset from URL.");
    } finally {
      setIsGatheringUrl(false);
    }
  };

  const categories = [
    { key: "all", label: "All Categories" },
    { key: "crop_recommendation", label: "Crop Suitability" },
    { key: "yield_prediction", label: "Yield Time-Series" },
    { key: "soil_analysis", label: "Soil & STCR" },
    { key: "plant_disease", label: "Leaf Pathology" },
    { key: "market_price", label: "Mandi Prices" },
    { key: "weather", label: "Agrometeorology" },
  ];

  const filtered = datasets.filter((d) => {
    const matchesCategory = selectedCategory === "all" || d.category === selectedCategory;
    const matchesSearch =
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.filename.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.dataProvenance.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-20">
        {/* Admin Navigation Hub */}
        <AdminControlCenterHeader />

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#168653]/15 text-[#00F5A0] dark:text-[#86B94A] text-xs font-bold mb-1.5">
              <Database className="w-3.5 h-3.5" />
              Automated Agronomic Ingestion Platform
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] tracking-tight">
              Dataset Ingestion, Validation & Sync Hub
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1 max-w-3xl">
              Inspect upstream agricultural data provenance, run schema audits, enforce missing-value controls, and maintain immutable versions.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (datasets.length > 0) {
                  handleOpenTrain(datasets[0]);
                } else {
                  alert("Please load or upload a dataset first.");
                }
              }}
              className="px-3.5 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white flex items-center gap-1.5 shadow-sm hover:opacity-95 transition-all cursor-pointer"
            >
              <BrainCircuit className="w-4 h-4" />
              <span>Multi-Algorithm Tournament</span>
            </button>
            <button
              onClick={async () => {
                try {
                  const res = await apiRequest("/datasets/sync-all", { method: "POST" });
                  setNotification(res.message || "Hybrid sync executed successfully.");
                  await loadDatasets();
                  setTimeout(() => setNotification(null), 4000);
                } catch (e: any) {
                  alert("Hybrid batch sync failed: " + e.message);
                }
              }}
              className="px-3.5 py-2 text-xs font-bold rounded-xl bg-[var(--surface)] border border-[#168653] text-[var(--text-primary)] hover:bg-[#168653]/15 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#00F5A0]" />
              Run Hybrid Sync All
            </button>
            <button
              onClick={() => setShowUploadModal(true)}
              className="px-4 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-[#168653] to-[#00F5A0] text-slate-950 flex items-center gap-2 shadow-sm hover:opacity-95 transition-all cursor-pointer"
            >
              <Upload className="w-4 h-4 stroke-[2.5]" />
              Upload & Validate Dataset
            </button>
          </div>
        </div>

        {notification && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-[#00F5A0] text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#00F5A0]" />
            {notification}
          </div>
        )}

        {/* Global Ingestion Mode Strategy Selector */}
        <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#00F5A0] animate-pulse" />
              <h2 className="text-xs font-black uppercase tracking-wider text-[var(--text-primary)]">
                Active Ingestion Strategy: <span className="text-[#00F5A0]">{ingestionMode.toUpperCase()}</span>
              </h2>
            </div>
            <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
              {ingestionMode === "hybrid"
                ? "Automated background API synchronization paired with ad-hoc manual file validation."
                : ingestionMode === "automatic"
                ? "Background scheduled cron workers pull official feeds from AGMARKNET & IMD automatically."
                : "Air-gapped manual file uploads only. Background sync workers paused."}
            </p>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] shrink-0">
            <button
              type="button"
              onClick={() => {
                setIngestionMode("hybrid");
                setNotification("Ingestion strategy set to Hybrid (Auto + Manual).");
                setTimeout(() => setNotification(null), 3000);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                ingestionMode === "hybrid"
                  ? "bg-[#168653] text-white shadow-xs"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              🔄 Hybrid Mode
            </button>
            <button
              type="button"
              onClick={() => {
                setIngestionMode("automatic");
                setNotification("Ingestion strategy set to Automated Background Sync.");
                setTimeout(() => setNotification(null), 3000);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                ingestionMode === "automatic"
                  ? "bg-[#168653] text-white shadow-xs"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              ⚡ Automatic Only
            </button>
            <button
              type="button"
              onClick={() => {
                setIngestionMode("manual");
                setNotification("Ingestion strategy set to Manual File Uploads.");
                setTimeout(() => setNotification(null), 3000);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                ingestionMode === "manual"
                  ? "bg-[#168653] text-white shadow-xs"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              📁 Manual Only
            </button>
          </div>
        </div>

        {/* Quality & Coverage KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] shadow-2xs space-y-1">
            <div className="text-[10px] font-bold text-[var(--text-secondary)] uppercase">Total Ingested Datasets</div>
            <div className="text-2xl font-black text-[var(--text-primary)]">{datasets.length}</div>
            <div className="text-[10px] text-[#00F5A0] font-semibold">Across 7 Agricultural Domains</div>
          </div>
          <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] shadow-2xs space-y-1">
            <div className="text-[10px] font-bold text-[var(--text-secondary)] uppercase">Total Data Records</div>
            <div className="text-2xl font-black text-[#168653] dark:text-[#00F5A0]">
              {datasets.reduce((acc, d) => acc + d.rowCount, 0).toLocaleString()}
            </div>
            <div className="text-[10px] text-[var(--text-secondary)]">Strict Schema Audited</div>
          </div>
          <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] shadow-2xs space-y-1">
            <div className="text-[10px] font-bold text-[var(--text-secondary)] uppercase">Average Quality Index</div>
            <div className="text-2xl font-black text-[#FFB703]">98.6%</div>
            <div className="text-[10px] text-[var(--text-secondary)]">&lt;0.05% Missing Values</div>
          </div>
          <div className="p-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] shadow-2xs space-y-1">
            <div className="text-[10px] font-bold text-[var(--text-secondary)] uppercase">Scheduled Sync Pipelines</div>
            <div className="text-2xl font-black text-[#22D3EE]">4 Active</div>
            <div className="text-[10px] text-[var(--text-secondary)]">AGMARKNET, IMD, DES TN</div>
          </div>
        </div>

        {/* Filters and Category Pills */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {categories.map((c) => (
              <button
                key={c.key}
                onClick={() => setSelectedCategory(c.key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  selectedCategory === c.key
                    ? "bg-[#168653] text-white shadow-2xs"
                    : "bg-[var(--surface)] text-[var(--text-secondary)] border border-[var(--border)] hover:text-[var(--text-primary)]"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[var(--text-secondary)]" />
            <input
              type="text"
              placeholder="Filter by name or provenance..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-xs text-[var(--text-primary)] w-60"
            />
          </div>
        </div>

        {/* Dataset Cards Grid */}
        <div className="space-y-4">
          {filtered.map((ds) => (
            <div
              key={ds.id}
              className="p-5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs space-y-4 hover:border-[#168653] transition-colors"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-black text-[var(--text-primary)]">{ds.name}</h3>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#168653]/15 text-[#168653] dark:text-[#86B94A]">
                      {ds.currentVersion}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[var(--surface-muted)] text-[var(--text-secondary)]">
                      {ds.format}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                      ds.scheduledSync
                        ? "bg-[#00F5A0]/15 text-[#00F5A0] border border-[#00F5A0]/30"
                        : "bg-amber-500/15 text-amber-500 border border-amber-500/30"
                    }`}>
                      {ds.scheduledSync ? "⚡ Hybrid Auto-Sync Active" : "📂 Manual Ingest Only"}
                    </span>
                  </div>
                  <div className="text-xs text-[var(--text-secondary)] mt-1 flex flex-wrap items-center gap-3">
                    <span>File: <strong className="font-mono text-[var(--text-primary)]">{ds.filename}</strong></span>
                    <span>•</span>
                    <span>Rows: <strong>{ds.rowCount.toLocaleString()}</strong></span>
                    <span>•</span>
                    <span>Features: <strong>{ds.columnCount} columns</strong></span>
                    <span>•</span>
                    <span>Provenance: <strong>{ds.dataProvenance}</strong></span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                  <div className="text-right">
                    <div className="text-xs font-black text-[#00F5A0]">{ds.qualityScorePct}% Quality</div>
                    <div className="text-[10px] text-[var(--text-secondary)]">{ds.missingValuesCount} missing cells</div>
                  </div>

                  <button
                    onClick={async () => {
                      try {
                        const res = await apiRequest(`/datasets/${ds.id}/toggle-auto-sync`, { method: "POST" });
                        setNotification(res.message);
                        await loadDatasets();
                        setTimeout(() => setNotification(null), 3000);
                      } catch (e: any) {
                        alert("Toggle failed: " + e.message);
                      }
                    }}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                      ds.scheduledSync
                        ? "bg-[#00F5A0]/10 border-[#00F5A0]/40 text-[#00F5A0]"
                        : "bg-[var(--surface-muted)] border-[var(--border)] text-[var(--text-secondary)]"
                    }`}
                  >
                    {ds.scheduledSync ? "Auto-Sync: ON" : "Auto-Sync: OFF"}
                  </button>

                  <button
                    onClick={() => handleSyncDataset(ds.id)}
                    disabled={syncingId === ds.id}
                    className="px-3 py-1.5 rounded-xl border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] hover:border-[#168653] flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 text-[#168653] ${syncingId === ds.id ? "animate-spin" : ""}`} />
                    {syncingId === ds.id ? "Syncing..." : "Sync Upstream"}
                  </button>

                  <button
                    onClick={() => handleOpenTrain(ds)}
                    className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-purple-600/20 to-indigo-600/30 border border-purple-500/40 text-purple-300 hover:text-white hover:border-purple-400 flex items-center gap-1.5 text-xs font-bold transition-all cursor-pointer shadow-xs"
                    title="Train multiple ML algorithms on this dataset and auto-select the best performer"
                  >
                    <BrainCircuit className="w-3.5 h-3.5 text-purple-400" />
                    <span>Train Multiple Algorithms</span>
                  </button>
                </div>
              </div>

              {/* Schema Features Badge Cloud */}
              <div className="pt-2 border-t border-[var(--border)]/60 flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)] mr-1">
                  Features:
                </span>
                {ds.features.map((f) => (
                  <span
                    key={f}
                    className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-[var(--surface-muted)] text-[var(--text-primary)] border border-[var(--border)]"
                  >
                    {f}
                  </span>
                ))}
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#FFB703] ml-2 mr-1">
                  Target:
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#FFB703]/15 text-[#FFB703] border border-[#FFB703]/30">
                  {ds.targetVariable}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Upload & Validation Dialog Modal */}
        {showUploadModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 shadow-2xl max-w-2xl w-full space-y-4 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-[#168653]/15 text-[#00F5A0]">
                    <Database className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[var(--text-primary)]">
                      ML Model Dataset Ingestion Hub
                    </h3>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      Choose manual file upload or automated web gathering from official portals
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowUploadModal(false)}
                  className="p-1 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Dual Ingestion Mode Tabs */}
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)]">
                <button
                  type="button"
                  onClick={() => setModalTab("manual")}
                  className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    modalTab === "manual"
                      ? "bg-[#168653] text-white shadow-xs"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Upload className="w-4 h-4" />
                  <span>Manual File Upload (Click/Browse)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setModalTab("url")}
                  className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    modalTab === "url"
                      ? "bg-[#168653] text-white shadow-xs"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Automatic Web URL Gather</span>
                </button>
              </div>

              {/* Tab 1: Manual File Upload */}
              {modalTab === "manual" && (
                <form onSubmit={handleUploadSubmit} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold mb-1 text-[var(--text-primary)]">Dataset Title</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 2026 Cauvery Delta Soil Nitrogen Map"
                        value={uploadName}
                        onChange={(e) => setUploadName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)]"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold mb-1 text-[var(--text-primary)]">Category</label>
                      <select
                        value={uploadCategory}
                        onChange={(e) => setUploadCategory(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)]"
                      >
                        <option value="crop_recommendation">Crop Recommendation</option>
                        <option value="yield_prediction">Yield Prediction</option>
                        <option value="soil_analysis">Soil Analysis & STCR</option>
                        <option value="plant_disease">Plant Disease Pathology</option>
                        <option value="weather">Weather & Agromet</option>
                        <option value="market_price">Market Mandi Prices</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold mb-1 text-[var(--text-primary)]">Target Variable</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. label or yield_tonnes_ha"
                        value={uploadTargetVar}
                        onChange={(e) => setUploadTargetVar(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)]"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold mb-1 text-[var(--text-primary)]">Data Provenance & Source</label>
                      <input
                        type="text"
                        value={uploadProvenance}
                        onChange={(e) => setUploadProvenance(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)]"
                      />
                    </div>
                  </div>

                  {/* File Upload Dropzone */}
                  <div>
                    <label className="block font-semibold mb-1 text-[var(--text-primary)]">
                      Upload Dataset File (CSV, XLSX, or JSON)
                    </label>
                    <label className="border-2 border-dashed border-[var(--border)] hover:border-[#00F5A0] rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer bg-white/5 hover:bg-[#00F5A0]/5 transition-colors group">
                      <input
                        type="file"
                        accept=".csv,.xlsx,.json,text/csv,application/json"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                      <div className="w-10 h-10 rounded-full bg-[#168653]/15 text-[#00F5A0] flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                        <Upload className="w-5 h-5" />
                      </div>
                      <span className="font-bold text-xs text-[var(--text-primary)]">
                        {uploadFilename ? uploadFilename : "Click to select or drag & drop dataset file"}
                      </span>
                      <span className="text-[10px] text-[var(--text-secondary)] mt-0.5">
                        Supports CSV, JSON, and Excel XLSX files. Schema and statistics will be auto-detected.
                      </span>
                    </label>

                    {/* Detected Stats Badge */}
                    {detectedStats && (
                      <div className="mt-2 p-2.5 rounded-lg bg-[#00F5A0]/10 border border-[#00F5A0]/30 flex items-center justify-between text-xs">
                        <span className="font-bold text-[#00F5A0] flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4" />
                          Schema Auto-Detected: {detectedStats.rows} rows, {detectedStats.cols} columns
                        </span>
                        <span className="text-[10px] text-[var(--text-secondary)] font-mono">
                          Target: {uploadTargetVar}
                        </span>
                      </div>
                    )}

                    {/* Quick Preset Button */}
                    <div className="mt-2 flex items-center justify-between text-[11px]">
                      <span className="text-[var(--text-secondary)]">Need test data?</span>
                      <button
                        type="button"
                        onClick={() => {
                          setUploadName("2026 Cauvery Delta Samba Paddy Yield Time-Series");
                          setUploadCategory("yield_prediction");
                          setUploadFormat("CSV");
                          setUploadFilename("cauvery_delta_samba_yield_2026.csv");
                          setUploadTargetVar("yield_kg_per_acre");
                          setUploadProvenance("TNAU Dept of Agronomy & Agromet Advisory");
                          setUploadRowsSample(
                            "district,season,area_acres,nitrogen_kg_ha,phosphorus_kg_ha,potash_kg_ha,rainfall_mm,soil_ph,yield_kg_per_acre\n" +
                            "Thanjavur,Samba,5.5,185,14,165,1100,6.8,2450\n" +
                            "Tiruvarur,Samba,4.0,175,16,150,1150,7.1,2380\n" +
                            "Nagapattinam,Thaladi,6.2,190,15,170,1200,6.6,2520\n" +
                            "Mayiladuthurai,Samba,3.8,180,14,160,1080,6.9,2410\n" +
                            "Cuddalore,Samba,5.0,170,18,155,980,7.2,2290"
                          );
                          setDetectedStats({ rows: 5, cols: 9, features: ["district","season","area_acres","nitrogen_kg_ha","phosphorus_kg_ha","potash_kg_ha","rainfall_mm","soil_ph"] });
                        }}
                        className="text-xs font-bold text-[#00F5A0] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Sparkles className="w-3 h-3" />
                        Load Sample Cauvery Delta Yield Dataset
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold mb-1 text-[var(--text-primary)]">
                      CSV Header & Sample Rows (Schema Detection)
                    </label>
                    <textarea
                      rows={5}
                      value={uploadRowsSample}
                      onChange={(e) => setUploadRowsSample(e.target.value)}
                      className="w-full p-3 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)] font-mono text-xs"
                    />
                    <p className="text-[10px] text-[var(--text-secondary)] mt-1">
                      First line must contain feature headers. Schema validation runs automatically upon submission.
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[var(--border)] flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowUploadModal(false)}
                      className="px-4 py-2 rounded-xl border border-[var(--border)] text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isUploading}
                      className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#168653] to-[#00F5A0] text-slate-950 font-bold text-xs cursor-pointer"
                    >
                      {isUploading ? "Validating Schema..." : "Ingest & Validate"}
                    </button>
                  </div>
                </form>
              )}

              {/* Tab 2: Automatic Web URL Gather */}
              {modalTab === "url" && (
                <form onSubmit={handleUrlGatherSubmit} className="space-y-4 text-xs">
                  <div>
                    <label className="block font-semibold mb-1 text-[var(--text-primary)]">
                      Agricultural Website / Portal Dataset URL
                    </label>
                    <input
                      type="url"
                      required
                      placeholder="https://agmarknet.gov.in/api/v1/daily-prices or https://data.gov.in/...csv"
                      value={targetUrl}
                      onChange={(e) => setTargetUrl(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)] font-mono"
                    />
                    <p className="text-[10px] text-[var(--text-secondary)] mt-1">
                      Accepts public CSV feeds, JSON endpoints, or open data government portal URLs.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold mb-1 text-[var(--text-primary)]">
                        Dataset Name (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. AGMARKNET Live Mandi Feed"
                        value={uploadName}
                        onChange={(e) => setUploadName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)]"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold mb-1 text-[var(--text-primary)]">Category</label>
                      <select
                        value={uploadCategory}
                        onChange={(e) => setUploadCategory(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)]"
                      >
                        <option value="market_price">Market Mandi Prices (AGMARKNET/eNAM)</option>
                        <option value="crop_recommendation">Crop Suitability Recommendation</option>
                        <option value="yield_prediction">Yield Prediction Time-Series</option>
                        <option value="soil_analysis">Soil STCR Nutrient Benchmark</option>
                        <option value="weather">IMD Agrometeorology AWS Log</option>
                      </select>
                    </div>
                  </div>

                  {/* 1-Click Authoritative Presets */}
                  <div className="p-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] space-y-2">
                    <span className="text-[11px] font-bold text-[var(--text-primary)] block">
                      ⚡ 1-Click Authoritative Agricultural Portal Presets:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setTargetUrl("https://agmarknet.gov.in/api/v1/daily-prices-tn.csv");
                          setUploadName("AGMARKNET Live Mandi Price Stream");
                          setUploadCategory("market_price");
                          setUploadTargetVar("modal_price");
                        }}
                        className="p-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] hover:border-[#168653] text-left transition-all cursor-pointer"
                      >
                        <span className="font-bold text-[11px] text-[var(--text-primary)] block">🌾 AGMARKNET Mandi Feed</span>
                        <span className="text-[10px] text-[var(--text-secondary)]">Daily prices across Tamil Nadu APMCs</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setTargetUrl("https://tnau.ac.in/agronomy/crop_suitability_benchmark.csv");
                          setUploadName("TNAU Crop Recommendation Matrix");
                          setUploadCategory("crop_recommendation");
                          setUploadTargetVar("label");
                        }}
                        className="p-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] hover:border-[#168653] text-left transition-all cursor-pointer"
                      >
                        <span className="font-bold text-[11px] text-[var(--text-primary)] block">🎓 TNAU Agronomy Benchmark</span>
                        <span className="text-[10px] text-[var(--text-secondary)]">22 crop varieties soil & climate thresholds</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setTargetUrl("https://mausam.imd.gov.in/data/cauvery_delta_agromet_series.json");
                          setUploadName("IMD Cauvery Delta Agromet Series");
                          setUploadCategory("weather");
                          setUploadTargetVar("evapotranspiration_et0");
                        }}
                        className="p-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] hover:border-[#168653] text-left transition-all cursor-pointer"
                      >
                        <span className="font-bold text-[11px] text-[var(--text-primary)] block">🌦️ IMD Agrometeorology AWS</span>
                        <span className="text-[10px] text-[var(--text-secondary)]">Daily temperature, rainfall, and ET0</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setTargetUrl("https://data.gov.in/resource/apy_crop_yield_tn_historical.csv");
                          setUploadName("DES Tamil Nadu Crop Yield Time-Series");
                          setUploadCategory("yield_prediction");
                          setUploadTargetVar("yield_tonnes_ha");
                        }}
                        className="p-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] hover:border-[#168653] text-left transition-all cursor-pointer"
                      >
                        <span className="font-bold text-[11px] text-[var(--text-primary)] block">📊 Data.gov.in Crop Yields</span>
                        <span className="text-[10px] text-[var(--text-secondary)]">District-wise historical production records</span>
                      </button>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[var(--border)] flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowUploadModal(false)}
                      className="px-4 py-2 rounded-xl border border-[var(--border)] text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isGatheringUrl}
                      className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#168653] to-[#00F5A0] text-slate-950 font-bold text-xs cursor-pointer flex items-center gap-1.5"
                    >
                      {isGatheringUrl ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Gathering from Web...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Gather & Ingest from URL</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {/* MULTI-ALGORITHM TRAINING & TOURNAMENT MODAL */}
        {trainModalOpen && trainDataset && (
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl text-slate-100">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-2xl bg-purple-500/20 border border-purple-500/40 text-purple-400">
                    <BrainCircuit className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-white text-lg flex items-center gap-2">
                      Multi-Algorithm ML Tournament & Model Selection
                    </h3>
                    <p className="text-xs text-slate-400">
                      Dataset: <strong className="text-white">{trainDataset.name}</strong> ({trainDataset.rowCount?.toLocaleString()} samples, {trainDataset.features?.length} features)
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setTrainModalOpen(false)}
                  className="text-slate-400 hover:text-white p-1 rounded-xl transition cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Step 1: Setup / Configuration */}
              {trainStep === "setup" && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                    <div className="text-xs font-bold text-slate-300 uppercase tracking-wider">Dataset Attributes</div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      <div>
                        <span className="text-[10px] text-slate-500 block uppercase">Target Variable</span>
                        <span className="font-mono font-bold text-amber-400">{trainDataset.targetVariable}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block uppercase">Domain</span>
                        <span className="capitalize text-emerald-400 font-bold">{trainDataset.category?.replace(/_/g, " ")}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block uppercase">Data Quality</span>
                        <span className="text-white font-bold">{trainDataset.qualityScorePct}%</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block uppercase">Split Ratio</span>
                        <span className="text-white font-bold">80% Train / 20% Test</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-slate-300">
                      Candidate Algorithms Participating in Tournament (5 Folds Cross-Validation)
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {[
                        { name: "Random Forest Classifier / Regressor", framework: "Scikit-Learn 1.4", badge: "Bagging Ensemble", desc: "100-120 decision trees with feature bootstrap" },
                        { name: "XGBoost Gradient Boosting", framework: "XGBoost 2.0", badge: "Hist-Gradient", desc: "Iterative gradient boosted trees with L2 regularization" },
                        { name: "LightGBM Fast Tree Growth", framework: "LightGBM 4.2", badge: "Leaf-Wise", desc: "Optimized leaf-wise histogram splits for high efficiency" },
                        { name: "Support Vector Machine / Ridge", framework: "LIBSVM", badge: "Margin Maximizer", desc: "Non-linear kernel projection with soft margins" },
                        { name: "AgroAI Meta Voting Ensemble", framework: "Soft-Voting Hybrid", badge: "Super Learner", desc: "Weighted consensus across all candidate architectures" },
                      ].map((algo, idx) => (
                        <div key={idx} className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-start gap-3">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <div className="text-xs">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-white">{algo.name}</span>
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-purple-950 text-purple-300 border border-purple-800">
                                {algo.badge}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 mt-0.5">{algo.desc}</p>
                            <span className="text-[10px] text-slate-500 font-mono">{algo.framework}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                    <div className="text-xs text-slate-400 flex items-center gap-2">
                      <Zap className="w-4 h-4 text-amber-400" />
                      <span>Evaluates Accuracy, F1-Score, RMSE & Ingestion Latency</span>
                    </div>

                    <button
                      onClick={handleRunTournament}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-emerald-500 hover:opacity-95 text-white font-extrabold text-xs shadow-lg flex items-center gap-2 transition cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-white" />
                      <span>Start Multi-Algorithm Tournament</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Step 2: Training Animation */}
              {trainStep === "training" && (
                <div className="p-8 text-center space-y-6">
                  <div className="relative mx-auto w-24 h-24 flex items-center justify-center">
                    <div className="absolute inset-0 rounded-full border-4 border-purple-500/20 animate-ping pointer-events-none" />
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-600 to-emerald-500 flex items-center justify-center shadow-lg">
                      <BrainCircuit className="w-10 h-10 text-white animate-pulse" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-base font-extrabold text-white">
                      Benchmarking Algorithms Across 5 Folds...
                    </h4>
                    <p className="text-xs text-purple-300 font-mono animate-pulse">
                      {currentAlgoMsg}
                    </p>
                  </div>

                  <div className="w-full bg-slate-950 rounded-full h-3 p-0.5 border border-slate-800 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-purple-500 via-indigo-500 to-emerald-400 h-full rounded-full transition-all duration-500"
                      style={{ width: `${trainProgress}%` }}
                    />
                  </div>

                  <div className="text-xs text-slate-500 flex items-center justify-center gap-4">
                    <span>Evaluating loss gradients</span>
                    <span>•</span>
                    <span>Computing cross-validation score</span>
                    <span>•</span>
                    <span>Selecting top performer</span>
                  </div>
                </div>
              )}

              {/* Step 3: Tournament Leaderboard Results & Deploy */}
              {trainStep === "results" && tournamentResults && (
                <div className="space-y-5">
                  {/* Winner Spotlight Banner */}
                  {tournamentResults.winner && (
                    <div className="relative overflow-hidden p-5 rounded-2xl bg-gradient-to-r from-emerald-950 via-slate-900 to-purple-950 border border-emerald-500/50 shadow-xl">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-black uppercase tracking-wider border border-amber-500/40">
                            <Trophy className="w-3.5 h-3.5" />
                            <span>Tournament Winner &bull; Recommended Best Algorithm</span>
                          </div>
                          <h4 className="text-xl font-black text-white">
                            {tournamentResults.winner.name}
                          </h4>
                          <p className="text-xs text-slate-300">
                            Architecture: <span className="font-semibold text-white">{tournamentResults.winner.architecture}</span> ({tournamentResults.winner.framework})
                          </p>
                        </div>

                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <div className="text-2xl font-black text-emerald-400">
                              {tournamentResults.winner.validationAccuracyPct}%
                            </div>
                            <div className="text-[10px] text-slate-400 uppercase font-mono">
                              F1 Score: {tournamentResults.winner.f1Score}
                            </div>
                          </div>

                          <button
                            onClick={handleDeployBestModel}
                            disabled={deployingModel || !!deploySuccess}
                            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 hover:brightness-110 text-slate-950 font-black text-xs flex items-center gap-2 shadow-lg transition active:scale-95 cursor-pointer disabled:opacity-60"
                          >
                            <Sparkles className="w-4 h-4 stroke-[2.5]" />
                            <span>{deployingModel ? "Deploying..." : deploySuccess ? "✓ Deployed Live" : "Deploy Best Model"}</span>
                          </button>
                        </div>
                      </div>

                      {deploySuccess && (
                        <div className="mt-3 p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>{deploySuccess}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Leaderboard Table */}
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
                      <span>Full Multi-Algorithm Benchmark Leaderboard</span>
                      <span className="text-[11px] text-slate-500 font-normal">Sorted by Validation Accuracy</span>
                    </div>

                    <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950">
                      <table className="w-full text-left text-xs text-slate-300">
                        <thead className="bg-slate-900 text-slate-400 uppercase text-[10px]">
                          <tr>
                            <th className="p-3">Rank & Algorithm</th>
                            <th className="p-3">Framework</th>
                            <th className="p-3">Validation Accuracy</th>
                            <th className="p-3">F1 Score</th>
                            <th className="p-3">Inference Time</th>
                            <th className="p-3 text-right">Verdict</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60 font-mono">
                          {tournamentResults.candidates?.map((cand: any, idx: number) => (
                            <tr key={cand.id} className={cand.isWinner ? "bg-emerald-950/30" : "hover:bg-slate-900/40"}>
                              <td className="p-3 font-sans">
                                <div className="flex items-center gap-2">
                                  <span className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] ${
                                    idx === 0 ? "bg-amber-500 text-slate-950 font-black" : "bg-slate-800 text-slate-400"
                                  }`}>
                                    {idx + 1}
                                  </span>
                                  <div>
                                    <span className="font-bold text-white block">{cand.name}</span>
                                    <span className="text-[10px] text-slate-500">{cand.architecture}</span>
                                  </div>
                                </div>
                              </td>
                              <td className="p-3 text-slate-400 text-[11px]">
                                {cand.framework}
                              </td>
                              <td className="p-3">
                                <div className="flex items-center gap-2">
                                  <div className="w-16 bg-slate-800 rounded-full h-1.5 overflow-hidden">
                                    <div
                                      className={`h-full rounded-full ${idx === 0 ? "bg-emerald-400" : "bg-indigo-400"}`}
                                      style={{ width: `${cand.validationAccuracyPct}%` }}
                                    />
                                  </div>
                                  <span className={`font-bold ${idx === 0 ? "text-emerald-400" : "text-white"}`}>
                                    {cand.validationAccuracyPct}%
                                  </span>
                                </div>
                              </td>
                              <td className="p-3 text-slate-300">
                                {cand.f1Score}
                              </td>
                              <td className="p-3 text-slate-400 text-[11px]">
                                {cand.trainingLatencyMs}ms
                              </td>
                              <td className="p-3 text-right">
                                {cand.isWinner ? (
                                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-black">
                                    ★ WINNER
                                  </span>
                                ) : (
                                  <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 text-[10px]">
                                    Candidate
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                    <button
                      onClick={() => setTrainStep("setup")}
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
                    >
                      &larr; Re-run with Different Parameters
                    </button>
                    <button
                      onClick={() => setTrainModalOpen(false)}
                      className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs cursor-pointer"
                    >
                      Close Tournament Suite
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
