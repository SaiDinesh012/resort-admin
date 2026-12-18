import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import { BlogPost, Review, FAQ, Attraction, Experience } from "@/lib/models/Content";
import { getAdminSession, requireAdminApi } from "@/lib/auth";
import { createWithUniqueSlug } from "@/lib/slug";
import { sanitizePlainText, sanitizeRichText } from "@/lib/sanitize";

export async function GET(request: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "blog";
    const status = searchParams.get("status");
    const includeDrafts = searchParams.get("includeDrafts");
    const isAdmin = Boolean(await getAdminSession(request));
    const showAll = isAdmin && includeDrafts !== "false";

    if (type === "blog") {
      const query: any = {};
      if (status) query.status = status;
      else if (!showAll) query.status = "published";
      const posts = await BlogPost.find(query).sort({ createdAt: -1 });
      return NextResponse.json(posts);
    }

    if (type === "review") {
      const query: any = {};
      if (status) query.status = status;
      else if (!showAll) query.status = "published";
      const reviews = await Review.find(query).sort({ createdAt: -1 });
      return NextResponse.json(reviews);
    }

    if (type === "faq") {
      const query: any = {};
      if (status) query.status = status;
      else if (!showAll) query.status = "active";
      const faqs = await FAQ.find(query).sort({ order: 1 });
      return NextResponse.json(faqs);
    }

    if (type === "attraction") {
      const attractions = await Attraction.find({}).sort({ createdAt: -1 });
      return NextResponse.json(attractions);
    }

    if (type === "experience") {
      const query: any = {};
      if (status) query.status = status;
      else if (!showAll) query.status = "active";
      const experiences = await Experience.find(query).sort({ order: 1, createdAt: -1 });
      return NextResponse.json(experiences);
    }

    return NextResponse.json({ error: "Invalid content type" }, { status: 400 });
  } catch (error: any) {
    console.error("Error fetching content:", error);
    return NextResponse.json({ error: error.message || "Failed to fetch content" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const authError = await requireAdminApi(request);
  if (authError) return authError;

  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "blog";
    const body = await request.json();

    if (type === "blog") {
      const id = body.id || `blog-${Date.now()}`;
      const newPost = await createWithUniqueSlug(BlogPost, body.slug || body.title, (slug) => ({
        ...body,
        id,
        slug,
        title: sanitizePlainText(body.title),
        excerpt: sanitizePlainText(body.excerpt || ""),
        content: sanitizeRichText(body.content || ""),
        seoTitle: sanitizePlainText(body.seoTitle || ""),
        seoDescription: sanitizePlainText(body.seoDescription || ""),
        ogTitle: sanitizePlainText(body.ogTitle || ""),
        ogDescription: sanitizePlainText(body.ogDescription || ""),
        canonicalUrl: sanitizePlainText(body.canonicalUrl || ""),
      }));
      return NextResponse.json(newPost, { status: 201 });
    }

    if (type === "review") {
      const id = body.id || `rev-${Date.now()}`;
      const newReview = await Review.create({
        ...body,
        id,
        customerName: sanitizePlainText(body.customerName),
        title: sanitizePlainText(body.title),
        body: sanitizePlainText(body.body),
      });
      return NextResponse.json(newReview, { status: 201 });
    }

    if (type === "faq") {
      const id = body.id || `faq-${Date.now()}`;
      const newFAQ = await FAQ.create({
        ...body,
        id,
        question: sanitizePlainText(body.question),
        answer: sanitizeRichText(body.answer),
      });
      return NextResponse.json(newFAQ, { status: 201 });
    }

    if (type === "attraction") {
      const id = body.id || `att-${Date.now()}`;
      const newAttraction = await Attraction.create({
        ...body,
        id,
        name: sanitizePlainText(body.name),
        description: sanitizeRichText(body.description),
      });
      return NextResponse.json(newAttraction, { status: 201 });
    }

    if (type === "experience") {
      const id = body.id || `exp-${Date.now()}`;
      const newExperience = await createWithUniqueSlug(
        Experience,
        body.slug || body.title,
        (slug) => ({
          ...body,
          id,
          slug,
          title: sanitizePlainText(body.title),
          description: sanitizeRichText(body.description),
          seoTitle: sanitizePlainText(body.seoTitle || ""),
          seoDescription: sanitizePlainText(body.seoDescription || ""),
          ogTitle: sanitizePlainText(body.ogTitle || ""),
          ogDescription: sanitizePlainText(body.ogDescription || ""),
          canonicalUrl: sanitizePlainText(body.canonicalUrl || ""),
        })
      );
      return NextResponse.json(newExperience, { status: 201 });
    }

    return NextResponse.json({ error: "Invalid content type" }, { status: 400 });
  } catch (error: any) {
    console.error("Error creating content item:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create content item" },
      { status: 500 }
    );
  }
}
