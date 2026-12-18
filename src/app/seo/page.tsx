"use client";

import { useState, useEffect } from "react";
import {
  Search,
  Globe,
  Link2,
  FileCode,
  CheckCircle2,
  AlertCircle,
  Save,
  Plus,
  Trash2,
  Loader2,
  ExternalLink,
  BarChart3,
} from "lucide-react";
import { getSiteSettings, saveSiteSettings } from "@/lib/api";

interface SeoPageEntry {
  page: string;
  url: string;
  title: string;
  meta: string;
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  robotsIndex?: boolean;
  robotsFollow?: boolean;
  status?: string;
}

interface RedirectEntry {
  id: string;
  fromPath: string;
  toPath: string;
  statusCode: number;
  isActive: boolean;
  source?: string;
}

const DEFAULT_SEO_PAGES: SeoPageEntry[] = [
  {
    page: "Home Page",
    url: "/",
    title: "Royalgrandin Resort — Maredumilli Luxury Forest Escape",
    meta: "Luxury eco-resort in Maredumilli, Andhra Pradesh with private pool villas, authentic bamboo dining, and pristine forest views.",
    robotsIndex: true,
    status: "Indexed",
  },
  {
    page: "Rooms & Suites",
    url: "/rooms",
    title: "Luxury Rooms & Forest Villas in Maredumilli | Royalgrandin Resort",
    meta: "Explore our Deluxe Forest Rooms, Premium Forest Suites, and private pool Jungle Villas in Maredumilli.",
    robotsIndex: true,
    status: "Indexed",
  },
  {
    page: "Holiday Packages",
    url: "/packages",
    title: "Resort Packages & Jungle Retreats | Royalgrandin Resort",
    meta: "Curated experiential packages in Maredumilli for couples, nature lovers, waterfall excursions, and families.",
    robotsIndex: true,
    status: "Indexed",
  },
  {
    page: "Resort Experiences",
    url: "/resort",
    title: "Curated Forest Experiences & Dining | Royalgrandin Resort",
    meta: "Ayurvedic forest wellness, authentic Bamboo Chicken dining, waterfall treks, and guided nature trails.",
    robotsIndex: true,
    status: "Indexed",
  },
  {
    page: "Photo Gallery",
    url: "/gallery",
    title: "Photo & Video Gallery | Royalgrandin Resort Maredumilli",
    meta: "Explore high-resolution photographs of our luxury villas, forest canopy, and serene resort grounds.",
    robotsIndex: true,
    status: "Indexed",
  },
  {
    page: "Blog & Travel Guides",
    url: "/blog",
    title: "Maredumilli Travel Guides & Forest Stories | Royalgrandin Resort",
    meta: "Discover Maredumilli waterfalls, tribal cuisine, and forest stay tips from our editorial team.",
    robotsIndex: true,
    status: "Indexed",
  },
  {
    page: "Locations & Sightseeing",
    url: "/locations",
    title: "Nearby Waterfalls & Attractions | Royalgrandin Resort Maredumilli",
    meta: "Explore Jalatarangini Waterfalls, Amruthadhara, Rampa Falls, and tribal sanctuaries near Royalgrandin Resort.",
    robotsIndex: true,
    status: "Indexed",
  },
  {
    page: "About Us",
    url: "/about",
    title: "About Royalgrandin Resort | Sustainable Forest Sanctuary in Maredumilli",
    meta: "Learn about our heritage, 15-acre forest preserve, and eco-conscious hospitality in Maredumilli.",
    robotsIndex: true,
    status: "Indexed",
  },
  {
    page: "Contact & Reservations",
    url: "/contact",
    title: "Contact & Reservations | Royalgrandin Resort Maredumilli",
    meta: "Direct resort desk contact, reservation inquiries, and scenic route directions from Rajahmundry & Visakhapatnam.",
    robotsIndex: true,
    status: "Indexed",
  },
];

export default function SeoManagementPage() {
  const [activeTab, setActiveTab] = useState<
    "pages" | "redirects" | "analytics" | "schema" | "sitemap"
  >("pages");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [seoPages, setSeoPages] = useState<SeoPageEntry[]>(DEFAULT_SEO_PAGES);
  const [redirects, setRedirects] = useState<RedirectEntry[]>([]);
  const [newRedirect, setNewRedirect] = useState({
    fromPath: "",
    toPath: "",
    statusCode: 301,
  });

  const [trackingConfig, setTrackingConfig] = useState({
    googleVerification: "",
    gtmContainerId: "",
    gaMeasurementId: "",
    googleAdsId: "",
    metaPixelId: "",
    siteUrl: "https://royalgrandin.com",
  });

  const [dynamicCounts, setDynamicCounts] = useState({
    rooms: 0,
    packages: 0,
    blogs: 0,
    legal: 0,
  });

  const loadAll = async () => {
    try {
      setLoading(true);
      const [seoData, siteData, redirRes, rRes, pRes, bRes, lRes] = await Promise.all([
        getSiteSettings("seo_config"),
        getSiteSettings("site_config"),
        fetch("/api/redirects"),
        fetch("/api/rooms"),
        fetch("/api/packages"),
        fetch("/api/content?type=blog"),
        fetch("/api/legal"),
      ]);

      if (Array.isArray(seoData) && seoData.length > 0) {
        const merged = DEFAULT_SEO_PAGES.map((def) => {
          const found = seoData.find((x: any) => x.url === def.url);
          return found ? { ...def, ...found } : def;
        });
        setSeoPages(merged);
      }

      if (siteData && typeof siteData === "object") {
        setTrackingConfig({
          googleVerification: siteData.googleVerification || "",
          gtmContainerId:
            siteData.gtmContainerId && siteData.gtmContainerId !== "GTM-VNP123"
              ? siteData.gtmContainerId
              : "",
          gaMeasurementId:
            siteData.gaMeasurementId && siteData.gaMeasurementId !== "G-VNP8899XX"
              ? siteData.gaMeasurementId
              : "",
          googleAdsId: siteData.googleAdsId || "",
          metaPixelId: siteData.metaPixelId || "",
          siteUrl: siteData.siteUrl || "https://royalgrandin.com",
        });
      }

      if (redirRes.ok) {
        const rData = await redirRes.json();
        if (Array.isArray(rData)) setRedirects(rData);
      }

      const [rooms, pkgs, blogs, legals] = await Promise.all([
        rRes.ok ? rRes.json() : [],
        pRes.ok ? pRes.json() : [],
        bRes.ok ? bRes.json() : [],
        lRes.ok ? lRes.json() : [],
      ]);

      setDynamicCounts({
        rooms: Array.isArray(rooms) ? rooms.length : 0,
        packages: Array.isArray(pkgs) ? pkgs.length : 0,
        blogs: Array.isArray(blogs) ? blogs.filter((b: any) => b.status === "published").length : 0,
        legal: Array.isArray(legals) ? legals.filter((l: any) => l.status === "published").length : 0,
      });
    } catch (err: any) {
      setMsg({ type: "error", text: err.message || "Failed to load SEO configuration." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSaveSeoPages = async () => {
    try {
      setSaving(true);
      setMsg(null);
      await saveSiteSettings(seoPages, "seo_config");
      setMsg({ type: "success", text: "Page SEO metadata saved to MongoDB (`seo_config`)." });
    } catch (err: any) {
      setMsg({ type: "error", text: err.message || "Failed to save SEO config." });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveTracking = async () => {
    try {
      setSaving(true);
      setMsg(null);
      await saveSiteSettings(trackingConfig, "site_config");
      setMsg({
        type: "success",
        text: "Google Search Console, GTM, GA4, and Pixel IDs saved to MongoDB.",
      });
    } catch (err: any) {
      setMsg({ type: "error", text: err.message || "Failed to save analytics settings." });
    } finally {
      setSaving(false);
    }
  };

  const handleAddRedirect = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setMsg(null);
      const trimmedTo = newRedirect.toPath.trim();
      if (/^https?:\/\//i.test(trimmedTo) || trimmedTo.startsWith("//")) {
        throw new Error(
          "Open-redirect protection: Destination must be an internal relative path starting with / (e.g. /rooms)."
        );
      }
      const res = await fetch("/api/redirects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newRedirect),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create redirect.");
      setNewRedirect({ fromPath: "", toPath: "", statusCode: 301 });
      setRedirects((prev) => [data, ...prev]);
      setMsg({ type: "success", text: `${data.statusCode} redirect created: ${data.fromPath} -> ${data.toPath}` });
    } catch (err: any) {
      setMsg({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleRedirect = async (rule: RedirectEntry) => {
    try {
      const res = await fetch("/api/redirects", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: rule.id, isActive: !rule.isActive }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update redirect");
      setRedirects((prev) => prev.map((r) => (r.id === rule.id ? data : r)));
    } catch (err: any) {
      setMsg({ type: "error", text: err.message });
    }
  };

  const handleDeleteRedirect = async (id: string) => {
    if (!confirm("Delete this redirect rule?")) return;
    const res = await fetch(`/api/redirects?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setRedirects((prev) => prev.filter((r) => r.id !== id));
    }
  };

  const siteBase = (process.env.NEXT_PUBLIC_SITE_URL || trackingConfig.siteUrl || "https://royalgrandin.com").replace(/\/+$/, "");

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-warm-gray gap-3">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-xs font-medium">Loading SEO & Search Console Settings...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-charcoal">SEO & Search Indexing Console</h1>
          <p className="text-xs text-warm-gray mt-1">
            Configure page meta titles, descriptions, canonicals, 301 redirects, Google Search Console, GTM & GA4
          </p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href={`${siteBase}/sitemap.xml`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-surface text-xs font-semibold text-primary hover:bg-background"
          >
            <Globe className="size-3.5" /> sitemap.xml <ExternalLink className="size-3" />
          </a>
          <a
            href={`${siteBase}/robots.txt`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-surface text-xs font-semibold text-primary hover:bg-background"
          >
            <FileCode className="size-3.5" /> robots.txt <ExternalLink className="size-3" />
          </a>
        </div>
      </div>

      {msg && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center gap-2 font-medium ${
            msg.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {msg.type === "success" ? (
            <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="size-4 text-red-600 shrink-0" />
          )}
          <span>{msg.text}</span>
        </div>
      )}

      <div className="flex flex-wrap border-b border-border gap-1">
        {[
          { id: "pages", label: "Page Metadata & SERP Preview", icon: Search },
          { id: "redirects", label: `301 Redirects (${redirects.length})`, icon: Link2 },
          { id: "analytics", label: "GSC, GTM, GA4 & Pixels", icon: BarChart3 },
          { id: "schema", label: "JSON-LD Schema", icon: FileCode },
          { id: "sitemap", label: "Sitemap & Robots", icon: Globe },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id as any)}
            className={`px-4 py-2.5 font-semibold text-xs border-b-2 transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
              activeTab === t.id
                ? "border-primary text-primary bg-primary/5"
                : "border-transparent text-warm-gray hover:text-charcoal"
            }`}
          >
            <t.icon className="size-3.5" />
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      <div className="bg-surface rounded-xl border border-border shadow-card overflow-hidden">
        {activeTab === "pages" && (
          <div className="p-6 space-y-5">
            <div className="flex items-center justify-between">
              <p className="text-xs text-warm-gray">
                Edit titles (target 50–60 chars) & meta descriptions (target 120–160 chars). Saved directly to MongoDB and rendered via Next.js Metadata API.
              </p>
              <button
                type="button"
                onClick={handleSaveSeoPages}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary hover:bg-primary-dark text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {saving ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5 text-accent" />}
                Save SEO Metadata
              </button>
            </div>

            <div className="space-y-4">
              {seoPages.map((sp, idx) => (
                <div
                  key={sp.url}
                  className="p-4 rounded-xl border border-border bg-background space-y-3 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-charcoal text-sm">{sp.page}</span>
                      <span className="ml-2 font-mono text-[11px] text-primary">{sp.url}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={sp.robotsIndex !== false}
                          onChange={(e) => {
                            const updated = [...seoPages];
                            updated[idx] = { ...sp, robotsIndex: e.target.checked };
                            setSeoPages(updated);
                          }}
                          className="accent-primary"
                        />
                        <span className="font-semibold">Allow Index</span>
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={sp.robotsFollow !== false}
                          onChange={(e) => {
                            const updated = [...seoPages];
                            updated[idx] = { ...sp, robotsFollow: e.target.checked };
                            setSeoPages(updated);
                          }}
                          className="accent-primary"
                        />
                        <span className="font-semibold">Allow Follow</span>
                      </label>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <div className="flex justify-between mb-1">
                        <label className="font-semibold text-warm-gray">Meta Title</label>
                        <span
                          className={`text-[10px] font-mono ${
                            sp.title.length > 65 ? "text-amber-600" : "text-emerald-600"
                          }`}
                        >
                          {sp.title.length} chars
                        </span>
                      </div>
                      <input
                        type="text"
                        value={sp.title}
                        onChange={(e) => {
                          const updated = [...seoPages];
                          updated[idx] = { ...sp, title: e.target.value };
                          setSeoPages(updated);
                        }}
                        className="w-full px-3 py-2 rounded border border-border bg-white text-charcoal"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <label className="font-semibold text-warm-gray">Meta Description</label>
                        <span
                          className={`text-[10px] font-mono ${
                            sp.meta.length > 165 ? "text-amber-600" : "text-emerald-600"
                          }`}
                        >
                          {sp.meta.length} chars
                        </span>
                      </div>
                      <input
                        type="text"
                        value={sp.meta}
                        onChange={(e) => {
                          const updated = [...seoPages];
                          updated[idx] = { ...sp, meta: e.target.value };
                          setSeoPages(updated);
                        }}
                        className="w-full px-3 py-2 rounded border border-border bg-white text-charcoal"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
                    <div>
                      <label className="block font-semibold text-warm-gray mb-1">Canonical URL</label>
                      <input
                        type="text"
                        value={sp.canonicalUrl || ""}
                        placeholder={`${siteBase}${sp.url === "/" ? "" : sp.url}`}
                        onChange={(e) => {
                          const updated = [...seoPages];
                          updated[idx] = { ...sp, canonicalUrl: e.target.value };
                          setSeoPages(updated);
                        }}
                        className="w-full px-3 py-1.5 rounded border border-border bg-white font-mono text-[11px] text-charcoal"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-warm-gray mb-1">OG Title (Social/Twitter)</label>
                      <input
                        type="text"
                        value={sp.ogTitle || ""}
                        placeholder="Defaults to Meta Title"
                        onChange={(e) => {
                          const updated = [...seoPages];
                          updated[idx] = { ...sp, ogTitle: e.target.value };
                          setSeoPages(updated);
                        }}
                        className="w-full px-3 py-1.5 rounded border border-border bg-white text-charcoal"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-warm-gray mb-1">OG Description</label>
                      <input
                        type="text"
                        value={sp.ogDescription || ""}
                        placeholder="Defaults to Meta Description"
                        onChange={(e) => {
                          const updated = [...seoPages];
                          updated[idx] = { ...sp, ogDescription: e.target.value };
                          setSeoPages(updated);
                        }}
                        className="w-full px-3 py-1.5 rounded border border-border bg-white text-charcoal"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-warm-gray mb-1">OG Image URL</label>
                      <input
                        type="url"
                        value={sp.ogImage || ""}
                        placeholder="https://.../og-cover.jpg"
                        onChange={(e) => {
                          const updated = [...seoPages];
                          updated[idx] = { ...sp, ogImage: e.target.value };
                          setSeoPages(updated);
                        }}
                        className="w-full px-3 py-1.5 rounded border border-border bg-white text-charcoal"
                      />
                    </div>
                  </div>

                  {/* SERP Preview */}
                  <div className="p-3 rounded bg-white border border-border/70">
                    <div className="text-[11px] text-emerald-700 truncate">
                      {sp.canonicalUrl || `${siteBase}${sp.url === "/" ? "" : sp.url}`}
                    </div>
                    <div className="text-sm font-medium text-blue-700 truncate">{sp.title}</div>
                    <div className="text-[11px] text-warm-gray line-clamp-2">{sp.meta}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "redirects" && (
          <div className="p-6 space-y-5 text-xs">
            <form onSubmit={handleAddRedirect} className="grid sm:grid-cols-4 gap-3 p-4 rounded-xl bg-background border border-border">
              <div>
                <label className="block font-semibold text-warm-gray mb-1">Old Path *</label>
                <input
                  type="text"
                  required
                  placeholder="/old-page-slug"
                  value={newRedirect.fromPath}
                  onChange={(e) => setNewRedirect({ ...newRedirect, fromPath: e.target.value })}
                  className="w-full px-3 py-2 rounded border border-border bg-white font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-warm-gray mb-1">Destination Path *</label>
                <input
                  type="text"
                  required
                  placeholder="/rooms"
                  value={newRedirect.toPath}
                  onChange={(e) => setNewRedirect({ ...newRedirect, toPath: e.target.value })}
                  className="w-full px-3 py-2 rounded border border-border bg-white font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-warm-gray mb-1">HTTP Code</label>
                <select
                  value={newRedirect.statusCode}
                  onChange={(e) => setNewRedirect({ ...newRedirect, statusCode: Number(e.target.value) })}
                  className="w-full px-3 py-2 rounded border border-border bg-white"
                >
                  <option value={301}>301 Permanent</option>
                  <option value={308}>308 Permanent (Strict)</option>
                  <option value={302}>302 Temporary</option>
                </select>
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full py-2 px-4 bg-primary text-white font-semibold rounded hover:bg-primary-dark cursor-pointer inline-flex items-center justify-center gap-1"
                >
                  <Plus className="size-3.5" /> Add Redirect
                </button>
              </div>
            </form>

            <div className="space-y-2">
              <h3 className="font-semibold text-charcoal">Built-in Permanent Redirects (`next.config.ts`)</h3>
              <div className="p-3 bg-background rounded border border-border font-mono space-y-1 text-charcoal">
                <div>/experiences → /resort (301/308 Permanent)</div>
                <div>/old-resort-stay → /rooms (301/308 Permanent)</div>
                <div>/privacy-policy → /legal/privacy-policy (301/308 Permanent)</div>
                <div>/terms-and-conditions → /legal/terms-and-conditions (301/308 Permanent)</div>
                <div>/cancellation-policy → /legal/cancellation-policy (301/308 Permanent)</div>
              </div>
            </div>

            {redirects.length > 0 && (
              <div className="space-y-2">
                <h3 className="font-semibold text-charcoal">Dynamic Database Redirect Rules</h3>
                {redirects.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between p-3 rounded border border-border bg-background font-mono"
                  >
                    <div>
                      <span className={`font-semibold ${r.isActive ? "text-charcoal" : "text-warm-gray line-through"}`}>{r.fromPath}</span>
                      <span className="mx-2 text-accent">→</span>
                      <span className="text-primary">{r.toPath}</span>
                      <span className="ml-2 px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 text-[10px]">
                        {r.statusCode} {r.source === "auto_slug" ? "(Auto Slug)" : ""}
                      </span>
                      {!r.isActive && (
                        <span className="ml-2 px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px]">
                          Paused
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleRedirect(r)}
                        className="px-2 py-1 text-[10px] rounded border border-border bg-white hover:bg-gray-50 cursor-pointer"
                      >
                        {r.isActive ? "Pause" : "Enable"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteRedirect(r.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "analytics" && (
          <div className="p-6 space-y-4 max-w-2xl text-xs">
            <p className="text-warm-gray">
              Enter your real production IDs. Blank fields are safely skipped so no placeholder tracking code fires.
            </p>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-warm-gray mb-1">Canonical Production Domain</label>
                <input
                  type="url"
                  value={trackingConfig.siteUrl}
                  onChange={(e) => setTrackingConfig({ ...trackingConfig, siteUrl: e.target.value })}
                  placeholder="https://royalgrandin.com"
                  className="w-full px-3 py-2 rounded border border-border bg-white font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-warm-gray mb-1">Google Search Console Meta Token</label>
                <input
                  type="text"
                  value={trackingConfig.googleVerification}
                  onChange={(e) => setTrackingConfig({ ...trackingConfig, googleVerification: e.target.value })}
                  placeholder="google-site-verification content token"
                  className="w-full px-3 py-2 rounded border border-border bg-white font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-warm-gray mb-1">Google Tag Manager ID</label>
                <input
                  type="text"
                  value={trackingConfig.gtmContainerId}
                  onChange={(e) => setTrackingConfig({ ...trackingConfig, gtmContainerId: e.target.value })}
                  placeholder="GTM-XXXXXXX"
                  className="w-full px-3 py-2 rounded border border-border bg-white font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-warm-gray mb-1">GA4 Measurement ID</label>
                <input
                  type="text"
                  value={trackingConfig.gaMeasurementId}
                  onChange={(e) => setTrackingConfig({ ...trackingConfig, gaMeasurementId: e.target.value })}
                  placeholder="G-XXXXXXXXXX"
                  className="w-full px-3 py-2 rounded border border-border bg-white font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-warm-gray mb-1">Google Ads Conversion ID</label>
                <input
                  type="text"
                  value={trackingConfig.googleAdsId}
                  onChange={(e) => setTrackingConfig({ ...trackingConfig, googleAdsId: e.target.value })}
                  placeholder="AW-XXXXXXXXX"
                  className="w-full px-3 py-2 rounded border border-border bg-white font-mono"
                />
              </div>
              <div>
                <label className="block font-semibold text-warm-gray mb-1">Meta Pixel ID</label>
                <input
                  type="text"
                  value={trackingConfig.metaPixelId}
                  onChange={(e) => setTrackingConfig({ ...trackingConfig, metaPixelId: e.target.value })}
                  placeholder="15-digit Pixel ID"
                  className="w-full px-3 py-2 rounded border border-border bg-white font-mono"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={handleSaveTracking}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-primary text-white font-semibold cursor-pointer"
            >
              {saving ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5 text-accent" />}
              Save Tracking & Search Console Settings
            </button>
          </div>
        )}

        {activeTab === "schema" && (
          <div className="p-6 text-xs space-y-3">
            <h3 className="font-semibold text-charcoal text-sm">Active JSON-LD Structured Data Types</h3>
            <ul className="space-y-2 text-warm-gray list-disc pl-5">
              <li><strong>Homepage (/):</strong> <code>Resort</code> / <code>LocalBusiness</code> + <code>WebSite</code> + <code>FAQPage</code> (from MongoDB FAQs)</li>
              <li><strong>Rooms (/rooms/[slug]):</strong> <code>HotelRoom</code> + <code>Product</code> + <code>Offer</code> + <code>BreadcrumbList</code></li>
              <li><strong>Packages (/packages/[slug]):</strong> <code>TouristTrip</code> + <code>Offer</code> + <code>BreadcrumbList</code></li>
              <li><strong>Blog (/blog/[slug]):</strong> <code>BlogPosting</code> + <code>BreadcrumbList</code></li>
            </ul>
          </div>
        )}

        {activeTab === "sitemap" && (
          <div className="p-6 text-xs space-y-4">
            <h3 className="font-semibold text-charcoal text-sm">Live Dynamic XML Sitemap Summary</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-lg bg-background border border-border">
                <div className="text-warm-gray">Core Pages</div>
                <div className="text-lg font-bold text-charcoal">{seoPages.filter((p) => p.robotsIndex !== false).length}</div>
              </div>
              <div className="p-3 rounded-lg bg-background border border-border">
                <div className="text-warm-gray">Rooms Indexed</div>
                <div className="text-lg font-bold text-charcoal">{dynamicCounts.rooms}</div>
              </div>
              <div className="p-3 rounded-lg bg-background border border-border">
                <div className="text-warm-gray">Active Packages</div>
                <div className="text-lg font-bold text-charcoal">{dynamicCounts.packages}</div>
              </div>
              <div className="p-3 rounded-lg bg-background border border-border">
                <div className="text-warm-gray">Published Blogs & Legal</div>
                <div className="text-lg font-bold text-charcoal">{dynamicCounts.blogs + dynamicCounts.legal}</div>
              </div>
            </div>
            <p className="text-warm-gray">
              Private routes (<code>/admin/*</code>, <code>/booking</code>, <code>/account</code>, <code>/api/*</code>) and draft/inactive records are automatically excluded from <code>/sitemap.xml</code> and disallowed/noindexed cleanly.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
