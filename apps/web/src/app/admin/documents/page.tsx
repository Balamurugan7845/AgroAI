"use client";

import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { apiRequest } from "@/lib/api-client";
import {
  FolderLock,
  FileText,
  Search,
  CheckCircle2,
  Clock,
  Eye,
  Download,
  AlertTriangle,
  ShieldCheck,
  User,
} from "lucide-react";

interface DocumentAuditItem {
  id: string;
  farmerName: string;
  docType: string;
  filename: string;
  fileSize: string;
  uploadDate: string;
  status: "Verified" | "Pending Review" | "Flagged";
  extractedMetadata: string;
}

export default function AdminDocumentsPage() {
  const [documents, setDocuments] = useState<DocumentAuditItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    setLoading(true);
    try {
      const data = await apiRequest<any[]>("/admin/documents");
      if (Array.isArray(data)) {
        setDocuments(
          data.map((d: any) => ({
            id: d.id,
            farmerName: d.farmerName || "Registered Farmer",
            docType: d.docType || "Land Record",
            filename: d.filename || "document.pdf",
            fileSize: d.fileSize || "12 KB",
            uploadDate: d.uploadDate ? new Date(d.uploadDate).toLocaleDateString() : "Recent",
            status: d.status || "Verified",
            extractedMetadata: d.extractedMetadata || "Document indexed in secure vault.",
          }))
        );
      }
    } catch (err) {
      console.warn("Failed to load documents", err);
      setDocuments([]);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleVerify = async (docId: string, currentStatus: string) => {
    const nextStatus = currentStatus === "Verified" ? "Pending Review" : "Verified";
    try {
      await apiRequest(`/admin/documents/${docId}/verify`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      setDocuments((prev) =>
        prev.map((d) => (d.id === docId ? { ...d, status: nextStatus as any } : d))
      );
    } catch (err) {
      alert("Failed to update document verification status");
    }
  };

  const filtered = documents.filter(
    (d) =>
      d.farmerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.docType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.filename.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#168653]/10 text-[#168653] dark:text-[#86B94A] text-xs font-semibold mb-1">
              <FolderLock className="w-3.5 h-3.5" />
              Document Vault Administration
            </div>
            <h1 className="text-2xl font-black text-[var(--text-primary)]">
              Farmer Document Verification Queue
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Audit encrypted files, verify OCR-extracted survey numbers, and approve government scheme qualifications.
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3 top-3 text-[var(--text-secondary)]" />
            <input
              type="text"
              placeholder="Search by farmer, doc type, or file..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--background)] text-xs focus:outline-none focus:ring-2 focus:ring-[#168653]"
            />
          </div>
        </div>

        {/* Table */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl overflow-hidden shadow-xs">
          <div className="relative overflow-x-auto overflow-y-auto max-h-[540px] scrollbar-thin scrollbar-thumb-emerald-700/40 scrollbar-track-transparent">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="sticky top-0 z-10 bg-[var(--surface-muted)] text-[var(--text-secondary)] uppercase text-[10px] tracking-wider border-b border-[var(--border)] shadow-xs backdrop-blur-sm">
                <tr>
                  <th className="py-3 px-4 font-bold bg-[var(--surface-muted)]">Farmer</th>
                  <th className="py-3 px-4 font-bold bg-[var(--surface-muted)]">Document Type</th>
                  <th className="py-3 px-4 font-bold bg-[var(--surface-muted)]">File & Size</th>
                  <th className="py-3 px-4 font-bold bg-[var(--surface-muted)]">OCR Extracted Data</th>
                  <th className="py-3 px-4 font-bold bg-[var(--surface-muted)]">Status</th>
                  <th className="py-3 px-4 font-bold bg-[var(--surface-muted)]">Uploaded</th>
                  <th className="py-3 px-4 font-bold text-right bg-[var(--surface-muted)]">Review</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-[var(--text-secondary)]">
                      Loading farmer documents from vault...
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-[var(--text-secondary)]">
                      No uploaded farmer documents found in database vault.
                    </td>
                  </tr>
                ) : (
                  filtered.map((doc) => (
                    <tr key={doc.id} className="hover:bg-[var(--surface-muted)]/50 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-[var(--text-primary)]">
                        {doc.farmerName}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[#168653] dark:text-[#86B94A]">
                        {doc.docType}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-mono text-xs text-[var(--text-primary)]">{doc.filename}</div>
                        <div className="text-[10px] text-[var(--text-secondary)]">{doc.fileSize}</div>
                      </td>
                      <td className="py-3.5 px-4 text-[11px] text-[var(--text-secondary)] font-mono max-w-xs truncate">
                        {doc.extractedMetadata}
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => handleToggleVerify(doc.id, doc.status)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold cursor-pointer transition-transform active:scale-95 ${
                            doc.status === "Verified"
                              ? "bg-green-500/15 text-green-700 dark:text-green-300 border border-green-500/30"
                              : "bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30"
                          }`}
                        >
                          {doc.status === "Verified" ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                          {doc.status}
                        </button>
                      </td>
                      <td className="py-3.5 px-4 text-[var(--text-secondary)]">
                        {doc.uploadDate}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleToggleVerify(doc.id, doc.status)}
                          className="px-2.5 py-1 rounded-lg bg-[var(--surface-muted)] hover:bg-[#168653] hover:text-white font-semibold text-xs transition-colors cursor-pointer inline-flex items-center gap-1"
                        >
                          <ShieldCheck className="w-3 h-3" />
                          {doc.status === "Verified" ? "Revoke" : "Approve"}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

