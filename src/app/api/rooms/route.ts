import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Room from "@/lib/models/Room";
import { getAdminSession, requireAdminApi } from "@/lib/auth";
import { createWithUniqueSlug } from "@/lib/slug";
import { sanitizePlainText, sanitizeRichText } from "@/lib/sanitize";

export async function GET(request: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");
    const status = searchParams.get("status");
    const featured = searchParams.get("featured");
    const isAdmin = Boolean(await getAdminSession(request));

    const query: any = {};
    if (type) query.type = type;
    if (status) {
      query.status = status;
    } else if (!isAdmin) {
      query.status = { $ne: "blocked" };
    }
    if (featured === "true") query.featured = true;

    const rooms = await Room.find(query).sort({ createdAt: -1 });
    return NextResponse.json(rooms);
  } catch (error: any) {
    console.error("Error fetching rooms:", error);
    return NextResponse.json({ error: error.message || "Failed to fetch rooms" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const authError = await requireAdminApi(request);
  if (authError) return authError;

  try {
    await connectDB();
    const body = await request.json();

    if (!body.name || body.basePrice === undefined) {
      return NextResponse.json({ error: "Name and Base Price are required." }, { status: 400 });
    }

    const id = body.id || `room-${Date.now()}`;
    const newRoom = await createWithUniqueSlug(Room, body.slug || body.name, (slug) => ({
      ...body,
      id,
      slug,
      name: sanitizePlainText(body.name),
      description: sanitizePlainText(body.description || ""),
      longDescription: sanitizeRichText(body.longDescription || ""),
      seoTitle: sanitizePlainText(body.seoTitle || ""),
      seoDescription: sanitizePlainText(body.seoDescription || ""),
      ogTitle: sanitizePlainText(body.ogTitle || ""),
      ogDescription: sanitizePlainText(body.ogDescription || ""),
      canonicalUrl: sanitizePlainText(body.canonicalUrl || ""),
      images: Array.isArray(body.images) ? body.images : [],
    }));

    return NextResponse.json(newRoom, { status: 201 });
  } catch (error: any) {
    console.error("Error creating room:", error);
    return NextResponse.json({ error: error.message || "Failed to create room" }, { status: 500 });
  }
}
