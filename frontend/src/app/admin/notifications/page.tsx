"use client";

import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { apiRequest } from "@/lib/api-client";
import {
  Bell,
  Send,
  AlertTriangle,
  CloudRain,
  Sprout,
  Users,
  CheckCircle2,
  Calendar,
} from "lucide-react";

interface BroadcastLog {
  id: string;
  title: string;
  severity: "Emergency" | "Advisory" | "Informational";
  targetDistrict: string;
  recipientsCount: number;
  dispatchedAt: string;
  message: string;
}

export default function AdminNotificationsPage() {
  const [broadcasts, setBroadcasts] = useState<BroadcastLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [district, setDistrict] = useState("All Districts");
  const [severity, setSeverity] = useState<"Emergency" | "Advisory" | "Informational">("Advisory");
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);

  useEffect(() => {
    loadBroadcasts();
  }, []);

  const loadBroadcasts = async () => {
    setLoading(true);
    try {
      const data = await apiRequest<BroadcastLog[]>("/admin/notifications");
      setBroadcasts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.warn("Failed to load broadcast history", err);
      setBroadcasts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;

    setIsSending(true);
    try {
      const result = await apiRequest<any>("/admin/notifications", {
        method: "POST",
        body: JSON.stringify({
          title: title.trim(),
          message: message.trim(),
          severity,
          targetDistrict: district,
        }),
      });

      if (result && result.broadcast) {
        setBroadcasts((prev) => [result.broadcast, ...prev]);
      } else {
        loadBroadcasts();
      }

      setSentSuccess(true);
      setTitle("");
      setMessage("");
      setTimeout(() => setSentSuccess(false), 4000);
    } catch (err: any) {
      alert(err.message || "Failed to dispatch broadcast");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#168653]/10 text-[#168653] dark:text-[#86B94A] text-xs font-semibold mb-1">
              <Bell className="w-3.5 h-3.5" />
              Emergency Broadcast Center
            </div>
            <h1 className="text-2xl font-black text-[var(--text-primary)]">
              Broadcast Notifications & Weather Alerts
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Dispatch high-priority weather warnings, pest advisories, and official subsidy deadline reminders to registered farmers.
            </p>
          </div>
        </div>

        {/* Compose Broadcast Form */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 shadow-sm">
          <h2 className="text-sm font-bold text-[var(--text-primary)] flex items-center gap-2 mb-4">
            <Send className="w-4 h-4 text-[#168653]" />
            Compose New Advisory Broadcast
          </h2>

          {sentSuccess && (
            <div className="mb-4 p-3.5 rounded-xl bg-green-500/10 border border-green-500/30 text-green-700 dark:text-green-300 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#168653]" />
              Broadcast successfully dispatched to active farmer app inboxes and notifications.
            </div>
          )}

          <form onSubmit={handleSend} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Advisory Headline *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Immediate Brown Plant Hopper (BPH) Scouting Advisory"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--background)] text-xs focus:outline-none focus:ring-2 focus:ring-[#168653]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Target District
                </label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--background)] text-xs font-semibold"
                >
                  <option value="All Districts">All Districts (State-wide)</option>
                  <option value="Thanjavur">Thanjavur</option>
                  <option value="Tiruvarur">Tiruvarur</option>
                  <option value="Madurai">Madurai</option>
                  <option value="Coimbatore">Coimbatore</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                Advisory Message Details *
              </label>
              <textarea
                rows={3}
                required
                placeholder="Enter verified agricultural advisory or weather action protocol..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--background)] text-xs focus:outline-none focus:ring-2 focus:ring-[#168653]"
              />
            </div>

            <div className="flex justify-between items-center pt-2">
              <div className="flex items-center gap-2">
                <span className="text-xs text-[var(--text-secondary)] font-semibold">Priority:</span>
                {(["Informational", "Advisory", "Emergency"] as const).map((sev) => (
                  <button
                    key={sev}
                    type="button"
                    onClick={() => setSeverity(sev)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      severity === sev
                        ? sev === "Emergency"
                          ? "bg-red-600 text-white shadow-xs"
                          : "bg-[#168653] text-white shadow-xs"
                        : "bg-[var(--surface-muted)] text-[var(--text-secondary)]"
                    }`}
                  >
                    {sev}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                disabled={isSending}
                className="px-6 py-2.5 rounded-xl bg-[#168653] hover:bg-[#123B2A] text-white text-xs font-bold shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                {isSending ? "Dispatching..." : "Dispatch Broadcast"}
              </button>
            </div>
          </form>
        </div>

        {/* Past Dispatches Log */}
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 shadow-sm">
          <h3 className="text-sm font-bold text-[var(--text-primary)] mb-4">
            Recent Advisory Broadcasts
          </h3>

          <div className="space-y-3">
            {loading ? (
              <div className="py-8 text-center text-xs text-[var(--text-secondary)]">
                Loading broadcast dispatches...
              </div>
            ) : broadcasts.length === 0 ? (
              <div className="py-8 text-center text-xs text-[var(--text-secondary)]">
                No past broadcasts recorded yet. Use the form above to dispatch advisories.
              </div>
            ) : (
              broadcasts.map((bc) => (
                <div
                  key={bc.id}
                  className="p-4 rounded-xl bg-[var(--background)] border border-[var(--border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                          bc.severity === "Emergency"
                            ? "bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/30"
                            : "bg-[#168653]/15 text-[#168653] dark:text-[#86B94A] border border-[#168653]/30"
                        }`}
                      >
                        {bc.severity}
                      </span>
                      <span className="font-bold text-[var(--text-primary)]">{bc.title}</span>
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)]">{bc.message}</p>
                    <div className="text-[10px] text-[var(--text-secondary)] mt-1.5">
                      Target: {bc.targetDistrict} • Dispatched: {bc.dispatchedAt}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="font-bold text-xs text-[#168653]">
                      {bc.recipientsCount} Farmers Reached
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

