import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import LegalPage from "@/lib/models/LegalPage";
import { initialLegalPolicies } from "@/data/mock/legal";
import { getAdminSession, requireAdminApi } from "@/lib/auth";
import { createWithUniqueSlug } from "@/lib/slug";
import { sanitizePlainText, sanitizeRichText } from "@/lib/sanitize";

export async function GET(request: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const isAdmin = Boolean(await getAdminSession(request));

    const query: any = {};
    if (status && status !== "all") {
      query.status = status;
    } else if (!isAdmin) {
      query.status = "published";
    }

    let pages = await LegalPage.find(query).sort({ order: 1, createdAt: 1 });

    if (pages.length === 0 && !status) {
      const total = await LegalPage.countDocuments();
      if (total === 0) {
        await LegalPage.insertMany(initialLegalPolicies);
        pages = await LegalPage.find(query).sort({ order: 1, createdAt: 1 });
      }
    }

    return NextResponse.json(pages);
  } catch (error: any) {
    console.error("Error fetching legal pages:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch legal pages" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const authError = await requireAdminApi(request);
  if (authError) return authError;

  try {
    await connectDB();
    const body = await request.json();

    if (!body.title || !body.content) {
      return NextResponse.json(
        { error: "Title and content are required." },
        { status: 400 }
      );
    }

    const newPage = await createWithUniqueSlug(LegalPage, body.slug || body.title, (slug) => ({
      ...body,
      slug,
      title: sanitizePlainText(body.title),
      subtitle: sanitizePlainText(body.subtitle || ""),
      content: sanitizeRichText(body.content),
      seoTitle: sanitizePlainText(body.seoTitle || ""),
      seoDescription: sanitizePlainText(body.seoDescription || ""),
      ogTitle: sanitizePlainText(body.ogTitle || ""),
      ogDescription: sanitizePlainText(body.ogDescription || ""),
      canonicalUrl: sanitizePlainText(body.canonicalUrl || ""),
      lastUpdated: body.lastUpdated || "October 2026",
      status: body.status || "published",
    }));

    return NextResponse.json(newPage, { status: 201 });
  } catch (error: any) {
    console.error("Error creating legal page:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create legal page" },
      { status: 500 }
    );
  }
}
