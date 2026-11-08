"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AdminControlCenterHeader } from "@/components/admin/AdminControlCenterHeader";
import { apiRequest } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import {
  Palette,
  Layout,
  Menu,
  Sliders,
  Type,
  Eye,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  History,
  Sparkles,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Lock,
  Globe,
  Share2,
  FileText,
  Search,
  Check,
  Send,
  Layers
} from "lucide-react";

type CMSTab = "branding" | "navbar" | "sidebar" | "footer" | "content" | "revisions";

const AVAILABLE_ROLES = [
  { id: "*", label: "Everyone (*)" },
  { id: "farmer", label: "Farmer" },
  { id: "expert", label: "Expert" },
  { id: "admin", label: "Admin" },
  { id: "super_admin", label: "Super Admin" },
];

function RolePillSelector({
  selectedRoles = ["*"],
  onChange,
}: {
  selectedRoles: string[];
  onChange: (roles: string[]) => void;
}) {
  const toggleRole = (r: string) => {
    if (r === "*") {
      onChange(["*"]);
      return;
    }
    let updated = (selectedRoles || []).filter((item) => item !== "*");
    if (updated.includes(r)) {
      updated = updated.filter((item) => item !== r);
    } else {
      updated = [...updated, r];
    }
    if (updated.length === 0) updated = ["*"];
    onChange(updated);
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5 pt-1">
      <span className="text-[10px] text-[var(--text-secondary)] font-bold uppercase mr-1">Visible To:</span>
      {AVAILABLE_ROLES.map((role) => {
        const isSelected = (selectedRoles || []).includes(role.id);
        return (
          <button
            key={role.id}
            type="button"
            onClick={() => toggleRole(role.id)}
            className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-all border cursor-pointer ${
              isSelected
                ? "bg-emerald-500/20 text-emerald-700 dark:text-[#00F5A0] border-emerald-500/40"
                : "bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-slate-400 border-transparent hover:border-slate-300"
            }`}
          >
            {role.label}
          </button>
        );
      })}
    </div>
  );
}

export default function WebsiteCustomizationCMSPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<CMSTab>("branding");
  const [config, setConfig] = useState<any>(null);
  const [draft, setDraft] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [revisions, setRevisions] = useState<any[]>([]);

  useEffect(() => {
    loadCMSData();
  }, []);

  const loadCMSData = async () => {
    setLoading(true);
    try {
      const [adminConfig, revs] = await Promise.all([
        apiRequest<any>("/admin/cms/admin-config"),
        apiRequest<any>("/admin/cms/revisions").catch(() => ({ revisions: [] })),
      ]);
      setConfig(adminConfig.published);
      setDraft(adminConfig.draft || adminConfig.published);
      setRevisions(revs.revisions || []);
    } catch (err) {
      console.error("Failed to load CMS configuration", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDraft = async () => {
    setSaving(true);
    setMessage(null);
    try {
      await apiRequest("/admin/cms/draft", {
        method: "PUT",
        body: JSON.stringify(draft),
      });
      setMessage("Draft configuration successfully saved.");
      setTimeout(() => setMessage(null), 3000);
    } catch (err: any) {
      alert(err.message || "Failed to save draft");
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!confirm("Are you sure you want to publish this configuration to live production?")) return;
    setPublishing(true);
    setMessage(null);
    try {
      const res = await apiRequest<any>("/admin/cms/publish", {
        method: "POST",
        body: JSON.stringify({ changesSummary: `Published via CMS Control Panel by ${user?.fullName || "Admin"}` }),
      });
      setConfig(res.config);
      setDraft(JSON.parse(JSON.stringify(res.config)));
      setMessage("Configuration successfully published to live website!");
      await loadCMSData();
      setTimeout(() => setMessage(null), 4000);
    } catch (err: any) {
      alert(err.message || "Failed to publish");
    } finally {
      setPublishing(false);
    }
  };

  const handleRollback = async (revId: string) => {
    if (!confirm(`Are you sure you want to roll back to revision ${revId}?`)) return;
    try {
      const res = await apiRequest<any>(`/admin/cms/rollback/${revId}`, { method: "POST" });
      setConfig(res.config);
      setDraft(JSON.parse(JSON.stringify(res.config)));
      alert(res.message || "Rollback completed.");
      await loadCMSData();
    } catch (err: any) {
      alert(err.message || "Rollback failed");
    }
  };

  const handleResetToDefault = async () => {
    if (!confirm("Are you sure you want to reset all CMS and layout customization to the canonical AgroAI defaults?")) return;
    try {
      setLoading(true);
      const res = await apiRequest<any>("/admin/cms/reset-default", { method: "POST" });
      setConfig(res.config);
      setDraft(JSON.parse(JSON.stringify(res.config)));
      setMessage(res.message || "Reset to defaults successfully applied.");
      await loadCMSData();
      setTimeout(() => setMessage(null), 3000);
    } catch (err: any) {
      alert(err.message || "Failed to reset to default layout");
    } finally {
      setLoading(false);
    }
  };

  if (loading || !draft) {
    return (
      <DashboardLayout>
        <div className="p-8 text-center text-xs text-[var(--text-secondary)]">
          Loading Website Customization CMS...
        </div>
      </DashboardLayout>
    );
  }

  const tabs: { id: CMSTab; label: string; icon: any }[] = [
    { id: "branding", label: "Branding & Colors", icon: Palette },
    { id: "navbar", label: "Navbar Editor", icon: Menu },
    { id: "sidebar", label: "Sidebar Navigation", icon: Layout },
    { id: "footer", label: "Footer Builder", icon: Globe },
    { id: "content", label: "Homepage & SEO", icon: Type },
    { id: "revisions", label: "Revisions & Rollback", icon: History },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-20">
        <AdminControlCenterHeader activeTab="cms" />

        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border)]">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#168653]/15 text-[#00F5A0] dark:text-[#86B94A] text-xs font-bold mb-1.5">
              <Palette className="w-3.5 h-3.5" />
              Website Customization CMS • Zero-Code Admin Engine
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)] tracking-tight">
              Website CMS & Layout Customization
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1 max-w-3xl">
              Dynamically customize navbar links, sidebar categories, footer columns, branding tokens, and homepage SEO without source-code deployment.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPreviewMode(!previewMode)}
              className={`px-3.5 py-2 text-xs font-bold rounded-xl border flex items-center gap-1.5 transition-colors cursor-pointer ${
                previewMode
                  ? "bg-[#00F5A0]/15 text-[#00F5A0] border-[#00F5A0]/40"
                  : "bg-[var(--surface)] text-[var(--text-primary)] border-[var(--border)]"
              }`}
            >
              <Eye className="w-4 h-4" />
              {previewMode ? "Exit Preview" : "Live Preview"}
            </button>

            <button
              onClick={handleResetToDefault}
              className="px-3.5 py-2 text-xs font-bold rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-white hover:border-amber-500/60 flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Reset all navigation & layout to default AgroAI structure"
            >
              <RotateCcw className="w-4 h-4 text-amber-400" />
              <span>Reset Defaults</span>
            </button>

            <button
              onClick={handleSaveDraft}
              disabled={saving}
              className="px-4 py-2 text-xs font-bold rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text-primary)] hover:border-[#168653] flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4 text-[#168653]" />
              {saving ? "Saving..." : "Save Draft"}
            </button>

            <button
              onClick={handlePublish}
              disabled={publishing}
              className="px-4 py-2 text-xs font-bold rounded-xl bg-gradient-to-r from-[#168653] to-[#00F5A0] text-slate-950 flex items-center gap-2 shadow-sm hover:opacity-95 transition-all cursor-pointer"
            >
              <Send className="w-4 h-4 stroke-[2.5]" />
              {publishing ? "Publishing..." : "Publish Live"}
            </button>
          </div>
        </div>

        {message && (
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-[#00F5A0] text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#00F5A0]" />
            {message}
          </div>
        )}

        {/* Master CMS Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[var(--border)] pb-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[#168653] text-white shadow-xs"
                    : "bg-[var(--surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border)]"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: BRANDING & COLORS */}
        {activeTab === "branding" && (
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 shadow-xs space-y-6">
            <div>
              <h2 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider">
                Platform Identity & Brand Tokens
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Configure logo URLs, platform name, tagline, and primary brand palette.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold mb-1 text-[var(--text-primary)]">Brand Name</label>
                <input
                  type="text"
                  value={draft.branding.brandName}
                  onChange={(e) =>
                    setDraft({ ...draft, branding: { ...draft.branding, brandName: e.target.value } })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)]"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1 text-[var(--text-primary)]">Brand Tagline</label>
                <input
                  type="text"
                  value={draft.branding.tagline}
                  onChange={(e) =>
                    setDraft({ ...draft, branding: { ...draft.branding, tagline: e.target.value } })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)]"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1 text-[var(--text-primary)]">Logo Image URL</label>
                <input
                  type="text"
                  value={draft.branding.logoUrl}
                  onChange={(e) =>
                    setDraft({ ...draft, branding: { ...draft.branding, logoUrl: e.target.value } })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)]"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1 text-[var(--text-primary)]">Favicon URL</label>
                <input
                  type="text"
                  value={draft.branding.faviconUrl}
                  onChange={(e) =>
                    setDraft({ ...draft, branding: { ...draft.branding, faviconUrl: e.target.value } })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)]"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1 text-[var(--text-primary)]">Primary Emerald Color</label>
                <div className="flex gap-2 items-center">
                  <input
                    type="color"
                    value={draft.branding.primaryColor}
                    onChange={(e) =>
                      setDraft({ ...draft, branding: { ...draft.branding, primaryColor: e.target.value } })
                    }
                    className="w-10 h-10 rounded-lg cursor-pointer border border-[var(--border)]"
                  />
                  <input
                    type="text"
                    value={draft.branding.primaryColor}
                    onChange={(e) =>
                      setDraft({ ...draft, branding: { ...draft.branding, primaryColor: e.target.value } })
                    }
                    className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)] font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1 text-[var(--text-primary)]">Accent Cyber Green</label>
                <div className="flex gap-2 items-center">
                  <input
                    type="color"
                    value={draft.branding.accentColor}
                    onChange={(e) =>
                      setDraft({ ...draft, branding: { ...draft.branding, accentColor: e.target.value } })
                    }
                    className="w-10 h-10 rounded-lg cursor-pointer border border-[var(--border)]"
                  />
                  <input
                    type="text"
                    value={draft.branding.accentColor}
                    onChange={(e) =>
                      setDraft({ ...draft, branding: { ...draft.branding, accentColor: e.target.value } })
                    }
                    className="flex-1 px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)] font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Live Brand Preview Card */}
            <div className="p-4 rounded-xl border border-[var(--border)] bg-[#0D1912] text-white space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#00F5A0]">Live Branding Preview</div>
              <div className="flex items-center gap-3">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-slate-950 text-sm shadow-md"
                  style={{ backgroundColor: draft.branding.accentColor }}
                >
                  🌿
                </div>
                <div>
                  <div className="text-lg font-black">{draft.branding.brandName}</div>
                  <div className="text-xs text-emerald-200/70">{draft.branding.tagline}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: NAVBAR EDITOR */}
        {activeTab === "navbar" && (
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
              <div>
                <h2 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider">
                  Top Navbar Navigation Links
                </h2>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Configure primary header links, labels, badges, and display order.
                </p>
              </div>

              <button
                onClick={() => {
                  const newId = `nav-${Date.now()}`;
                  const newItem = {
                    id: newId,
                    label: "New Page Link",
                    href: "/new-route",
                    iconName: "Globe",
                    order: draft.navbar.length + 1,
                    enabled: true,
                    allowedRoles: ["*"],
                  };
                  setDraft({ ...draft, navbar: [...draft.navbar, newItem] });
                }}
                className="px-3 py-1.5 rounded-xl bg-[#168653] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Nav Item
              </button>
            </div>

            <div className="space-y-3">
              {draft.navbar.map((item: any, index: number) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] flex flex-col gap-2.5 text-xs"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3 flex-1">
                      <span className="font-bold text-[var(--text-secondary)]">#{index + 1}</span>
                      <input
                        type="text"
                        value={item.label}
                        onChange={(e) => {
                          const updated = [...draft.navbar];
                          updated[index].label = e.target.value;
                          setDraft({ ...draft, navbar: updated });
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#101A15] border border-[var(--border)] font-bold text-[var(--text-primary)] text-xs w-48"
                      />
                      <input
                        type="text"
                        value={item.href}
                        onChange={(e) => {
                          const updated = [...draft.navbar];
                          updated[index].href = e.target.value;
                          setDraft({ ...draft, navbar: updated });
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-secondary)] font-mono text-xs flex-1"
                      />
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-auto">
                      <input
                        type="text"
                        placeholder="Badge (e.g. AI)"
                        value={item.badge || ""}
                        onChange={(e) => {
                          const updated = [...draft.navbar];
                          updated[index].badge = e.target.value;
                          setDraft({ ...draft, navbar: updated });
                        }}
                        className="px-2 py-1 rounded-lg bg-white dark:bg-[#101A15] border border-[var(--border)] text-[10px] w-20 text-center"
                      />

                      <label className="flex items-center gap-1 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.enabled}
                          onChange={(e) => {
                            const updated = [...draft.navbar];
                            updated[index].enabled = e.target.checked;
                            setDraft({ ...draft, navbar: updated });
                          }}
                          className="w-3.5 h-3.5 accent-[#168653]"
                        />
                        <span className="text-[11px] text-[var(--text-secondary)]">Active</span>
                      </label>

                      <button
                        onClick={() => {
                          const updated = draft.navbar.filter((_: any, i: number) => i !== index);
                          setDraft({ ...draft, navbar: updated });
                        }}
                        className="p-1.5 text-red-500 hover:bg-red-500/10 rounded-lg cursor-pointer"
                        title="Remove"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Role Visibility Filter for this Nav Item */}
                  <div className="pt-2 border-t border-[var(--border)]/60">
                    <RolePillSelector
                      selectedRoles={item.allowedRoles || ["*"]}
                      onChange={(roles) => {
                        const updated = [...draft.navbar];
                        updated[index].allowedRoles = roles;
                        setDraft({ ...draft, navbar: updated });
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: SIDEBAR EDITOR */}
        {activeTab === "sidebar" && (
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 shadow-xs space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
              <div>
                <h2 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider">
                  Sidebar Category Groups & Menu Links
                </h2>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                  Reorder menu sections, adjust role-based access, and toggle feature visibility.
                </p>
              </div>
            </div>

            <div className="space-y-5">
              {draft.sidebar.map((group: any, gIdx: number) => (
                <div key={group.id} className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[var(--border)]/70">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black uppercase text-[#00F5A0]">
                        Group: {group.title}
                      </span>
                      <span className="text-[10px] text-[var(--text-secondary)]">
                        ({group.items.length} links)
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <label className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={group.enabled}
                          onChange={(e) => {
                            const updated = [...draft.sidebar];
                            updated[gIdx].enabled = e.target.checked;
                            setDraft({ ...draft, sidebar: updated });
                          }}
                          className="w-3.5 h-3.5 accent-[#168653]"
                        />
                        <span>Active Group</span>
                      </label>
                    </div>
                  </div>

                  {/* Group-level Role Filter */}
                  <div className="pb-1">
                    <RolePillSelector
                      selectedRoles={group.allowedRoles || ["*"]}
                      onChange={(roles) => {
                        const updated = [...draft.sidebar];
                        updated[gIdx].allowedRoles = roles;
                        setDraft({ ...draft, sidebar: updated });
                      }}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-2">
                    {group.items.map((item: any, iIdx: number) => (
                      <div
                        key={item.id}
                        className="p-3 rounded-lg bg-white dark:bg-[#101A15] border border-[var(--border)] space-y-2 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                              <span>{item.label}</span>
                              {item.badge && (
                                <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-[#00F5A0]/20 text-[#00F5A0]">
                                  {item.badge}
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-[var(--text-secondary)] font-mono">{item.href}</div>
                          </div>

                          <div className="flex items-center gap-2">
                            <label className="flex items-center gap-1 text-[11px] text-[var(--text-secondary)] cursor-pointer">
                              <input
                                type="checkbox"
                                checked={item.enabled}
                                disabled={item.isProtected}
                                onChange={(e) => {
                                  const updated = [...draft.sidebar];
                                  updated[gIdx].items[iIdx].enabled = e.target.checked;
                                  setDraft({ ...draft, sidebar: updated });
                                }}
                                className="w-3.5 h-3.5 accent-[#168653] cursor-pointer"
                              />
                              <span>{item.enabled ? "Visible" : "Hidden"}</span>
                            </label>
                          </div>
                        </div>

                        {/* Item-level Role Filter */}
                        <div className="pt-1.5 border-t border-[var(--border)]/40">
                          <RolePillSelector
                            selectedRoles={item.allowedRoles || ["*"]}
                            onChange={(roles) => {
                              const updated = [...draft.sidebar];
                              updated[gIdx].items[iIdx].allowedRoles = roles;
                              setDraft({ ...draft, sidebar: updated });
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: FOOTER BUILDER */}
        {activeTab === "footer" && (
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 shadow-xs space-y-6">
            <div>
              <h2 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider">
                Footer Columns & Farmer Resources
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Manage agricultural helpline banners, footer links, and role-based column visibility.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold mb-1 text-[var(--text-primary)]">Platform Description</label>
                <textarea
                  rows={2}
                  value={draft.footer.description}
                  onChange={(e) =>
                    setDraft({ ...draft, footer: { ...draft.footer, description: e.target.value } })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)]"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1 text-[var(--text-primary)]">Kisan Helpline Text</label>
                <input
                  type="text"
                  value={draft.footer.helplinePhone}
                  onChange={(e) =>
                    setDraft({ ...draft, footer: { ...draft.footer, helplinePhone: e.target.value } })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-semibold mb-1 text-[var(--text-primary)]">Copyright Disclosure</label>
                <input
                  type="text"
                  value={draft.footer.copyrightText}
                  onChange={(e) =>
                    setDraft({ ...draft, footer: { ...draft.footer, copyrightText: e.target.value } })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)]"
                />
              </div>
            </div>

            <div className="space-y-4 pt-2 border-t border-[var(--border)]">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase text-[var(--text-secondary)]">
                  Footer Columns & Role Visibility Matrix
                </h3>
                <span className="text-[11px] text-[var(--text-secondary)]">
                  Configure which user roles can view each footer resource column
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {draft.footer.columns.map((col: any, cIdx: number) => (
                  <div
                    key={col.id || cIdx}
                    className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] space-y-3 text-xs"
                  >
                    <div className="flex items-center justify-between border-b border-[var(--border)] pb-2">
                      <input
                        type="text"
                        value={col.title}
                        onChange={(e) => {
                          const nextCols = [...draft.footer.columns];
                          nextCols[cIdx] = { ...col, title: e.target.value };
                          setDraft({ ...draft, footer: { ...draft.footer, columns: nextCols } });
                        }}
                        className="font-bold text-[var(--text-primary)] bg-transparent border-none focus:outline-none focus:ring-1 focus:ring-[#00F5A0] px-1 rounded"
                      />
                      <span className="text-[10px] font-mono text-[var(--text-secondary)]">{col.links.length} links</span>
                    </div>

                    <div>
                      <label className="text-[10px] uppercase font-bold text-[var(--text-secondary)] block mb-1.5">
                        Visible To Roles
                      </label>
                      <RolePillSelector
                        selectedRoles={col.allowedRoles || ["*"]}
                        onChange={(roles) => {
                          const nextCols = [...draft.footer.columns];
                          nextCols[cIdx] = { ...col, allowedRoles: roles };
                          setDraft({ ...draft, footer: { ...draft.footer, columns: nextCols } });
                        }}
                      />
                    </div>

                    <ul className="space-y-1.5 pt-1">
                      {col.links.map((link: any, lIdx: number) => (
                        <li
                          key={lIdx}
                          className="text-[11px] text-[var(--text-secondary)] flex items-center justify-between bg-black/5 dark:bg-black/30 p-2 rounded-lg border border-[var(--border)]/70"
                        >
                          <span className="font-medium text-[var(--text-primary)]">{link.label}</span>
                          <span className="font-mono text-[9px] opacity-70">{link.href}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: HOMEPAGE CONTENT, SECTIONS & SEO */}
        {activeTab === "content" && (
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 shadow-xs space-y-6">
            <div>
              <h2 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider">
                Homepage Hero, Role-Based Sections & SEO
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Configure landing headline, announcement alert, SEO meta, and role-based feature block visibility.
              </p>
            </div>

            {/* Hero Configuration */}
            <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] space-y-4 text-xs">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-2">
                <span className="font-bold uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#00F5A0]" />
                  Landing Hero Section
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block font-semibold mb-1 text-[var(--text-primary)]">Hero Headline</label>
                  <input
                    type="text"
                    value={draft.pageContent.heroTitle}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        pageContent: { ...draft.pageContent, heroTitle: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)] font-bold text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold mb-1 text-[var(--text-primary)]">Hero Subtitle</label>
                  <textarea
                    rows={2}
                    value={draft.pageContent.heroSubtitle}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        pageContent: { ...draft.pageContent, heroSubtitle: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)]"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1 text-[var(--text-primary)]">Hero CTA Button Text</label>
                  <input
                    type="text"
                    value={draft.pageContent.heroCtaText || "Optimize Crop Profit"}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        pageContent: { ...draft.pageContent, heroCtaText: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)]"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1 text-[var(--text-primary)]">Hero CTA Destination Link</label>
                  <input
                    type="text"
                    value={draft.pageContent.heroCtaLink || "/profit-optimizer"}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        pageContent: { ...draft.pageContent, heroCtaLink: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)] font-mono"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold mb-1 text-[var(--text-primary)]">Hero Target Audience / Roles</label>
                  <RolePillSelector
                    selectedRoles={draft.pageContent.heroAllowedRoles || ["*"]}
                    onChange={(roles) =>
                      setDraft({
                        ...draft,
                        pageContent: { ...draft.pageContent, heroAllowedRoles: roles },
                      })
                    }
                  />
                </div>
              </div>
            </div>

            {/* Announcement Banner */}
            <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] space-y-4 text-xs">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-2">
                <span className="font-bold uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-[#FFB703]" />
                  Global Announcement Banner
                </span>
                <label className="flex items-center gap-2 font-semibold text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.pageContent.announcementBanner?.enabled ?? true}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        pageContent: {
                          ...draft.pageContent,
                          announcementBanner: {
                            ...draft.pageContent.announcementBanner,
                            enabled: e.target.checked,
                          },
                        },
                      })
                    }
                    className="rounded accent-[#168653]"
                  />
                  <span>Banner Enabled</span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold mb-1 text-[var(--text-primary)]">Badge Text</label>
                  <input
                    type="text"
                    value={draft.pageContent.announcementBanner?.badge || "Mandi Alert"}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        pageContent: {
                          ...draft.pageContent,
                          announcementBanner: { ...draft.pageContent.announcementBanner, badge: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)]"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1 text-[var(--text-primary)]">Banner Destination Link</label>
                  <input
                    type="text"
                    value={draft.pageContent.announcementBanner?.link || "/market"}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        pageContent: {
                          ...draft.pageContent,
                          announcementBanner: { ...draft.pageContent.announcementBanner, link: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)] font-mono"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold mb-1 text-[var(--text-primary)]">Banner Alert Message</label>
                  <input
                    type="text"
                    value={draft.pageContent.announcementBanner?.text || ""}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        pageContent: {
                          ...draft.pageContent,
                          announcementBanner: { ...draft.pageContent.announcementBanner, text: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold mb-1 text-[var(--text-primary)]">Banner Visible Roles</label>
                  <RolePillSelector
                    selectedRoles={draft.pageContent.announcementBanner?.allowedRoles || ["*"]}
                    onChange={(roles) =>
                      setDraft({
                        ...draft,
                        pageContent: {
                          ...draft.pageContent,
                          announcementBanner: { ...draft.pageContent.announcementBanner, allowedRoles: roles },
                        },
                      })
                    }
                  />
                </div>
              </div>
            </div>

            {/* Homepage Sections Role Matrix */}
            <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] space-y-4 text-xs">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-2">
                <span className="font-bold uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#22D3EE]" />
                  Homepage Feature Sections & Role-Based Permissions
                </span>
                <span className="text-[11px] text-[var(--text-secondary)]">
                  Control which feature sections render per user role
                </span>
              </div>

              <div className="space-y-3">
                {(draft.pageContent.sections || [
                  { id: "sec-profit", title: "AI Crop Profit Optimizer", description: "Multi-scenario gross vs net margin calculator with break-even benchmarks", enabled: true, allowedRoles: ["*"] },
                  { id: "sec-crop-rec", title: "Crop Recommendation & Yield Forecaster", description: "RandomForest & XGBoost agronomical ensemble for NPK, pH, and climate fit", enabled: true, allowedRoles: ["*"] },
                  { id: "sec-mandi", title: "AGMARKNET Mandi Price Ribbon", description: "Live reporting mandi modal prices, arrival volumes, and inter-district arbitrage", enabled: true, allowedRoles: ["*"] },
                  { id: "sec-disease", title: "Plant Pathology & Soil Health Suite", description: "Deep learning leaf disease classification and STCR stoichiometric fertilizer dosage", enabled: true, allowedRoles: ["*"] },
                  { id: "sec-schemes", title: "Government Schemes & Subsidies", description: "Central and Tamil Nadu agricultural welfare directory with AI eligibility checks", enabled: true, allowedRoles: ["*"] },
                ]).map((sec: any, sIdx: number) => (
                  <div
                    key={sec.id || sIdx}
                    className="p-3.5 rounded-xl border border-[var(--border)] bg-black/5 dark:bg-black/30 space-y-2.5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={sec.enabled ?? true}
                          onChange={(e) => {
                            const curSections = draft.pageContent.sections || [
                              { id: "sec-profit", title: "AI Crop Profit Optimizer", description: "Multi-scenario gross vs net margin calculator", enabled: true, allowedRoles: ["*"] },
                              { id: "sec-crop-rec", title: "Crop Recommendation & Yield Forecaster", description: "RandomForest & XGBoost agronomical ensemble", enabled: true, allowedRoles: ["*"] },
                              { id: "sec-mandi", title: "AGMARKNET Mandi Price Ribbon", description: "Live reporting mandi modal prices", enabled: true, allowedRoles: ["*"] },
                              { id: "sec-disease", title: "Plant Pathology & Soil Health Suite", description: "Deep learning leaf disease classification", enabled: true, allowedRoles: ["*"] },
                              { id: "sec-schemes", title: "Government Schemes & Subsidies", description: "Central and Tamil Nadu agricultural welfare directory", enabled: true, allowedRoles: ["*"] },
                            ];
                            const nextSecs = [...curSections];
                            nextSecs[sIdx] = { ...sec, enabled: e.target.checked };
                            setDraft({
                              ...draft,
                              pageContent: { ...draft.pageContent, sections: nextSecs },
                            });
                          }}
                          className="rounded accent-[#168653]"
                        />
                        <span className="font-bold text-[var(--text-primary)] text-xs">{sec.title}</span>
                      </div>
                      <span className="text-[10px] text-[var(--text-secondary)]">ID: {sec.id}</span>
                    </div>

                    <p className="text-[11px] text-[var(--text-secondary)] pl-6">{sec.description}</p>

                    <div className="pl-6 pt-1">
                      <label className="text-[10px] uppercase font-bold text-[var(--text-secondary)] block mb-1">
                        Visible To Roles
                      </label>
                      <RolePillSelector
                        selectedRoles={sec.allowedRoles || ["*"]}
                        onChange={(roles) => {
                          const curSections = draft.pageContent.sections || [
                            { id: "sec-profit", title: "AI Crop Profit Optimizer", description: "Multi-scenario gross vs net margin calculator", enabled: true, allowedRoles: ["*"] },
                            { id: "sec-crop-rec", title: "Crop Recommendation & Yield Forecaster", description: "RandomForest & XGBoost agronomical ensemble", enabled: true, allowedRoles: ["*"] },
                            { id: "sec-mandi", title: "AGMARKNET Mandi Price Ribbon", description: "Live reporting mandi modal prices", enabled: true, allowedRoles: ["*"] },
                            { id: "sec-disease", title: "Plant Pathology & Soil Health Suite", description: "Deep learning leaf disease classification", enabled: true, allowedRoles: ["*"] },
                            { id: "sec-schemes", title: "Government Schemes & Subsidies", description: "Central and Tamil Nadu agricultural welfare directory", enabled: true, allowedRoles: ["*"] },
                          ];
                          const nextSecs = [...curSections];
                          nextSecs[sIdx] = { ...sec, allowedRoles: roles };
                          setDraft({
                            ...draft,
                            pageContent: { ...draft.pageContent, sections: nextSecs },
                          });
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* SEO Meta */}
            <div className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] space-y-4 text-xs">
              <div className="flex items-center justify-between border-b border-[var(--border)] pb-2">
                <span className="font-bold uppercase tracking-wider text-[var(--text-primary)] flex items-center gap-2">
                  <Globe className="w-4 h-4 text-[#168653]" />
                  Search Engine Optimization (SEO)
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block font-semibold mb-1 text-[var(--text-primary)]">SEO Meta Title</label>
                  <input
                    type="text"
                    value={draft.pageContent.seo?.metaTitle || ""}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        pageContent: {
                          ...draft.pageContent,
                          seo: { ...draft.pageContent.seo, metaTitle: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold mb-1 text-[var(--text-primary)]">SEO Meta Description</label>
                  <textarea
                    rows={2}
                    value={draft.pageContent.seo?.metaDescription || ""}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        pageContent: {
                          ...draft.pageContent,
                          seo: { ...draft.pageContent.seo, metaDescription: e.target.value },
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#101A15] border border-[var(--border)] text-[var(--text-primary)]"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: REVISIONS & ROLLBACK */}
        {activeTab === "revisions" && (
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 shadow-xs space-y-4">
            <div>
              <h2 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider">
                Immutable CMS Revisions & 1-Click Rollback
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Every publish action creates a cryptographic snapshot. Revert safely at any point.
              </p>
            </div>

            <div className="space-y-3">
              {revisions.map((rev) => (
                <div
                  key={rev.revisionId}
                  className="p-4 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-black text-sm text-[var(--text-primary)]">
                        Revision v{rev.version}
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#168653]/15 text-[#168653]">
                        {rev.revisionId}
                      </span>
                    </div>
                    <div className="text-[11px] text-[var(--text-secondary)] mt-1">
                      {rev.changesSummary}
                    </div>
                    <div className="text-[10px] text-[var(--text-secondary)] mt-0.5">
                      Published by {rev.publishedBy} • {new Date(rev.publishedAt).toLocaleString()}
                    </div>
                  </div>

                  <button
                    onClick={() => handleRollback(rev.revisionId)}
                    className="px-3 py-1.5 rounded-xl border border-[var(--border)] hover:border-[#168653] text-[var(--text-primary)] font-bold text-xs flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-[#168653]" />
                    Rollback to v{rev.version}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

