import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Room from "@/lib/models/Room";
import Redirect from "@/lib/models/Redirect";
import { getAdminSession, requireAdminApi } from "@/lib/auth";
import { generateUniqueSlug } from "@/lib/slug";
import { sanitizePlainText, sanitizeRichText } from "@/lib/sanitize";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await context.params;
    const isAdmin = Boolean(await getAdminSession(request));

    const room = await Room.findOne({ $or: [{ id }, { slug: id }, { previousSlugs: id }] });
    if (!room || (!isAdmin && room.status === "blocked")) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }

    return NextResponse.json(room);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to fetch room" }, { status: 500 });
  }
}

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  const authError = await requireAdminApi(request);
  if (authError) return authError;

  try {
    await connectDB();
    const { id } = await context.params;
    const body = await request.json();

    const existing = await Room.findOne({
      $or: [{ id }, ...(/^[0-9a-fA-F]{24}$/.test(id) ? [{ _id: id }] : [])],
    });
    if (!existing) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }

    if (body.name) body.name = sanitizePlainText(body.name);
    if (body.description !== undefined) body.description = sanitizePlainText(body.description);
    if (body.longDescription !== undefined) {
      body.longDescription = sanitizeRichText(body.longDescription);
    }
    if (body.seoTitle !== undefined) body.seoTitle = sanitizePlainText(body.seoTitle);
    if (body.seoDescription !== undefined) {
      body.seoDescription = sanitizePlainText(body.seoDescription);
    }

    if (body.slug && String(body.slug).trim() && String(body.slug).trim() !== existing.slug) {
      const nextSlug = await generateUniqueSlug(Room, String(body.slug).trim(), existing.id);
      const prevList = Array.isArray(existing.previousSlugs) ? [...existing.previousSlugs] : [];
      if (!prevList.includes(existing.slug)) prevList.push(existing.slug);
      body.slug = nextSlug;
      body.previousSlugs = prevList;

      await Redirect.findOneAndUpdate(
        { fromPath: `/rooms/${existing.slug}` },
        {
          id: `redir-room-${Date.now()}`,
          fromPath: `/rooms/${existing.slug}`,
          toPath: `/rooms/${nextSlug}`,
          statusCode: 301,
          isActive: true,
          source: "auto_slug",
        },
        { upsert: true }
      );
    } else {
      delete body.slug;
    }

    const updatedRoom = await Room.findOneAndUpdate(
      { id: existing.id },
      { $set: body },
      { new: true }
    );

    return NextResponse.json(updatedRoom);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to update room" }, { status: 500 });
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const authError = await requireAdminApi(request);
  if (authError) return authError;

  try {
    await connectDB();
    const { id } = await context.params;
    const deletedRoom = await Room.findOneAndDelete({
      $or: [{ id }, ...(/^[0-9a-fA-F]{24}$/.test(id) ? [{ _id: id }] : [])],
    });
    if (!deletedRoom) {
      return NextResponse.json({ error: "Room not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: "Room deleted successfully" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to delete room" }, { status: 500 });
  }
}
