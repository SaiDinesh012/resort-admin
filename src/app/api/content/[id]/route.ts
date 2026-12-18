import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import { BlogPost, Review, FAQ, Attraction, Experience } from "@/lib/models/Content";
import Redirect from "@/lib/models/Redirect";
import { getAdminSession, requireAdminApi } from "@/lib/auth";
import { generateUniqueSlug } from "@/lib/slug";
import { sanitizePlainText, sanitizeRichText } from "@/lib/sanitize";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = await requireAdminApi(request);
  if (authError) return authError;

  try {
    await connectDB();
    const { id } = await Promise.resolve(params);
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "experience";

    let result = null;
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
    const idQuery = isObjectId ? [{ id }, { _id: id }] : [{ id }];

    if (type === "experience") {
      result = await Experience.findOneAndDelete({ $or: idQuery });
    } else if (type === "blog") {
      result = await BlogPost.findOneAndDelete({ $or: [...idQuery, { slug: id }] });
    } else if (type === "faq") {
      result = await FAQ.findOneAndDelete({ $or: idQuery });
    } else if (type === "attraction") {
      result = await Attraction.findOneAndDelete({ $or: idQuery });
    } else if (type === "review") {
      result = await Review.findOneAndDelete({ $or: idQuery });
    }

    if (!result) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Item deleted successfully" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to delete item" }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = await requireAdminApi(request);
  if (authError) return authError;

  try {
    await connectDB();
    const { id } = await Promise.resolve(params);
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "experience";
    const body = await request.json();

    const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
    const idQuery = isObjectId ? [{ id }, { _id: id }] : [{ id }];
    let updated = null;

    if (type === "experience") {
      if (body.title) body.title = sanitizePlainText(body.title);
      if (body.description !== undefined) body.description = sanitizeRichText(body.description);
      updated = await Experience.findOneAndUpdate({ $or: idQuery }, { $set: body }, { new: true });
    } else if (type === "blog") {
      const existing = await BlogPost.findOne({ $or: [...idQuery, { slug: id }] });
      if (!existing) return NextResponse.json({ error: "Item not found" }, { status: 404 });

      if (body.title) body.title = sanitizePlainText(body.title);
      if (body.excerpt !== undefined) body.excerpt = sanitizePlainText(body.excerpt);
      if (body.content !== undefined) body.content = sanitizeRichText(body.content);
      if (body.seoTitle !== undefined) body.seoTitle = sanitizePlainText(body.seoTitle);
      if (body.seoDescription !== undefined) {
        body.seoDescription = sanitizePlainText(body.seoDescription);
      }

      if (body.slug && String(body.slug).trim() && String(body.slug).trim() !== existing.slug) {
        const nextSlug = await generateUniqueSlug(BlogPost, String(body.slug).trim(), existing.id);
        const prevList = Array.isArray(existing.previousSlugs) ? [...existing.previousSlugs] : [];
        if (!prevList.includes(existing.slug)) prevList.push(existing.slug);
        body.slug = nextSlug;
        body.previousSlugs = prevList;

        await Redirect.findOneAndUpdate(
          { fromPath: `/blog/${existing.slug}` },
          {
            id: `redir-blog-${Date.now()}`,
            fromPath: `/blog/${existing.slug}`,
            toPath: `/blog/${nextSlug}`,
            statusCode: 301,
            isActive: true,
            source: "auto_slug",
          },
          { upsert: true }
        );
      } else {
        delete body.slug;
      }

      updated = await BlogPost.findOneAndUpdate({ id: existing.id }, { $set: body }, { new: true });
    } else if (type === "faq") {
      if (body.question) body.question = sanitizePlainText(body.question);
      if (body.answer !== undefined) body.answer = sanitizeRichText(body.answer);
      updated = await FAQ.findOneAndUpdate({ $or: idQuery }, { $set: body }, { new: true });
    } else if (type === "attraction") {
      if (body.name) body.name = sanitizePlainText(body.name);
      if (body.description !== undefined) body.description = sanitizeRichText(body.description);
      updated = await Attraction.findOneAndUpdate({ $or: idQuery }, { $set: body }, { new: true });
    } else if (type === "review") {
      if (body.title) body.title = sanitizePlainText(body.title);
      if (body.body !== undefined) body.body = sanitizePlainText(body.body);
      if (body.reply !== undefined) body.reply = sanitizePlainText(body.reply);
      updated = await Review.findOneAndUpdate({ $or: idQuery }, { $set: body }, { new: true });
    }

    if (!updated) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to update item" }, { status: 500 });
  }
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await Promise.resolve(params);
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "experience";
    const isAdmin = Boolean(await getAdminSession(request));

    const isObjectId = /^[0-9a-fA-F]{24}$/.test(id);
    const idQuery = isObjectId ? [{ id }, { _id: id }] : [{ id }];
    let item: any = null;

    if (type === "experience") {
      item = await Experience.findOne({ $or: idQuery });
      if (item && !isAdmin && item.status !== "active") item = null;
    } else if (type === "blog") {
      item = await BlogPost.findOne({ $or: [...idQuery, { slug: id }, { previousSlugs: id }] });
      if (item && !isAdmin && item.status !== "published") item = null;
    } else if (type === "faq") {
      item = await FAQ.findOne({ $or: idQuery });
    } else if (type === "attraction") {
      item = await Attraction.findOne({ $or: idQuery });
    } else if (type === "review") {
      item = await Review.findOne({ $or: idQuery });
    }

    if (!item) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    return NextResponse.json(item);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to get item" }, { status: 500 });
  }
}
