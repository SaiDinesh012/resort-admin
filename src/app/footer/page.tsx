"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  UploadCloud,
  Globe,
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  Share2,
  LayoutTemplate,
  ShieldCheck,
  ExternalLink,
  Image as ImageIcon,
} from "lucide-react";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { getSiteSettings, saveSiteSettings } from "@/lib/api";
import { uploadImageFile } from "@/lib/mediaUpload";
import { useSiteSettings } from "@/context/SettingsContext";
import { SITE_NAME, SITE_ADDRESS, SITE_EMAIL, SITE_PHONE, SITE_TAGLINE } from "@/lib/constants";

interface FooterLink {
  id: string;
  label: string;
  href: string;
  visible: boolean;
}

interface PhoneEntry {
  id: string;
  label: string;
  number: string;
  visible: boolean;
}

interface CustomSocial {
  id: string;
  platform: string;
  url: string;
  visible: boolean;
}

const DEFAULT_QUICK_LINKS: FooterLink[] = [
  { id: "ql-1", label: "Home", href: "/", visible: true },
  { id: "ql-2", label: "Rooms & Suites", href: "/rooms", visible: true },
  { id: "ql-3", label: "Holiday Packages", href: "/packages", visible: true },
  { id: "ql-4", label: "Experiences", href: "/resort", visible: true },
  { id: "ql-5", label: "Resort Gallery", href: "/gallery", visible: true },
  { id: "ql-6", label: "About Resort", href: "/about", visible: true },
  { id: "ql-7", label: "Blog & Stories", href: "/blog", visible: true },
  { id: "ql-8", label: "Contact & Location", href: "/contact", visible: true },
];

export default function FooterManagementPage() {
  const { refreshSettings } = useSiteSettings();
  const logoInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );
  const [legalDocs, setLegalDocs] = useState<any[]>([]);

  const [footer, setFooter] = useState({
    siteName: SITE_NAME,
    logoUrl: "",
    tagline: SITE_TAGLINE,
    footerDescription:
      "<p>Nestled amidst the lush forests and tranquil canopy of Maredumilli, Royalgrandin Resort offers a refined sanctuary where luxury harmonizes with pristine nature.</p>",
    // Newsletter
    newsletterEnabled: true,
    newsletterBadge: "Exclusive Resort Updates",
    newsletterHeading: "Subscribe to our Newsletter",
    newsletterSubheading:
      "Seasonal offers, curated packages and resort stories — in your inbox.",
    newsletterPlaceholder: "Enter your email address",
    newsletterButtonText: "Subscribe",
    newsletterSuccessMessage:
      "Thank you for subscribing! Seasonal offers and resort stories will arrive in your inbox.",
    // Quick Links & Legal Headings
    footerQuickLinksTitle: "Quick Links",
    footerQuickLinks: DEFAULT_QUICK_LINKS,
    footerLegalTitle: "Policies & Legal",
    footerLegalOverrides: {} as Record<string, { visible: boolean; label?: string; order?: number }>,
    // Contact
    footerContactTitle: "Contact & Location",
    address: SITE_ADDRESS,
    googleMapsUrl: "https://maps.google.com/?q=Royalgrandin+Resort+Maredumilli+Andhra+Pradesh",
    email: SITE_EMAIL,
    footerPhones: [
      { id: "ph-1", label: "Reservations Desk", number: SITE_PHONE, visible: true },
      { id: "ph-2", label: "Concierge Desk", number: "+91 94949 12345", visible: true },
    ] as PhoneEntry[],
    whatsappNumber: "+91 98765 43210",
    whatsappLabel: "WhatsApp Concierge",
    // Social
    instagramUrl: "https://instagram.com/royalgrandinresorts",
    facebookUrl: "https://facebook.com/royalgrandinresorts",
    youtubeUrl: "https://youtube.com/@royalgrandinresorts",
    twitterUrl: "https://twitter.com/royalgrandin",
    tripadvisorUrl: "https://tripadvisor.com/royalgrandinresorts",
    linkedinUrl: "",
    customSocials: [] as CustomSocial[],
    // Bottom bar
    copyrightText: "© {year} {siteName}. All rights reserved.",
    footerLocationNote: "Maredumilli, East Godavari District, Andhra Pradesh, India",
    footerBottomNote: "",
    // Section toggles
    footerSections: {
      newsletter: true,
      brand: true,
      quickLinks: true,
      legalLinks: true,
      contact: true,
      social: true,
      bottomBar: true,
    },
  });

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const [data, legalRes] = await Promise.all([
          getSiteSettings("site_config"),
          fetch("/api/legal?status=all"),
        ]);

        if (legalRes.ok) {
          const lData = await legalRes.json();
          if (Array.isArray(lData)) setLegalDocs(lData);
        }

        if (data && typeof data === "object") {
          const phones: PhoneEntry[] =
            Array.isArray(data.footerPhones) && data.footerPhones.length > 0
              ? data.footerPhones.map((p: any, idx: number) => ({
                  id: p.id || `ph-${idx + 1}`,
                  label: p.label || (idx === 0 ? "Primary Desk" : "Alternate Desk"),
                  number: p.number || "",
                  visible: p.visible !== false,
                }))
              : [
                  {
                    id: "ph-1",
                    label: "Reservations Desk",
                    number: data.phone || SITE_PHONE,
                    visible: true,
                  },
                  ...(data.alternatePhone
                    ? [
                        {
                          id: "ph-2",
                          label: "Concierge Desk",
                          number: data.alternatePhone,
                          visible: true,
                        },
                      ]
                    : []),
                ];

          setFooter((prev) => ({
            ...prev,
            siteName: data.siteName || prev.siteName,
            logoUrl: data.logoUrl ?? prev.logoUrl,
            tagline: data.tagline || prev.tagline,
            footerDescription: data.footerDescription || data.description || prev.footerDescription,
            newsletterEnabled: data.newsletterEnabled !== false,
            newsletterBadge: data.newsletterBadge ?? prev.newsletterBadge,
            newsletterHeading: data.newsletterHeading || prev.newsletterHeading,
            newsletterSubheading: data.newsletterSubheading || prev.newsletterSubheading,
            newsletterPlaceholder: data.newsletterPlaceholder || prev.newsletterPlaceholder,
            newsletterButtonText: data.newsletterButtonText || prev.newsletterButtonText,
            newsletterSuccessMessage:
              data.newsletterSuccessMessage || prev.newsletterSuccessMessage,
            footerQuickLinksTitle: data.footerQuickLinksTitle || prev.footerQuickLinksTitle,
            footerQuickLinks:
              Array.isArray(data.footerQuickLinks) && data.footerQuickLinks.length > 0
                ? data.footerQuickLinks
                : prev.footerQuickLinks,
            footerLegalTitle: data.footerLegalTitle || prev.footerLegalTitle,
            footerLegalOverrides: data.footerLegalOverrides || prev.footerLegalOverrides,
            footerContactTitle: data.footerContactTitle || prev.footerContactTitle,
            address: data.address || prev.address,
            googleMapsUrl: data.googleMapsUrl || prev.googleMapsUrl,
            email: data.email || prev.email,
            footerPhones: phones,
            whatsappNumber: data.whatsappNumber || prev.whatsappNumber,
            whatsappLabel: data.whatsappLabel || prev.whatsappLabel,
            instagramUrl: data.instagramUrl ?? prev.instagramUrl,
            facebookUrl: data.facebookUrl ?? prev.facebookUrl,
            youtubeUrl: data.youtubeUrl ?? prev.youtubeUrl,
            twitterUrl: data.twitterUrl ?? prev.twitterUrl,
            tripadvisorUrl: data.tripadvisorUrl ?? prev.tripadvisorUrl,
            linkedinUrl: data.linkedinUrl ?? prev.linkedinUrl,
            customSocials: Array.isArray(data.customSocials) ? data.customSocials : [],
            copyrightText: data.copyrightText || prev.copyrightText,
            footerLocationNote: data.footerLocationNote || prev.footerLocationNote,
            footerBottomNote: data.footerBottomNote || "",
            footerSections: {
              ...prev.footerSections,
              ...(data.footerSections || {}),
            },
          }));
        }
      } catch (err: any) {
        setStatusMsg({ type: "error", text: err.message || "Failed to load footer settings." });
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingLogo(true);
      setStatusMsg(null);
      const uploaded = await uploadImageFile(file, {
        category: "branding",
        title: `${footer.siteName} Logo`,
        altText: `${footer.siteName} Logo`,
      });
      setFooter((prev) => ({ ...prev, logoUrl: uploaded.url }));
      setStatusMsg({
        type: "success",
        text: `Logo uploaded via ${uploaded.storageProvider.toUpperCase()} (${uploaded.url}). Click Publish Changes to apply across website.`,
      });
    } catch (err: any) {
      setStatusMsg({ type: "error", text: err.message || "Logo upload failed." });
    } finally {
      setUploadingLogo(false);
    }
  };

  const validateFooter = (): string | null => {
    if (footer.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(footer.email.trim())) {
      return "Please enter a valid contact email address.";
    }
    const urlFields = [
      { name: "Google Maps URL", val: footer.googleMapsUrl },
      { name: "Instagram URL", val: footer.instagramUrl },
      { name: "Facebook URL", val: footer.facebookUrl },
      { name: "YouTube URL", val: footer.youtubeUrl },
      { name: "Twitter/X URL", val: footer.twitterUrl },
      { name: "TripAdvisor URL", val: footer.tripadvisorUrl },
      { name: "LinkedIn URL", val: footer.linkedinUrl },
    ];
    for (const u of urlFields) {
      if (u.val && !/^https?:\/\//i.test(u.val.trim())) {
        return `${u.name} must start with http:// or https://`;
      }
    }
    for (const link of footer.footerQuickLinks) {
      if (!link.label.trim() || !link.href.trim()) {
        return "All quick links must have both a label and a destination URL.";
      }
    }
    for (const ph of footer.footerPhones) {
      if (!ph.number.trim()) {
        return "Phone numbers cannot be blank. Remove empty entries instead.";
      }
    }
    return null;
  };

  const handleSave = async () => {
    const validationErr = validateFooter();
    if (validationErr) {
      setStatusMsg({ type: "error", text: validationErr });
      return;
    }

    try {
      setSaving(true);
      setStatusMsg(null);
      const visiblePhones = footer.footerPhones.filter((p) => p.visible);
      const payload = {
        ...footer,
        phone: visiblePhones[0]?.number || footer.footerPhones[0]?.number || SITE_PHONE,
        alternatePhone: visiblePhones[1]?.number || footer.footerPhones[1]?.number || "",
      };

      await saveSiteSettings(payload, "site_config");
      await refreshSettings();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("resort-settings-updated"));
      }
      setStatusMsg({
        type: "success",
        text: "Footer configuration published successfully to MongoDB and live website!",
      });
    } catch (err: any) {
      setStatusMsg({ type: "error", text: err.message || "Failed to save footer settings." });
    } finally {
      setSaving(false);
    }
  };

  const moveItem = <T,>(list: T[], index: number, direction: -1 | 1): T[] => {
    const target = index + direction;
    if (target < 0 || target >= list.length) return list;
    const copy = [...list];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    return copy;
  };

  const cleanWa = (footer.whatsappNumber || "").replace(/[^0-9]/g, "");
  const previewWaHref = cleanWa
    ? `https://wa.me/${cleanWa}?text=${encodeURIComponent(`Hello ${footer.siteName}, I would like to inquire about reservations.`)}`
    : "";

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-warm-gray gap-3">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-xs font-medium">Loading Footer Management Studio...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-16">
      {/* Sticky Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-surface p-5 rounded-xl border border-border shadow-card">
        <div>
          <h1 className="font-serif text-2xl font-bold text-charcoal">
            Footer Management Studio
          </h1>
          <p className="text-xs text-warm-gray mt-1">
            Control every column, link, phone number, newsletter strip, social channel, and section visibility on royalgrandin.com
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowPreview(!showPreview)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-border bg-background hover:bg-surface text-charcoal text-xs font-semibold transition-colors cursor-pointer"
          >
            {showPreview ? <EyeOff className="size-4" /> : <Eye className="size-4 text-primary" />}
            <span>{showPreview ? "Hide Preview" : "Live Preview"}</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary hover:bg-primary-dark text-white text-xs font-semibold transition-colors shadow-sm cursor-pointer disabled:opacity-60"
          >
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4 text-accent" />}
            <span>{saving ? "Publishing..." : "Publish Footer Changes"}</span>
          </button>
        </div>
      </div>

      {/* Status Notification */}
      {statusMsg && (
        <div
          className={`p-4 rounded-xl border text-xs flex items-center gap-2.5 font-medium ${
            statusMsg.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {statusMsg.type === "success" ? (
            <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="size-4 shrink-0 text-red-600" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Interactive Live Footer Preview */}
      {showPreview && (
        <div className="rounded-xl overflow-hidden border-2 border-accent/40 shadow-panel">
          <div className="bg-charcoal text-white px-4 py-2 flex items-center justify-between text-[11px]">
            <span className="font-semibold uppercase tracking-wider text-accent">
              Live Public Footer Preview (Before / After Publish)
            </span>
            <a
              href={process.env.NEXT_PUBLIC_SITE_URL || "https://royalgrandin.com"}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-white/70 hover:text-accent"
            >
              Open Live Site <ExternalLink className="size-3" />
            </a>
          </div>
          <div className="bg-primary-dark text-white text-xs">
            {footer.footerSections.newsletter && footer.newsletterEnabled && (
              <div className="border-b border-white/10 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  {footer.newsletterBadge && (
                    <span className="inline-block px-2 py-0.5 rounded-full bg-accent/20 text-accent text-[10px] font-semibold uppercase mb-1">
                      {footer.newsletterBadge}
                    </span>
                  )}
                  <h3 className="font-serif text-lg text-white">{footer.newsletterHeading}</h3>
                  <div
                    className="text-white/60 text-xs mt-1 prose prose-invert max-w-md"
                    dangerouslySetInnerHTML={{ __html: footer.newsletterSubheading }}
                  />
                </div>
                <div className="flex gap-2">
                  <input
                    readOnly
                    placeholder={footer.newsletterPlaceholder}
                    className="px-3 py-2 rounded bg-white/10 border border-white/15 text-white placeholder:text-white/40 text-xs w-56"
                  />
                  <span className="px-4 py-2 rounded bg-accent text-white font-semibold uppercase text-[11px]">
                    {footer.newsletterButtonText}
                  </span>
                </div>
              </div>
            )}

            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {footer.footerSections.brand && (
                <div className="space-y-2.5">
                  {footer.logoUrl ? (
                    <img
                      src={footer.logoUrl}
                      alt={footer.siteName}
                      className="max-h-10 object-contain"
                    />
                  ) : (
                    <div className="font-serif text-lg text-white">{footer.siteName}</div>
                  )}
                  <div
                    className="text-white/60 text-xs leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: footer.footerDescription }}
                  />
                  {footer.tagline && (
                    <p className="text-accent/80 italic text-[11px]">&ldquo;{footer.tagline}&rdquo;</p>
                  )}
                  {footer.footerSections.social && (
                    <div className="flex flex-wrap gap-1.5 pt-1 text-[10px] text-white/70">
                      {footer.instagramUrl && <span className="px-2 py-1 rounded bg-white/10">Instagram</span>}
                      {footer.facebookUrl && <span className="px-2 py-1 rounded bg-white/10">Facebook</span>}
                      {footer.youtubeUrl && <span className="px-2 py-1 rounded bg-white/10">YouTube</span>}
                      {footer.twitterUrl && <span className="px-2 py-1 rounded bg-white/10">X</span>}
                      {footer.tripadvisorUrl && <span className="px-2 py-1 rounded bg-white/10">TripAdvisor</span>}
                      {footer.linkedinUrl && <span className="px-2 py-1 rounded bg-white/10">LinkedIn</span>}
                    </div>
                  )}
                </div>
              )}

              {footer.footerSections.quickLinks && (
                <div>
                  <h4 className="uppercase tracking-widest text-[11px] font-semibold mb-3 text-white">
                    {footer.footerQuickLinksTitle}
                  </h4>
                  <ul className="space-y-1.5 text-white/60">
                    {footer.footerQuickLinks
                      .filter((l) => l.visible)
                      .map((l) => (
                        <li key={l.id}>{l.label}</li>
                      ))}
                  </ul>
                </div>
              )}

              {footer.footerSections.legalLinks && (
                <div>
                  <h4 className="uppercase tracking-widest text-[11px] font-semibold mb-3 text-white">
                    {footer.footerLegalTitle}
                  </h4>
                  <ul className="space-y-1.5 text-white/60">
                    {legalDocs
                      .filter((d) => d.status === "published" && footer.footerLegalOverrides[d.slug]?.visible !== false)
                      .map((d) => (
                        <li key={d.slug}>{footer.footerLegalOverrides[d.slug]?.label || d.title}</li>
                      ))}
                  </ul>
                </div>
              )}

              {footer.footerSections.contact && (
                <div className="space-y-2 text-white/65">
                  <h4 className="uppercase tracking-widest text-[11px] font-semibold mb-3 text-white">
                    {footer.footerContactTitle}
                  </h4>
                  <p>{footer.address}</p>
                  {footer.footerPhones
                    .filter((p) => p.visible)
                    .map((p) => (
                      <p key={p.id}>
                        {p.number} <span className="text-white/40">({p.label})</span>
                      </p>
                    ))}
                  <p>{footer.email}</p>
                  {previewWaHref && (
                    <p className="text-emerald-400 font-medium">{footer.whatsappLabel}</p>
                  )}
                </div>
              )}
            </div>

            {footer.footerSections.bottomBar && (
              <div className="border-t border-white/10 px-6 py-3 flex flex-col sm:flex-row justify-between text-[11px] text-white/50">
                <span>
                  {footer.copyrightText
                    .replace("{year}", String(new Date().getFullYear()))
                    .replace("{siteName}", footer.siteName)}
                </span>
                <span>{footer.footerLocationNote}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Section Visibility Controls */}
      <div className="bg-surface rounded-xl border border-border p-5 shadow-card">
        <div className="flex items-center gap-2 text-primary font-bold text-sm mb-3">
          <LayoutTemplate className="size-4" /> Enable / Disable Individual Footer Sections
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 text-xs">
          {[
            { key: "newsletter", label: "Newsletter Strip" },
            { key: "brand", label: "Brand & Logo" },
            { key: "social", label: "Social Icons" },
            { key: "quickLinks", label: "Quick Links" },
            { key: "legalLinks", label: "Policies & Legal" },
            { key: "contact", label: "Contact Column" },
            { key: "bottomBar", label: "Copyright Bar" },
          ].map((sec) => {
            const active = (footer.footerSections as any)[sec.key] !== false;
            return (
              <label
                key={sec.key}
                className={`flex items-center justify-between gap-2 p-2.5 rounded-lg border cursor-pointer transition-colors ${
                  active ? "bg-primary/5 border-primary/30 text-charcoal" : "bg-background border-border text-warm-gray"
                }`}
              >
                <span className="font-semibold text-[11px]">{sec.label}</span>
                <input
                  type="checkbox"
                  checked={active}
                  onChange={() =>
                    setFooter((prev) => ({
                      ...prev,
                      newsletterEnabled:
                        sec.key === "newsletter" ? !active : prev.newsletterEnabled,
                      footerSections: {
                        ...prev.footerSections,
                        [sec.key]: !active,
                      },
                    }))
                  }
                  className="size-4 accent-primary"
                />
              </label>
            );
          })}
        </div>
      </div>

      {/* Main Builder Grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* 1. Brand Logo, Tagline & CKEditor Description */}
        <div className="bg-surface rounded-xl border border-border p-6 shadow-card space-y-4">
          <div className="flex items-center gap-2 text-primary font-bold text-sm">
            <ImageIcon className="size-4" /> Resort Logo, Description & Tagline
          </div>

          <div className="p-4 rounded-lg border border-border bg-background flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="h-16 w-36 rounded border border-border bg-primary-dark flex items-center justify-center p-2 overflow-hidden">
              {footer.logoUrl ? (
                <img src={footer.logoUrl} alt="Logo" className="max-h-12 max-w-full object-contain" />
              ) : (
                <span className="text-white/60 text-[11px]">Text Logo Active</span>
              )}
            </div>
            <div className="space-y-2 flex-1 text-xs">
              <div className="flex flex-wrap gap-2">
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  disabled={uploadingLogo}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-primary text-white font-semibold hover:bg-primary-dark cursor-pointer disabled:opacity-50"
                >
                  {uploadingLogo ? <Loader2 className="size-3.5 animate-spin" /> : <UploadCloud className="size-3.5" />}
                  <span>{uploadingLogo ? "Uploading..." : "Upload Logo (S3 / CDN)"}</span>
                </button>
                {footer.logoUrl && (
                  <button
                    type="button"
                    onClick={() => setFooter({ ...footer, logoUrl: "" })}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded border border-red-200 text-red-600 hover:bg-red-50 font-semibold cursor-pointer"
                  >
                    <Trash2 className="size-3.5" /> Remove
                  </button>
                )}
              </div>
              <input
                type="text"
                value={footer.logoUrl}
                onChange={(e) => setFooter({ ...footer, logoUrl: e.target.value })}
                placeholder="Or paste CloudFront / S3 / HTTPS logo URL"
                className="w-full px-3 py-1.5 rounded border border-border bg-white text-charcoal font-mono text-[11px]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-warm-gray mb-1">
              Resort Tagline
            </label>
            <input
              type="text"
              value={footer.tagline}
              onChange={(e) => setFooter({ ...footer, tagline: e.target.value })}
              className="w-full px-3 py-2 rounded border border-border text-xs text-charcoal bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-warm-gray mb-1.5">
              Footer Brand Description (CKEditor 5 Rich Text)
            </label>
            <RichTextEditor
              value={footer.footerDescription}
              onChange={(html) => setFooter({ ...footer, footerDescription: html })}
              minHeight={160}
              uploadCategory="branding"
              placeholder="Write your footer brand description..."
            />
          </div>
        </div>

        {/* 2. Newsletter Section Settings */}
        <div className="bg-surface rounded-xl border border-border p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-primary font-bold text-sm">
              <Mail className="size-4" /> Newsletter Banner Configuration
            </div>
            <Link
              href="/subscriptions"
              className="text-xs text-accent font-semibold hover:underline"
            >
              View Subscribers →
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-warm-gray mb-1">Badge Label (optional)</label>
              <input
                type="text"
                value={footer.newsletterBadge}
                onChange={(e) => setFooter({ ...footer, newsletterBadge: e.target.value })}
                className="w-full px-3 py-2 rounded border border-border bg-white text-charcoal"
              />
            </div>
            <div>
              <label className="block font-semibold text-warm-gray mb-1">Newsletter Heading</label>
              <input
                type="text"
                value={footer.newsletterHeading}
                onChange={(e) => setFooter({ ...footer, newsletterHeading: e.target.value })}
                className="w-full px-3 py-2 rounded border border-border bg-white text-charcoal"
              />
            </div>
            <div>
              <label className="block font-semibold text-warm-gray mb-1">Input Placeholder</label>
              <input
                type="text"
                value={footer.newsletterPlaceholder}
                onChange={(e) => setFooter({ ...footer, newsletterPlaceholder: e.target.value })}
                className="w-full px-3 py-2 rounded border border-border bg-white text-charcoal"
              />
            </div>
            <div>
              <label className="block font-semibold text-warm-gray mb-1">Submit Button Label</label>
              <input
                type="text"
                value={footer.newsletterButtonText}
                onChange={(e) => setFooter({ ...footer, newsletterButtonText: e.target.value })}
                className="w-full px-3 py-2 rounded border border-border bg-white text-charcoal"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-warm-gray mb-1.5">
              Newsletter Description (CKEditor 5)
            </label>
            <RichTextEditor
              value={footer.newsletterSubheading}
              onChange={(html) => setFooter({ ...footer, newsletterSubheading: html })}
              minHeight={130}
              uploadCategory="resort"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-warm-gray mb-1">
              Success Confirmation Message
            </label>
            <input
              type="text"
              value={footer.newsletterSuccessMessage}
              onChange={(e) => setFooter({ ...footer, newsletterSuccessMessage: e.target.value })}
              className="w-full px-3 py-2 rounded border border-border bg-white text-xs text-charcoal"
            />
          </div>
        </div>

        {/* 3. Quick Links Builder (Add, Edit, Delete, Reorder, Visibility) */}
        <div className="bg-surface rounded-xl border border-border p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-primary font-bold text-sm">
              <Globe className="size-4" /> Quick Links Manager
            </div>
            <button
              type="button"
              onClick={() =>
                setFooter((prev) => ({
                  ...prev,
                  footerQuickLinks: [
                    ...prev.footerQuickLinks,
                    { id: `ql-${Date.now()}`, label: "New Link", href: "/", visible: true },
                  ],
                }))
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-primary text-white text-xs font-semibold hover:bg-primary-dark cursor-pointer"
            >
              <Plus className="size-3.5" /> Add Link
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-warm-gray mb-1">Column Title</label>
            <input
              type="text"
              value={footer.footerQuickLinksTitle}
              onChange={(e) => setFooter({ ...footer, footerQuickLinksTitle: e.target.value })}
              className="w-full px-3 py-2 rounded border border-border bg-white text-xs text-charcoal"
            />
          </div>

          <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
            {footer.footerQuickLinks.map((link, idx) => (
              <div
                key={link.id}
                className="flex flex-wrap sm:flex-nowrap items-center gap-2 p-2.5 rounded-lg border border-border bg-background text-xs"
              >
                <input
                  type="text"
                  value={link.label}
                  onChange={(e) => {
                    const updated = [...footer.footerQuickLinks];
                    updated[idx] = { ...link, label: e.target.value };
                    setFooter({ ...footer, footerQuickLinks: updated });
                  }}
                  placeholder="Label"
                  className="flex-1 min-w-[110px] px-2.5 py-1.5 rounded border border-border bg-white text-charcoal"
                />
                <input
                  type="text"
                  value={link.href}
                  onChange={(e) => {
                    const updated = [...footer.footerQuickLinks];
                    updated[idx] = { ...link, href: e.target.value };
                    setFooter({ ...footer, footerQuickLinks: updated });
                  }}
                  placeholder="/path"
                  className="flex-1 min-w-[110px] px-2.5 py-1.5 rounded border border-border bg-white font-mono text-[11px] text-charcoal"
                />
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setFooter({
                        ...footer,
                        footerQuickLinks: moveItem(footer.footerQuickLinks, idx, -1),
                      })
                    }
                    disabled={idx === 0}
                    className="p-1.5 rounded border border-border bg-white hover:bg-background disabled:opacity-40 cursor-pointer"
                    title="Move Up"
                  >
                    <ArrowUp className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setFooter({
                        ...footer,
                        footerQuickLinks: moveItem(footer.footerQuickLinks, idx, 1),
                      })
                    }
                    disabled={idx === footer.footerQuickLinks.length - 1}
                    className="p-1.5 rounded border border-border bg-white hover:bg-background disabled:opacity-40 cursor-pointer"
                    title="Move Down"
                  >
                    <ArrowDown className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const updated = [...footer.footerQuickLinks];
                      updated[idx] = { ...link, visible: !link.visible };
                      setFooter({ ...footer, footerQuickLinks: updated });
                    }}
                    className={`p-1.5 rounded border cursor-pointer ${
                      link.visible
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-border bg-white text-warm-gray"
                    }`}
                    title={link.visible ? "Visible in Footer" : "Hidden"}
                  >
                    {link.visible ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!confirm(`Delete quick link "${link.label}"?`)) return;
                      setFooter({
                        ...footer,
                        footerQuickLinks: footer.footerQuickLinks.filter((_, i) => i !== idx),
                      });
                    }}
                    className="p-1.5 rounded border border-red-200 bg-white text-red-600 hover:bg-red-50 cursor-pointer"
                    title="Delete Link"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4. Policies & Legal Links Control */}
        <div className="bg-surface rounded-xl border border-border p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-primary font-bold text-sm">
              <ShieldCheck className="size-4" /> Policies & Legal Links
            </div>
            <Link href="/legal" className="text-xs text-accent font-semibold hover:underline">
              Edit Policy Content →
            </Link>
          </div>

          <div>
            <label className="block text-xs font-semibold text-warm-gray mb-1">Column Title</label>
            <input
              type="text"
              value={footer.footerLegalTitle}
              onChange={(e) => setFooter({ ...footer, footerLegalTitle: e.target.value })}
              className="w-full px-3 py-2 rounded border border-border bg-white text-xs text-charcoal"
            />
          </div>

          <div className="space-y-2">
            {legalDocs.map((doc) => {
              const ov = footer.footerLegalOverrides[doc.slug] || { visible: true, label: doc.title };
              const isVisible = ov.visible !== false;
              return (
                <div
                  key={doc.slug}
                  className="flex items-center justify-between gap-3 p-3 rounded-lg border border-border bg-background text-xs"
                >
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] text-primary">/legal/{doc.slug}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase ${
                          doc.status === "published"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {doc.status}
                      </span>
                    </div>
                    <input
                      type="text"
                      value={ov.label ?? doc.title}
                      onChange={(e) =>
                        setFooter({
                          ...footer,
                          footerLegalOverrides: {
                            ...footer.footerLegalOverrides,
                            [doc.slug]: { ...ov, label: e.target.value },
                          },
                        })
                      }
                      className="w-full px-2.5 py-1 rounded border border-border bg-white text-charcoal text-xs"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setFooter({
                        ...footer,
                        footerLegalOverrides: {
                          ...footer.footerLegalOverrides,
                          [doc.slug]: { ...ov, visible: !isVisible },
                        },
                      })
                    }
                    className={`p-2 rounded border cursor-pointer ${
                      isVisible
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-border bg-white text-warm-gray"
                    }`}
                  >
                    {isVisible ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* 5. Contact, Multiple Phones, WhatsApp & Directions */}
        <div className="bg-surface rounded-xl border border-border p-6 shadow-card space-y-4">
          <div className="flex items-center gap-2 text-primary font-bold text-sm">
            <MapPin className="size-4" /> Contact Details, Phones & WhatsApp
          </div>

          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-warm-gray mb-1">Column Title</label>
              <input
                type="text"
                value={footer.footerContactTitle}
                onChange={(e) => setFooter({ ...footer, footerContactTitle: e.target.value })}
                className="w-full px-3 py-2 rounded border border-border bg-white text-charcoal"
              />
            </div>
            <div>
              <label className="block font-semibold text-warm-gray mb-1">Contact Email</label>
              <input
                type="email"
                value={footer.email}
                onChange={(e) => setFooter({ ...footer, email: e.target.value })}
                className="w-full px-3 py-2 rounded border border-border bg-white text-charcoal"
              />
            </div>
          </div>

          <div className="text-xs space-y-3">
            <div>
              <label className="block font-semibold text-warm-gray mb-1">Resort Address</label>
              <textarea
                rows={2}
                value={footer.address}
                onChange={(e) => setFooter({ ...footer, address: e.target.value })}
                className="w-full px-3 py-2 rounded border border-border bg-white text-charcoal"
              />
            </div>
            <div>
              <label className="block font-semibold text-warm-gray mb-1">Google Maps Directions URL</label>
              <input
                type="url"
                value={footer.googleMapsUrl}
                onChange={(e) => setFooter({ ...footer, googleMapsUrl: e.target.value })}
                className="w-full px-3 py-2 rounded border border-border bg-white font-mono text-[11px] text-charcoal"
              />
            </div>
          </div>

          {/* Multiple Phones */}
          <div className="space-y-2 pt-2 border-t border-border">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-charcoal flex items-center gap-1.5">
                <Phone className="size-3.5 text-primary" /> Phone Numbers
              </span>
              <button
                type="button"
                onClick={() =>
                  setFooter((prev) => ({
                    ...prev,
                    footerPhones: [
                      ...prev.footerPhones,
                      { id: `ph-${Date.now()}`, label: "Front Desk", number: "+91 ", visible: true },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-primary text-white text-[11px] font-semibold cursor-pointer"
              >
                <Plus className="size-3" /> Add Phone
              </button>
            </div>
            {footer.footerPhones.map((ph, idx) => (
              <div key={ph.id} className="flex items-center gap-2 text-xs">
                <input
                  type="text"
                  value={ph.label}
                  onChange={(e) => {
                    const updated = [...footer.footerPhones];
                    updated[idx] = { ...ph, label: e.target.value };
                    setFooter({ ...footer, footerPhones: updated });
                  }}
                  placeholder="Label (e.g. Reservations)"
                  className="w-36 px-2.5 py-1.5 rounded border border-border bg-white text-charcoal"
                />
                <input
                  type="text"
                  value={ph.number}
                  onChange={(e) => {
                    const updated = [...footer.footerPhones];
                    updated[idx] = { ...ph, number: e.target.value };
                    setFooter({ ...footer, footerPhones: updated });
                  }}
                  placeholder="+91 98765 43210"
                  className="flex-1 px-2.5 py-1.5 rounded border border-border bg-white text-charcoal"
                />
                <button
                  type="button"
                  onClick={() => {
                    const updated = [...footer.footerPhones];
                    updated[idx] = { ...ph, visible: !ph.visible };
                    setFooter({ ...footer, footerPhones: updated });
                  }}
                  className={`p-1.5 rounded border cursor-pointer ${
                    ph.visible
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-border bg-white text-warm-gray"
                  }`}
                >
                  {ph.visible ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (footer.footerPhones.length <= 1) return;
                    setFooter({
                      ...footer,
                      footerPhones: footer.footerPhones.filter((_, i) => i !== idx),
                    });
                  }}
                  disabled={footer.footerPhones.length <= 1}
                  className="p-1.5 rounded border border-red-200 text-red-600 disabled:opacity-40 cursor-pointer"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* WhatsApp */}
          <div className="grid sm:grid-cols-2 gap-3 pt-2 border-t border-border text-xs">
            <div>
              <label className="block font-semibold text-warm-gray mb-1">
                <MessageCircle className="size-3 inline mr-1 text-emerald-600" />
                WhatsApp Number
              </label>
              <input
                type="text"
                value={footer.whatsappNumber}
                onChange={(e) => setFooter({ ...footer, whatsappNumber: e.target.value })}
                className="w-full px-3 py-2 rounded border border-border bg-white text-charcoal"
              />
            </div>
            <div>
              <label className="block font-semibold text-warm-gray mb-1">WhatsApp Button Label</label>
              <input
                type="text"
                value={footer.whatsappLabel}
                onChange={(e) => setFooter({ ...footer, whatsappLabel: e.target.value })}
                className="w-full px-3 py-2 rounded border border-border bg-white text-charcoal"
              />
            </div>
          </div>
          {previewWaHref && (
            <p className="text-[11px] font-mono text-warm-gray truncate">
              Active Link: <span className="text-primary">{previewWaHref}</span>
            </p>
          )}
        </div>

        {/* 6. Social Media & Bottom Bar */}
        <div className="bg-surface rounded-xl border border-border p-6 shadow-card space-y-4">
          <div className="flex items-center gap-2 text-primary font-bold text-sm">
            <Share2 className="size-4" /> Social Media & Bottom Bar
          </div>

          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            {[
              { key: "instagramUrl", label: "Instagram URL" },
              { key: "facebookUrl", label: "Facebook URL" },
              { key: "youtubeUrl", label: "YouTube URL" },
              { key: "twitterUrl", label: "X / Twitter URL" },
              { key: "tripadvisorUrl", label: "TripAdvisor URL" },
              { key: "linkedinUrl", label: "LinkedIn URL" },
            ].map((soc) => (
              <div key={soc.key}>
                <label className="block font-semibold text-warm-gray mb-1">{soc.label}</label>
                <input
                  type="url"
                  value={(footer as any)[soc.key] || ""}
                  onChange={(e) => setFooter({ ...footer, [soc.key]: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded border border-border bg-white font-mono text-[11px] text-charcoal"
                />
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-border space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-warm-gray mb-1">
                Copyright Notice (supports &#123;year&#125; and &#123;siteName&#125;)
              </label>
              <input
                type="text"
                value={footer.copyrightText}
                onChange={(e) => setFooter({ ...footer, copyrightText: e.target.value })}
                className="w-full px-3 py-2 rounded border border-border bg-white text-charcoal"
              />
            </div>
            <div>
              <label className="block font-semibold text-warm-gray mb-1">Bottom Bar Location</label>
              <input
                type="text"
                value={footer.footerLocationNote}
                onChange={(e) => setFooter({ ...footer, footerLocationNote: e.target.value })}
                className="w-full px-3 py-2 rounded border border-border bg-white text-charcoal"
              />
            </div>
            <div>
              <label className="block font-semibold text-warm-gray mb-1.5">
                Optional Rich-Text Footer Legal/Notice Strip (CKEditor 5)
              </label>
              <RichTextEditor
                value={footer.footerBottomNote}
                onChange={(html) => setFooter({ ...footer, footerBottomNote: html })}
                minHeight={110}
                placeholder="Optional disclaimer, GST / tourism registration notice..."
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
