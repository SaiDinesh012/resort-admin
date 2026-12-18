import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import LegalPage from "@/lib/models/LegalPage";
import { initialLegalPolicies } from "@/data/mock/legal";
import { getAdminSession, requireAdminApi } from "@/lib/auth";
import { sanitizePlainText, sanitizeRichText } from "@/lib/sanitize";

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    await connectDB();
    const { slug } = await context.params;
    const isAdmin = Boolean(await getAdminSession(request));

    let page = await LegalPage.findOne({ $or: [{ slug }, { previousSlugs: slug }] });

    if (!page) {
      const fallback = initialLegalPolicies.find((p) => p.slug === slug);
      if (fallback) {
        page = await LegalPage.create(fallback);
      }
    }

    if (!page || (!isAdmin && page.status !== "published")) {
      return NextResponse.json({ error: "Legal policy page not found" }, { status: 404 });
    }

    return NextResponse.json(page);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to fetch legal page" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const authError = await requireAdminApi(request);
  if (authError) return authError;

  try {
    await connectDB();
    const { slug } = await context.params;
    const body = await request.json();

    if (body.title) body.title = sanitizePlainText(body.title);
    if (body.subtitle !== undefined) body.subtitle = sanitizePlainText(body.subtitle);
    if (body.content !== undefined) body.content = sanitizeRichText(body.content);
    if (body.seoTitle !== undefined) body.seoTitle = sanitizePlainText(body.seoTitle);
    if (body.seoDescription !== undefined) {
      body.seoDescription = sanitizePlainText(body.seoDescription);
    }

    const updated = await LegalPage.findOneAndUpdate(
      { slug },
      {
        $set: {
          ...body,
          updatedAt: new Date(),
        },
      },
      { new: true, upsert: true }
    );

    return NextResponse.json({
      success: true,
      message: "Legal page updated successfully",
      page: updated,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to update legal page" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const authError = await requireAdminApi(request);
  if (authError) return authError;

  try {
    await connectDB();
    const { slug } = await context.params;
    await LegalPage.findOneAndDelete({ slug });
    return NextResponse.json({ success: true, message: "Legal page deleted" });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to delete legal page" },
      { status: 500 }
    );
  }
}
