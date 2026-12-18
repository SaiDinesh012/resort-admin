import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Package from "@/lib/models/Package";
import { getAdminSession, requireAdminApi } from "@/lib/auth";
import { createWithUniqueSlug } from "@/lib/slug";
import { sanitizePlainText, sanitizeRichText } from "@/lib/sanitize";

export async function GET(request: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const featured = searchParams.get("featured");
    const isAdmin = Boolean(await getAdminSession(request));

    const query: any = {};
    if (status) {
      query.status = status;
    } else if (!isAdmin) {
      query.status = "active";
    }
    if (featured === "true") query.featured = true;

    const packages = await Package.find(query).sort({ createdAt: -1 });
    return NextResponse.json(packages);
  } catch (error: any) {
    console.error("Error fetching packages:", error);
    return NextResponse.json({ error: error.message || "Failed to fetch packages" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const authError = await requireAdminApi(request);
  if (authError) return authError;

  try {
    await connectDB();
    const body = await request.json();

    if (!body.name || body.price === undefined) {
      return NextResponse.json({ error: "Package Name and Price are required." }, { status: 400 });
    }

    const id = body.id || `pkg-${Date.now()}`;
    const newPackage = await createWithUniqueSlug(Package, body.slug || body.name, (slug) => ({
      ...body,
      id,
      slug,
      name: sanitizePlainText(body.name),
      tagline: sanitizePlainText(body.tagline || ""),
      description: sanitizePlainText(body.description || ""),
      longDescription: sanitizeRichText(body.longDescription || ""),
      seoTitle: sanitizePlainText(body.seoTitle || ""),
      seoDescription: sanitizePlainText(body.seoDescription || ""),
      ogTitle: sanitizePlainText(body.ogTitle || ""),
      ogDescription: sanitizePlainText(body.ogDescription || ""),
      canonicalUrl: sanitizePlainText(body.canonicalUrl || ""),
      images: Array.isArray(body.images) ? body.images : [],
    }));

    return NextResponse.json(newPackage, { status: 201 });
  } catch (error: any) {
    console.error("Error creating package:", error);
    return NextResponse.json({ error: error.message || "Failed to create package" }, { status: 500 });
  }
}
