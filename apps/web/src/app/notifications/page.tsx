"use client";

import React, { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { api } from "@/lib/api-client";
import {
  Bell,
  CloudSun,
  Boxes,
  Landmark,
  ShieldAlert,
  CalendarCheck,
  CheckCircle2,
  Trash2,
  Filter,
  Check,
  Sparkles,
  ArrowRight
} from "lucide-react";
import Link from "next/link";

interface NotificationItem {
  id: string;
  category: "weather" | "inventory" | "scheme" | "ai" | "crop";
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  priority: "high" | "medium" | "low";
  actionUrl: string;
  actionLabel: string;
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState("all");

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      const data = await api.get<any[]>("/alerts");
      if (Array.isArray(data)) {
        setNotifications(data.map(d => ({
          id: d.id,
          category: (d.category || 'ai').toLowerCase(),
          title: d.title,
          message: d.description,
          timestamp: new Date(d.issued_at).toLocaleDateString(),
          isRead: d.is_acknowledged,
          priority: d.severity === 'critical' || d.severity === 'warning' ? 'high' : 'medium',
          actionUrl: '/dashboard',
          actionLabel: 'View Details'
        })));
      } else {
        setNotifications([]);
      }
    } catch {
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleMarkAllRead = async () => {
    setNotifications(notifications.map((n) => ({ ...n, isRead: true })));
    for (const n of notifications.filter(n => !n.isRead)) {
      await api.patch(`/alerts/${n.id}/acknowledge`).catch(() => null);
    }
  };

  const handleToggleRead = async (id: string) => {
    setNotifications(
      notifications.map((n) => (n.id === id ? { ...n, isRead: !n.isRead } : n))
    );
    await api.patch(`/alerts/${id}/acknowledge`).catch(() => null);
  };

  const handleDismiss = (id: string) => {
    setNotifications(notifications.filter((n) => n.id !== id));
  };

  const filtered = filterCategory === "all"
    ? notifications
    : notifications.filter((n) => n.category === filterCategory);

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-16">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-[var(--border)]">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#168653]/15 text-[#168653] border border-[#168653]/25 mb-2">
              <Bell className="w-3.5 h-3.5" />
              <span>{unreadCount} Unread Notifications</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-[var(--text-primary)]">
              Alerts &amp; Notification Center
            </h1>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Field alerts, weather warnings, scheme subsidy updates, and AI agricultural recommendations.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="px-3.5 py-1.5 rounded-xl bg-[var(--surface-muted)] hover:bg-[var(--surface)] text-[var(--text-primary)] border border-[var(--border)] text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5 text-[#168653]" />
                <span>Mark All Read</span>
              </button>
            )}
          </div>
        </div>

        {/* Categories Bar */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 text-xs">
          {[
            { id: "all", label: "All Alerts" },
            { id: "weather", label: "Weather Warnings" },
            { id: "inventory", label: "Inventory Reminders" },
            { id: "scheme", label: "Government Schemes" },
            { id: "ai", label: "AI Recommendations" },
            { id: "crop", label: "Document Vault" },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setFilterCategory(cat.id)}
              className={`px-3 py-1.5 rounded-xl font-semibold whitespace-nowrap transition-all cursor-pointer ${
                filterCategory === cat.id
                  ? "bg-[#168653] text-white shadow-xs"
                  : "bg-[var(--surface)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Notifications Feed */}
        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-[var(--surface)] border border-[var(--border)] text-xs text-[var(--text-secondary)]">
              No notifications in this category. You&apos;re completely up to date!
            </div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                className={`p-5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  !item.isRead
                    ? "bg-[var(--surface)] border-[#168653]/40 shadow-xs ring-1 ring-[#168653]/15"
                    : "bg-[var(--surface-muted)]/50 border-[var(--border)] opacity-80"
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                    item.category === "weather"
                      ? "bg-[#D6A84B]/15 text-[#D6A84B]"
                      : item.category === "inventory"
                      ? "bg-[#DC2626]/15 text-[#DC2626]"
                      : item.category === "scheme"
                      ? "bg-[#168653]/15 text-[#168653]"
                      : "bg-[#3B82F6]/15 text-[#3B82F6]"
                  }`}>
                    {item.category === "weather" && <CloudSun className="w-5 h-5" />}
                    {item.category === "inventory" && <Boxes className="w-5 h-5" />}
                    {item.category === "scheme" && <Landmark className="w-5 h-5" />}
                    {item.category === "ai" && <Sparkles className="w-5 h-5" />}
                    {item.category === "crop" && <Bell className="w-5 h-5" />}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[var(--text-primary)]">{item.title}</span>
                      {!item.isRead && (
                        <span className="w-2 h-2 rounded-full bg-[#168653] animate-pulse" />
                      )}
                      <span className="text-[10px] text-[var(--text-secondary)]">&bull; {item.timestamp}</span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed max-w-2xl">
                      {item.message}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <Link
                    href={item.actionUrl}
                    className="px-3 py-1.5 rounded-xl bg-[#168653]/10 hover:bg-[#168653] text-[#168653] hover:text-white border border-[#168653]/30 text-xs font-semibold transition-all flex items-center gap-1"
                  >
                    <span>{item.actionLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <button
                    onClick={() => handleToggleRead(item.id)}
                    title={item.isRead ? "Mark unread" : "Mark read"}
                    className="p-2 rounded-xl hover:bg-[var(--surface-muted)] text-[var(--text-secondary)] transition-colors cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDismiss(item.id)}
                    title="Dismiss notification"
                    className="p-2 rounded-xl hover:bg-[#DC2626]/10 hover:text-[#DC2626] text-[var(--text-secondary)] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
