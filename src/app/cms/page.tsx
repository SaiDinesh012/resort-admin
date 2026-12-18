"use client";

import { useState, useEffect } from "react";
import {
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Layout,
  Navigation,
  FileText,
  Phone,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  UploadCloud,
  Sparkles,
} from "lucide-react";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { getSiteSettings, saveSiteSettings } from "@/lib/api";
import { uploadImageFile } from "@/lib/mediaUpload";
import { useSiteSettings } from "@/context/SettingsContext";
import { SITE_NAME, SITE_DESCRIPTION } from "@/lib/constants";

interface NavItem {
  id: string;
  label: string;
  href: string;
  visible: boolean;
}

const DEFAULT_HEADER_LINKS: NavItem[] = [
  { id: "nav-1", label: "Home", href: "/", visible: true },
  { id: "nav-2", label: "Rooms", href: "/rooms", visible: true },
  { id: "nav-3", label: "Packages", href: "/packages", visible: true },
  { id: "nav-4", label: "Experiences", href: "/resort", visible: true },
  { id: "nav-5", label: "Gallery", href: "/gallery", visible: true },
  { id: "nav-6", label: "About", href: "/about", visible: true },
  { id: "nav-7", label: "Contact", href: "/contact", visible: true },
];

export default function CompleteCmsPage() {
  const { refreshSettings } = useSiteSettings();
  const [activeTab, setActiveTab] = useState<"header" | "homepage" | "about" | "pages">("header");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [cms, setCms] = useState({
    // Header & Navigation
    headerLinks: DEFAULT_HEADER_LINKS,
    headerCtaLabel: "Book Your Stay",
    headerCtaHref: "/booking",
    headerShowAccount: true,
    // Homepage Hero & Sections
    heroTitle: "Where Royalty Meets the Wild",
    heroSubtitle:
      "A luxurious retreat surrounded by lush forests, misty hills and the untouched beauty of Maredumilli.",
    heroImage: "https://images.unsplash.com/photo-1448375240586-882707db888b?w=1920&q=90",
    aboutBadge: "ABOUT ROYALGRANDIN RESORT",
    aboutTitle: "A Forest Retreat Like No Other",
    aboutBody: `<p>${SITE_DESCRIPTION}</p>`,
    aboutImage: "https://images.unsplash.com/photo-1448375240586-882707db888b?w=800&q=85",
    homeSections: {
      rooms: true,
      packages: true,
      experiences: true,
      amenities: true,
      reviews: true,
      attractions: true,
      faqs: true,
      cta: true,
    },
    homeCtaTitle: "Escape to Tranquility",
    homeCtaSubtitle: "Create unforgettable memories surrounded by the pristine forests of Maredumilli.",
    // About Page
    aboutPageBadge: "The Heritage of Maredumilli",
    aboutPageHeroTitle: "Where Regal Hospitality Meets Untamed Wilderness",
    aboutPageHeroSubtitle:
      "Nestled in the mist-laden hills of the Eastern Ghats, Royalgrandin Resort was conceived as a sanctuary of timeless serenity, celebrating the breathtaking natural heritage and indigenous culture of Maredumilli.",
    aboutStoryLabel: "Our Origins & Vision",
    aboutStoryTitle: "Born from a Reverence for Nature and Tribal Culture",
    aboutSecondaryBody:
      "<p>Maredumilli is renowned for its cascading streams like Jalatarangini and Amruthadhara, dense semi-evergreen forests, and vibrant tribal communities. Every villa and suite is thoughtfully placed to honor the natural contours of the land.</p>",
    // Other Public Pages Hero & Intro Copy
    roomsPageTitle: "Our Accommodations",
    roomsPageSubtitle: "From serene forest rooms to secluded private pool villas amidst the canopy.",
    packagesPageTitle: "Holiday Packages",
    packagesPageSubtitle:
      "Thoughtfully curated packages that bring together accommodation, activities, and experiences into one seamless escape.",
    resortPageTitle: "Experiences & Curated Activities",
    resortPageSubtitle:
      "Immerse yourself in waterfall treks, authentic Bamboo Chicken dining, dawn mountain yoga, and tribal heritage trails.",
    galleryPageTitle: "Photo Gallery",
    galleryPageSubtitle: "Take a visual tour of our resort grounds, villas, and forest vistas.",
    contactHeroTitle: "Get in Touch with Reservations",
    contactIntroHtml:
      "<p>Our concierge desk is available daily to assist with custom itineraries, private forest dining, and travel transfers from Rajahmundry or Visakhapatnam.</p>",
  });

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const data = await getSiteSettings("site_config");
        if (data && typeof data === "object") {
          setCms((prev) => ({
            ...prev,
            headerLinks:
              Array.isArray(data.headerLinks) && data.headerLinks.length > 0
                ? data.headerLinks
                : prev.headerLinks,
            headerCtaLabel: data.headerCtaLabel || prev.headerCtaLabel,
            headerCtaHref: data.headerCtaHref || prev.headerCtaHref,
            headerShowAccount: data.headerShowAccount !== false,
            heroTitle: data.heroTitle || prev.heroTitle,
            heroSubtitle: data.heroSubtitle || prev.heroSubtitle,
            heroImage: data.heroImage || prev.heroImage,
            aboutBadge: data.aboutBadge || prev.aboutBadge,
            aboutTitle: data.aboutTitle || prev.aboutTitle,
            aboutBody: data.aboutBody || prev.aboutBody,
            aboutImage: data.aboutImage || prev.aboutImage,
            homeSections: { ...prev.homeSections, ...(data.homeSections || {}) },
            homeCtaTitle: data.homeCtaTitle || prev.homeCtaTitle,
            homeCtaSubtitle: data.homeCtaSubtitle || prev.homeCtaSubtitle,
            aboutPageBadge: data.aboutPageBadge || prev.aboutPageBadge,
            aboutPageHeroTitle: data.aboutPageHeroTitle || prev.aboutPageHeroTitle,
            aboutPageHeroSubtitle: data.aboutPageHeroSubtitle || prev.aboutPageHeroSubtitle,
            aboutStoryLabel: data.aboutStoryLabel || prev.aboutStoryLabel,
            aboutStoryTitle: data.aboutStoryTitle || prev.aboutStoryTitle,
            aboutSecondaryBody: data.aboutSecondaryBody || prev.aboutSecondaryBody,
            roomsPageTitle: data.roomsPageTitle || prev.roomsPageTitle,
            roomsPageSubtitle: data.roomsPageSubtitle || prev.roomsPageSubtitle,
            packagesPageTitle: data.packagesPageTitle || prev.packagesPageTitle,
            packagesPageSubtitle: data.packagesPageSubtitle || prev.packagesPageSubtitle,
            resortPageTitle: data.resortPageTitle || prev.resortPageTitle,
            resortPageSubtitle: data.resortPageSubtitle || prev.resortPageSubtitle,
            galleryPageTitle: data.galleryPageTitle || prev.galleryPageTitle,
            galleryPageSubtitle: data.galleryPageSubtitle || prev.galleryPageSubtitle,
            contactHeroTitle: data.contactHeroTitle || prev.contactHeroTitle,
            contactIntroHtml: data.contactIntroHtml || prev.contactIntroHtml,
          }));
        }
      } catch (err: any) {
        setStatus({ type: "error", text: err.message || "Failed to load CMS configuration." });
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleImageUpload = async (field: "heroImage" | "aboutImage", file?: File) => {
    if (!file) return;
    try {
      setUploadingField(field);
      setStatus(null);
      const uploaded = await uploadImageFile(file, {
        category: "resort",
        title: `${SITE_NAME} ${field}`,
      });
      setCms((prev) => ({ ...prev, [field]: uploaded.url }));
      setStatus({ type: "success", text: `Image uploaded to ${uploaded.storageProvider.toUpperCase()}. Save CMS changes to publish.` });
    } catch (err: any) {
      setStatus({ type: "error", text: err.message || "Image upload failed." });
    } finally {
      setUploadingField(null);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setStatus(null);
      await saveSiteSettings(cms, "site_config");
      await refreshSettings();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("resort-settings-updated"));
      }
      setStatus({
        type: "success",
        text: "Website CMS content published to MongoDB and live website!",
      });
    } catch (err: any) {
      setStatus({ type: "error", text: err.message || "Failed to save CMS settings." });
    } finally {
      setSaving(false);
    }
  };

  const moveNav = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= cms.headerLinks.length) return;
    const copy = [...cms.headerLinks];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    setCms({ ...cms, headerLinks: copy });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-warm-gray gap-3">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-xs font-medium">Loading Website CMS Studio...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface p-5 rounded-xl border border-border shadow-card">
        <div>
          <h1 className="font-serif text-2xl font-bold text-charcoal">
            Website CMS & Navigation Studio
          </h1>
          <p className="text-xs text-warm-gray mt-1">
            Manage Header Navigation, Homepage Sections, About Story, Rooms/Packages Headers & Contact Copy
          </p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary hover:bg-primary-dark text-white text-xs font-semibold shadow-sm cursor-pointer disabled:opacity-60"
        >
          {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4 text-accent" />}
          <span>{saving ? "Publishing..." : "Publish All CMS Changes"}</span>
        </button>
      </div>

      {status && (
        <div
          className={`p-4 rounded-xl border text-xs flex items-center gap-2.5 font-medium ${
            status.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {status.type === "success" ? (
            <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="size-4 shrink-0 text-red-600" />
          )}
          <span>{status.text}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap border-b border-border gap-1">
        {[
          { id: "header", label: "Header & Navigation", icon: Navigation },
          { id: "homepage", label: "Homepage Sections", icon: Layout },
          { id: "about", label: "About Page Story", icon: FileText },
          { id: "pages", label: "Rooms, Resort, Gallery & Contact Copy", icon: Sparkles },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id as any)}
            className={`px-4 py-2.5 text-xs font-semibold border-b-2 inline-flex items-center gap-2 transition-colors cursor-pointer ${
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

      {/* 1. HEADER & NAVIGATION */}
      {activeTab === "header" && (
        <div className="bg-surface rounded-xl border border-border p-6 shadow-card space-y-5 max-w-4xl">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold text-charcoal">
              Public Header Navigation Links
            </h2>
            <button
              type="button"
              onClick={() =>
                setCms((prev) => ({
                  ...prev,
                  headerLinks: [
                    ...prev.headerLinks,
                    { id: `nav-${Date.now()}`, label: "New Page", href: "/", visible: true },
                  ],
                }))
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-primary text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="size-3.5" /> Add Menu Link
            </button>
          </div>

          <div className="space-y-2">
            {cms.headerLinks.map((item, idx) => (
              <div
                key={item.id}
                className="flex flex-wrap sm:flex-nowrap items-center gap-2 p-3 rounded-lg border border-border bg-background text-xs"
              >
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) => {
                    const updated = [...cms.headerLinks];
                    updated[idx] = { ...item, label: e.target.value };
                    setCms({ ...cms, headerLinks: updated });
                  }}
                  placeholder="Label"
                  className="flex-1 px-3 py-1.5 rounded border border-border bg-white text-charcoal font-medium"
                />
                <input
                  type="text"
                  value={item.href}
                  onChange={(e) => {
                    const updated = [...cms.headerLinks];
                    updated[idx] = { ...item, href: e.target.value };
                    setCms({ ...cms, headerLinks: updated });
                  }}
                  placeholder="/path"
                  className="flex-1 px-3 py-1.5 rounded border border-border bg-white font-mono text-[11px] text-charcoal"
                />
                <button
                  type="button"
                  onClick={() => moveNav(idx, -1)}
                  disabled={idx === 0}
                  className="p-1.5 rounded border border-border bg-white disabled:opacity-40 cursor-pointer"
                >
                  <ArrowUp className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveNav(idx, 1)}
                  disabled={idx === cms.headerLinks.length - 1}
                  className="p-1.5 rounded border border-border bg-white disabled:opacity-40 cursor-pointer"
                >
                  <ArrowDown className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const updated = [...cms.headerLinks];
                    updated[idx] = { ...item, visible: !item.visible };
                    setCms({ ...cms, headerLinks: updated });
                  }}
                  className={`p-1.5 rounded border cursor-pointer ${
                    item.visible
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-border bg-white text-warm-gray"
                  }`}
                >
                  {item.visible ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!confirm(`Remove "${item.label}" from header navigation?`)) return;
                    setCms({
                      ...cms,
                      headerLinks: cms.headerLinks.filter((_, i) => i !== idx),
                    });
                  }}
                  className="p-1.5 rounded border border-red-200 text-red-600 cursor-pointer"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="grid sm:grid-cols-3 gap-4 pt-4 border-t border-border text-xs">
            <div>
              <label className="block font-semibold text-warm-gray mb-1">Header CTA Button Text</label>
              <input
                type="text"
                value={cms.headerCtaLabel}
                onChange={(e) => setCms({ ...cms, headerCtaLabel: e.target.value })}
                className="w-full px-3 py-2 rounded border border-border bg-white text-charcoal"
              />
            </div>
            <div>
              <label className="block font-semibold text-warm-gray mb-1">Header CTA Destination</label>
              <input
                type="text"
                value={cms.headerCtaHref}
                onChange={(e) => setCms({ ...cms, headerCtaHref: e.target.value })}
                className="w-full px-3 py-2 rounded border border-border bg-white font-mono text-charcoal"
              />
            </div>
            <label className="flex items-center justify-between p-3 rounded-lg border border-border bg-background cursor-pointer self-end">
              <span className="font-semibold text-charcoal">Show &ldquo;My Account&rdquo; Link</span>
              <input
                type="checkbox"
                checked={cms.headerShowAccount}
                onChange={(e) => setCms({ ...cms, headerShowAccount: e.target.checked })}
                className="size-4 accent-primary"
              />
            </label>
          </div>
        </div>
      )}

      {/* 2. HOMEPAGE SECTIONS */}
      {activeTab === "homepage" && (
        <div className="space-y-6 max-w-4xl">
          <div className="bg-surface rounded-xl border border-border p-6 shadow-card space-y-4 text-xs">
            <h2 className="font-serif text-lg font-bold text-charcoal">Hero Banner</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-warm-gray mb-1">Hero Headline</label>
                <input
                  type="text"
                  value={cms.heroTitle}
                  onChange={(e) => setCms({ ...cms, heroTitle: e.target.value })}
                  className="w-full px-3 py-2 rounded border border-border bg-white text-charcoal"
                />
              </div>
              <div>
                <label className="block font-semibold text-warm-gray mb-1">Hero Background Image URL</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={cms.heroImage}
                    onChange={(e) => setCms({ ...cms, heroImage: e.target.value })}
                    className="flex-1 px-3 py-2 rounded border border-border bg-white font-mono text-[11px] text-charcoal"
                  />
                  <label className="px-3 py-2 rounded bg-primary text-white font-semibold cursor-pointer inline-flex items-center gap-1 shrink-0">
                    {uploadingField === "heroImage" ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <UploadCloud className="size-3.5" />
                    )}
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImageUpload("heroImage", e.target.files?.[0])}
                    />
                  </label>
                </div>
              </div>
            </div>
            <div>
              <label className="block font-semibold text-warm-gray mb-1">Hero Subtitle</label>
              <textarea
                rows={2}
                value={cms.heroSubtitle}
                onChange={(e) => setCms({ ...cms, heroSubtitle: e.target.value })}
                className="w-full px-3 py-2 rounded border border-border bg-white text-charcoal"
              />
            </div>
          </div>

          <div className="bg-surface rounded-xl border border-border p-6 shadow-card space-y-4 text-xs">
            <h2 className="font-serif text-lg font-bold text-charcoal">
              Homepage About Sanctuary Block (CKEditor 5)
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-warm-gray mb-1">Section Badge</label>
                <input
                  type="text"
                  value={cms.aboutBadge}
                  onChange={(e) => setCms({ ...cms, aboutBadge: e.target.value })}
                  className="w-full px-3 py-2 rounded border border-border bg-white text-charcoal"
                />
              </div>
              <div>
                <label className="block font-semibold text-warm-gray mb-1">Section Heading</label>
                <input
                  type="text"
                  value={cms.aboutTitle}
                  onChange={(e) => setCms({ ...cms, aboutTitle: e.target.value })}
                  className="w-full px-3 py-2 rounded border border-border bg-white text-charcoal"
                />
              </div>
            </div>
            <div>
              <label className="block font-semibold text-warm-gray mb-1">Feature Image URL</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={cms.aboutImage}
                  onChange={(e) => setCms({ ...cms, aboutImage: e.target.value })}
                  className="flex-1 px-3 py-2 rounded border border-border bg-white font-mono text-[11px] text-charcoal"
                />
                <label className="px-3 py-2 rounded bg-primary text-white font-semibold cursor-pointer inline-flex items-center gap-1 shrink-0">
                  {uploadingField === "aboutImage" ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <UploadCloud className="size-3.5" />
                  )}
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImageUpload("aboutImage", e.target.files?.[0])}
                  />
                </label>
              </div>
            </div>
            <div>
              <label className="block font-semibold text-warm-gray mb-1.5">About Narrative</label>
              <RichTextEditor
                value={cms.aboutBody}
                onChange={(html) => setCms({ ...cms, aboutBody: html })}
                minHeight={180}
                uploadCategory="resort"
              />
            </div>
          </div>

          <div className="bg-surface rounded-xl border border-border p-6 shadow-card space-y-4 text-xs">
            <h2 className="font-serif text-lg font-bold text-charcoal">
              Show / Hide Homepage Sections & Final CTA
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { key: "rooms", label: "Rooms Showcase" },
                { key: "packages", label: "Packages Grid" },
                { key: "experiences", label: "Experiences" },
                { key: "amenities", label: "Amenities" },
                { key: "reviews", label: "Guest Reviews" },
                { key: "attractions", label: "Nearby Attractions" },
                { key: "faqs", label: "FAQ Accordion" },
                { key: "cta", label: "Final Booking CTA" },
              ].map((sec) => {
                const enabled = (cms.homeSections as any)[sec.key] !== false;
                return (
                  <label
                    key={sec.key}
                    className="flex items-center justify-between p-3 rounded-lg border border-border bg-background cursor-pointer"
                  >
                    <span className="font-semibold text-charcoal">{sec.label}</span>
                    <input
                      type="checkbox"
                      checked={enabled}
                      onChange={() =>
                        setCms((prev) => ({
                          ...prev,
                          homeSections: { ...prev.homeSections, [sec.key]: !enabled },
                        }))
                      }
                      className="size-4 accent-primary"
                    />
                  </label>
                );
              })}
            </div>
            <div className="grid sm:grid-cols-2 gap-4 pt-3 border-t border-border">
              <div>
                <label className="block font-semibold text-warm-gray mb-1">Bottom CTA Heading</label>
                <input
                  type="text"
                  value={cms.homeCtaTitle}
                  onChange={(e) => setCms({ ...cms, homeCtaTitle: e.target.value })}
                  className="w-full px-3 py-2 rounded border border-border bg-white text-charcoal"
                />
              </div>
              <div>
                <label className="block font-semibold text-warm-gray mb-1">Bottom CTA Subtitle</label>
                <input
                  type="text"
                  value={cms.homeCtaSubtitle}
                  onChange={(e) => setCms({ ...cms, homeCtaSubtitle: e.target.value })}
                  className="w-full px-3 py-2 rounded border border-border bg-white text-charcoal"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. ABOUT PAGE */}
      {activeTab === "about" && (
        <div className="bg-surface rounded-xl border border-border p-6 shadow-card space-y-4 max-w-4xl text-xs">
          <h2 className="font-serif text-lg font-bold text-charcoal">
            About Us Page Content (/about)
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-warm-gray mb-1">Hero Badge</label>
              <input
                type="text"
                value={cms.aboutPageBadge}
                onChange={(e) => setCms({ ...cms, aboutPageBadge: e.target.value })}
                className="w-full px-3 py-2 rounded border border-border bg-white text-charcoal"
              />
            </div>
            <div>
              <label className="block font-semibold text-warm-gray mb-1">Story Section Eyebrow</label>
              <input
                type="text"
                value={cms.aboutStoryLabel}
                onChange={(e) => setCms({ ...cms, aboutStoryLabel: e.target.value })}
                className="w-full px-3 py-2 rounded border border-border bg-white text-charcoal"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold text-warm-gray mb-1">About Hero Headline (H1)</label>
            <input
              type="text"
              value={cms.aboutPageHeroTitle}
              onChange={(e) => setCms({ ...cms, aboutPageHeroTitle: e.target.value })}
              className="w-full px-3 py-2 rounded border border-border bg-white text-charcoal"
            />
          </div>
          <div>
            <label className="block font-semibold text-warm-gray mb-1">About Hero Intro</label>
            <textarea
              rows={3}
              value={cms.aboutPageHeroSubtitle}
              onChange={(e) => setCms({ ...cms, aboutPageHeroSubtitle: e.target.value })}
              className="w-full px-3 py-2 rounded border border-border bg-white text-charcoal"
            />
          </div>
          <div>
            <label className="block font-semibold text-warm-gray mb-1">Story Headline (H2)</label>
            <input
              type="text"
              value={cms.aboutStoryTitle}
              onChange={(e) => setCms({ ...cms, aboutStoryTitle: e.target.value })}
              className="w-full px-3 py-2 rounded border border-border bg-white text-charcoal"
            />
          </div>
          <div>
            <label className="block font-semibold text-warm-gray mb-1.5">
              Full Resort Story & Heritage Copy (CKEditor 5)
            </label>
            <RichTextEditor
              value={cms.aboutSecondaryBody}
              onChange={(html) => setCms({ ...cms, aboutSecondaryBody: html })}
              minHeight={220}
              uploadCategory="resort"
            />
          </div>
        </div>
      )}

      {/* 4. OTHER PUBLIC PAGES */}
      {activeTab === "pages" && (
        <div className="bg-surface rounded-xl border border-border p-6 shadow-card space-y-5 max-w-4xl text-xs">
          <h2 className="font-serif text-lg font-bold text-charcoal">
            Collection Pages & Contact Page Copy
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-warm-gray mb-1">Rooms Page H1 Title</label>
              <input
                type="text"
                value={cms.roomsPageTitle}
                onChange={(e) => setCms({ ...cms, roomsPageTitle: e.target.value })}
                className="w-full px-3 py-2 rounded border border-border bg-white text-charcoal"
              />
            </div>
            <div>
              <label className="block font-semibold text-warm-gray mb-1">Rooms Page Subtitle</label>
              <input
                type="text"
                value={cms.roomsPageSubtitle}
                onChange={(e) => setCms({ ...cms, roomsPageSubtitle: e.target.value })}
                className="w-full px-3 py-2 rounded border border-border bg-white text-charcoal"
              />
            </div>
            <div>
              <label className="block font-semibold text-warm-gray mb-1">Packages Page H1 Title</label>
              <input
                type="text"
                value={cms.packagesPageTitle}
                onChange={(e) => setCms({ ...cms, packagesPageTitle: e.target.value })}
                className="w-full px-3 py-2 rounded border border-border bg-white text-charcoal"
              />
            </div>
            <div>
              <label className="block font-semibold text-warm-gray mb-1">Packages Page Subtitle</label>
              <input
                type="text"
                value={cms.packagesPageSubtitle}
                onChange={(e) => setCms({ ...cms, packagesPageSubtitle: e.target.value })}
                className="w-full px-3 py-2 rounded border border-border bg-white text-charcoal"
              />
            </div>
            <div>
              <label className="block font-semibold text-warm-gray mb-1">Resort Experiences H1 Title</label>
              <input
                type="text"
                value={cms.resortPageTitle}
                onChange={(e) => setCms({ ...cms, resortPageTitle: e.target.value })}
                className="w-full px-3 py-2 rounded border border-border bg-white text-charcoal"
              />
            </div>
            <div>
              <label className="block font-semibold text-warm-gray mb-1">Resort Experiences Subtitle</label>
              <input
                type="text"
                value={cms.resortPageSubtitle}
                onChange={(e) => setCms({ ...cms, resortPageSubtitle: e.target.value })}
                className="w-full px-3 py-2 rounded border border-border bg-white text-charcoal"
              />
            </div>
            <div>
              <label className="block font-semibold text-warm-gray mb-1">Gallery H1 Title</label>
              <input
                type="text"
                value={cms.galleryPageTitle}
                onChange={(e) => setCms({ ...cms, galleryPageTitle: e.target.value })}
                className="w-full px-3 py-2 rounded border border-border bg-white text-charcoal"
              />
            </div>
            <div>
              <label className="block font-semibold text-warm-gray mb-1">Gallery Subtitle</label>
              <input
                type="text"
                value={cms.galleryPageSubtitle}
                onChange={(e) => setCms({ ...cms, galleryPageSubtitle: e.target.value })}
                className="w-full px-3 py-2 rounded border border-border bg-white text-charcoal"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-border space-y-3">
            <label className="block font-semibold text-warm-gray">
              <Phone className="size-3.5 inline mr-1 text-primary" /> Contact Page Concierge Notice (CKEditor 5)
            </label>
            <RichTextEditor
              value={cms.contactIntroHtml}
              onChange={(html) => setCms({ ...cms, contactIntroHtml: html })}
              minHeight={150}
              uploadCategory="resort"
            />
          </div>
        </div>
      )}
    </div>
  );
}
