import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Setting from "@/lib/models/Setting";
import cloudinary from "@/lib/cloudinary";
import { requireAdminApi } from "@/lib/auth";
import { isS3Configured, uploadBufferToS3 } from "@/lib/s3";
import { sanitizeRichText } from "@/lib/sanitize";

const INITIAL_SITE_CONFIG = {
  siteName: "Royalgrandin Resort",
  tagline: "Stay Once, Carry Memories Forever",
  description:
    "Nestled amidst the lush forests and serene landscapes of Maredumilli, Royalgrandin Resort offers an unparalleled luxury escape where royalty meets the wild.",
  footerDescription:
    "<p>Nestled amidst the lush forests and tranquil canopy of Maredumilli, Royalgrandin Resort offers a refined sanctuary where luxury harmonizes with pristine nature.</p>",
  logoUrl: "",
  phone: "+91 98765 43210",
  alternatePhone: "+91 94949 12345",
  footerPhones: [
    { label: "Reservations Desk", number: "+91 98765 43210", visible: true },
    { label: "Concierge", number: "+91 94949 12345", visible: true },
  ],
  email: "reservations@royalgrandin.com",
  address: "Maredumilli, East Godavari District, Andhra Pradesh 533288, India",
  googleMapsUrl: "https://maps.google.com/?q=Royalgrandin+Resort+Maredumilli+Andhra+Pradesh",
  instagramUrl: "https://instagram.com/royalgrandinresorts",
  facebookUrl: "https://facebook.com/royalgrandinresorts",
  youtubeUrl: "https://youtube.com/@royalgrandinresorts",
  whatsappNumber: "+91 98765 43210",
  whatsappLabel: "WhatsApp Concierge",
  twitterUrl: "https://twitter.com/royalgrandin",
  tripadvisorUrl: "",
  linkedinUrl: "",
  newsletterEnabled: true,
  newsletterHeading: "Subscribe to our Newsletter",
  newsletterSubheading: "Seasonal offers, curated packages and resort stories — in your inbox.",
  newsletterPlaceholder: "Enter your email address",
  newsletterButtonText: "Subscribe",
  copyrightText: "© {year} {siteName}. All rights reserved.",
  footerLocationNote: "Maredumilli, East Godavari District, Andhra Pradesh, India",
  footerSections: {
    newsletter: true,
    brand: true,
    quickLinks: true,
    legalLinks: true,
    contact: true,
    social: true,
    bottomBar: true,
  },
  taxRate: 18,
  currency: "INR",
  checkInTime: "02:00 PM",
  checkOutTime: "11:00 AM",
  heroImage: "https://images.unsplash.com/photo-1448375240586-882707db888b?w=1920&q=90",
  heroTitle: "Where Royalty Meets the Wild",
  heroSubtitle:
    "A luxurious retreat surrounded by lush forests, misty hills and the untouched beauty of Maredumilli.",
};

export async function GET(request: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const key = searchParams.get("key") || "site_config";

    let setting = await Setting.findOne({ key });

    if (!setting) {
      if (key === "site_config") {
        setting = await Setting.create({ key, value: INITIAL_SITE_CONFIG });
        return NextResponse.json(setting.value);
      }
      return NextResponse.json(key === "seo_config" ? [] : {});
    }

    // Do not apply site_config migrations to seo_config, cms_pages, etc.
    if (key !== "site_config") {
      return NextResponse.json(setting.value);
    }

    const val = (
      setting.value && typeof setting.value === "object" && !Array.isArray(setting.value)
        ? { ...setting.value }
        : { ...INITIAL_SITE_CONFIG }
    ) as Record<string, any>;
    let needsMigration = false;

    if (
      val.siteName === "Vanapriya Resort" ||
      val.siteName === "Royal Gradin" ||
      val.siteName === "Royal Grand IN Resorts" ||
      !val.siteName
    ) {
      val.siteName = "Royalgrandin Resort";
      needsMigration = true;
    }
    if (
      val.tagline === "Where Wilderness Meets Luxury" ||
      val.tagline === "Mothugudem, Andhra Pradesh" ||
      !val.tagline
    ) {
      val.tagline = "Stay Once, Carry Memories Forever";
      needsMigration = true;
    }
    if (
      val.email === "reservations@vanapriya.com" ||
      val.email === "reservations@royalgradin.com" ||
      !val.email
    ) {
      val.email = "reservations@royalgrandin.com";
      needsMigration = true;
    }
    if (
      !val.address ||
      val.address.includes("Chikmagalur") ||
      val.address.includes("Mothugudem")
    ) {
      val.address = "Maredumilli, East Godavari District, Andhra Pradesh 533288, India";
      needsMigration = true;
    }
    if (
      !val.heroTitle ||
      val.heroTitle.includes("Western Ghats") ||
      val.heroTitle.includes("Royal Gradin")
    ) {
      val.heroTitle = "Where Royalty Meets the Wild";
      val.heroSubtitle =
        "A luxurious retreat surrounded by lush forests, misty hills and the untouched beauty of Maredumilli.";
      needsMigration = true;
    }

    if (needsMigration) {
      await Setting.findOneAndUpdate({ key }, { value: val }, { new: true });
    }

    return NextResponse.json(val);
  } catch (error: any) {
    console.error("Error fetching settings:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch settings" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const authError = await requireAdminApi(request);
  if (authError) return authError;

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const key = searchParams.get("key") || "site_config";
    const incoming = await request.json();

    if (Array.isArray(incoming)) {
      const setting = await Setting.findOneAndUpdate(
        { key },
        { key, value: incoming },
        { upsert: true, new: true }
      );
      return NextResponse.json(setting.value);
    }

    const body = { ...incoming } as Record<string, any>;

    // Sanitize known rich-text CMS fields
    const richFields = [
      "footerDescription",
      "footerBottomNote",
      "aboutBody",
      "aboutSecondaryBody",
      "contactIntroHtml",
      "resortIntroHtml",
      "newsletterSubheading",
    ];
    for (const field of richFields) {
      if (typeof body[field] === "string") {
        body[field] = sanitizeRichText(body[field]);
      }
    }

    const logoToUpload =
      body.logoData ||
      (body.logoUrl && typeof body.logoUrl === "string" && body.logoUrl.startsWith("data:image/")
        ? body.logoUrl
        : null);

    if (logoToUpload) {
      if (isS3Configured()) {
        const match = logoToUpload.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
        if (match) {
          const uploaded = await uploadBufferToS3({
            buffer: Buffer.from(match[2], "base64"),
            fileName: "royalgrandin-logo",
            mimeType: match[1],
            category: "branding",
          });
          body.logoUrl = uploaded.publicUrl;
          delete body.logoData;
        }
      } else if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY) {
        try {
          const uploadRes = await cloudinary.uploader.upload(logoToUpload, {
            folder: "resort-booking/logo",
            resource_type: "auto",
          });
          body.logoUrl = uploadRes.secure_url;
          delete body.logoData;
        } catch (cloudErr: any) {
          console.warn("Logo upload warning:", cloudErr.message);
        }
      }
    }

    const existing = await Setting.findOne({ key });
    const existingVal =
      existing && existing.value && !Array.isArray(existing.value)
        ? (existing.value as Record<string, any>)
        : {};
    const updatedValue = { ...existingVal, ...body };

    const setting = await Setting.findOneAndUpdate(
      { key },
      { key, value: updatedValue },
      { upsert: true, new: true }
    );

    return NextResponse.json(setting.value);
  } catch (error: any) {
    console.error("Error updating settings:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update settings" },
      { status: 500 }
    );
  }
}
