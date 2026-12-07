"use client";

import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { apiRequest } from "@/lib/api-client";
import {
  BookOpen,
  Search,
  Plus,
  Layers,
  FileText,
  CheckCircle2,
  ExternalLink,
  Cpu,
  RefreshCw,
  Sparkles,
  Trash2,
  X,
  Upload,
  AlertCircle
} from "lucide-react";

interface KnowledgeDoc {
  id: string;
  title: string;
  category: string;
  chunksCount: number;
  embeddingModel: string;
  source: string;
  lastIndexed: string;
  sampleChunk?: string;
  fileSizeKb?: number;
}

export default function AdminKnowledgeBasePage() {
  const [docs, setDocs] = useState<KnowledgeDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [notification, setNotification] = useState<string | null>(null);

  // Ingest Modal
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Agronomy");
  const [source, setSource] = useState("Tamil Nadu Agricultural University");
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadDocs();
  }, []);

  const loadDocs = async () => {
    setLoading(true);
    try {
      const res = await apiRequest<any>("/admin/rag/documents");
      setDocs(res.documents || []);
    } catch (err) {
      console.error("Failed to load RAG corpus", err);
    } finally {
      setLoading(false);
    }
  };

  const handleIngest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setIsSubmitting(true);
    try {
      const res = await apiRequest<any>("/admin/rag/documents/upload", {
        method: "POST",
        body: JSON.stringify({
          title,
          category,
          source,
          content,
        }),
      });

      setNotification(res.message);
      setShowModal(false);
      setTitle("");
      setContent("");
      await loadDocs();
      setTimeout(() => setNotification(null), 4000);
    } catch (err: any) {
      alert("Failed to ingest document: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this document and its vector embeddings?")) return;
    try {
      await apiRequest(`/admin/rag/documents/${id}`, { method: "DELETE" });
      setDocs((prev) => prev.filter((d) => d.id !== id));
      setNotification("Document deleted from RAG vector index.");
      setTimeout(() => setNotification(null), 3000);
    } catch (err: any) {
      alert("Failed to delete: " + err.message);
    }
  };

  const filtered = docs.filter(
    (d) =>
      d.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.source.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-7xl mx-auto pb-16 font-sans">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#168653]/15 text-[#00F5A0] dark:text-[#86B94A] text-xs font-semibold mb-1">
              <BookOpen className="w-3.5 h-3.5" />
              RAG Vector Knowledge Base
            </div>
            <h1 className="text-2xl font-black text-[var(--text-primary)]">
              Agricultural RAG Corpus &amp; Vector Embeddings
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Manage authoritative agricultural guidelines chunked and indexed in pgvector for the AI Agricultural Assistant.
            </p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="px-3.5 py-2 rounded-xl bg-[#168653] hover:bg-[#123B2A] text-white text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Ingest Document</span>
          </button>
        </div>

        {notification && (
          <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-800 dark:text-[#00F5A0] text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-[#00F5A0]" />
            <span>{notification}</span>
          </div>
        )}

        {/* Search */}
        <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3 top-3 text-[var(--text-secondary)]" />
            <input
              type="text"
              placeholder="Search RAG documents by title, topic, or source..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--background)] text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[#168653]"
            />
          </div>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((doc) => (
            <div
              key={doc.id}
              className="p-5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs flex flex-col justify-between space-y-4 hover:border-[#168653] transition-colors"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#168653]/15 text-[#168653] dark:text-[#86B94A] text-[10px] font-bold">
                    {doc.category}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--text-secondary)] font-bold">
                    {doc.chunksCount} Vector Chunks
                  </span>
                </div>

                <h3 className="font-bold text-sm text-[var(--text-primary)] mb-1">
                  {doc.title}
                </h3>
                <p className="text-xs text-[var(--text-secondary)] mb-2">
                  Source: <strong>{doc.source}</strong>
                </p>

                {doc.sampleChunk && (
                  <p className="text-[11px] text-slate-600 dark:text-emerald-200/70 bg-slate-50 dark:bg-[#101A15] p-2.5 rounded-lg border border-slate-200/60 dark:border-[var(--border)] leading-relaxed italic mb-3">
                    &quot;{doc.sampleChunk}&quot;
                  </p>
                )}

                <div className="p-2.5 rounded-xl bg-[var(--background)] border border-[var(--border)] flex items-center justify-between text-[11px]">
                  <span className="text-[var(--text-secondary)] flex items-center gap-1">
                    <Cpu className="w-3.5 h-3.5 text-[#168653]" /> Embedding:
                  </span>
                  <span className="font-mono font-bold text-[var(--text-primary)]">
                    {doc.embeddingModel}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-[var(--border)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
                <span>Indexed: {new Date(doc.lastIndexed).toLocaleDateString()}</span>
                <button
                  onClick={() => handleDelete(doc.id)}
                  className="font-bold text-rose-500 hover:text-rose-600 cursor-pointer flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Purge Vectors</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Modal: Ingest Agronomy Document */}
        {showModal && (
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
            <div className="bg-white dark:bg-[var(--surface)] rounded-2xl border border-slate-200 dark:border-[var(--border)] shadow-2xl max-w-lg w-full p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-[var(--border)]">
                <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <Upload className="w-4 h-4 text-[#00F5A0]" />
                  Ingest RAG Document into pgvector
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-[var(--surface-muted)] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleIngest} className="space-y-3.5 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-emerald-100 mb-1">
                    Document Title
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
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
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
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
                      value={source}
                      onChange={(e) => setSource(e.target.value)}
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
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Paste agricultural guidelines, scientific manual text, or policy details..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-[var(--border)] bg-slate-50 dark:bg-[var(--surface-muted)] text-slate-900 dark:text-white font-medium resize-none leading-relaxed"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">
                    Text is chunked into 512-token segments and embedded in vector space for instant semantic retrieval.
                  </p>
                </div>

                <div className="pt-2 flex justify-end gap-2 border-t border-slate-100 dark:border-[var(--border)]">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-[var(--border)] font-semibold text-slate-600 dark:text-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-4 py-2 rounded-xl bg-[#168653] hover:bg-[#123B2A] text-white font-bold shadow-md cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? "Indexing..." : "Ingest Document"}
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
