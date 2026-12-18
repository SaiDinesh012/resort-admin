import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Media from "@/lib/models/Media";
import { requireAdminApi } from "@/lib/auth";
import { deleteObjectFromS3 } from "@/lib/s3";
import { sanitizePlainText } from "@/lib/sanitize";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const { id } = await context.params;
    const media = await Media.findOne({ id });
    if (!media) {
      return NextResponse.json({ error: "Media item not found" }, { status: 404 });
    }
    return NextResponse.json(media);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to fetch media item" }, { status: 500 });
  }
}

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  const authError = await requireAdminApi(request);
  if (authError) return authError;

  try {
    await connectDB();
    const { id } = await context.params;
    const body = await request.json();
    if (body.title) body.title = sanitizePlainText(body.title);
    if (body.altText !== undefined) body.altText = sanitizePlainText(body.altText);

    const updatedMedia = await Media.findOneAndUpdate({ id }, { $set: body }, { new: true });
    if (!updatedMedia) {
      return NextResponse.json({ error: "Media item not found" }, { status: 404 });
    }
    return NextResponse.json(updatedMedia);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to update media item" }, { status: 500 });
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const authError = await requireAdminApi(request);
  if (authError) return authError;

  try {
    await connectDB();
    const { id } = await context.params;
    const existing = await Media.findOne({ id });
    if (!existing) {
      return NextResponse.json({ error: "Media item not found" }, { status: 404 });
    }

    if (existing.objectKey && existing.storageProvider === "s3") {
      try {
        await deleteObjectFromS3(existing.objectKey);
      } catch (s3Err: any) {
        console.warn("S3 delete warning:", s3Err.message);
      }
    }

    await Media.findOneAndDelete({ id });
    return NextResponse.json({ success: true, message: "Media item deleted successfully" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Failed to delete media item" }, { status: 500 });
  }
}
