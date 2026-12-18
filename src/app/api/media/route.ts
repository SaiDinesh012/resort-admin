import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Media from "@/lib/models/Media";
import cloudinary from "@/lib/cloudinary";
import { requireAdminApi } from "@/lib/auth";
import { isS3Configured, uploadBufferToS3 } from "@/lib/s3";
import { sanitizePlainText } from "@/lib/sanitize";

export async function GET(request: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");

    const query: any = {};
    if (category && category !== "all") query.category = category;

    const mediaItems = await Media.find(query).sort({ createdAt: -1 });
    return NextResponse.json(mediaItems);
  } catch (error: any) {
    console.error("Error fetching media:", error);
    return NextResponse.json({ error: error.message || "Failed to fetch media" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const authError = await requireAdminApi(request);
  if (authError) return authError;

  try {
    await connectDB();
    const body = await request.json();

    const title = sanitizePlainText(body.title);
    const altText = sanitizePlainText(body.altText || title);

    let finalUrl = body.cdnUrl || body.url || "";
    let finalThumbnail = body.thumbnailUrl || finalUrl;
    let objectKey = body.objectKey || "";
    let cdnUrl = body.cdnUrl || "";
    let storageProvider: "s3" | "cloudinary" | "external" =
      body.storageProvider || (objectKey ? "s3" : "external");
    let mimeType = body.mimeType || "image/jpeg";
    let format = body.format || "jpg";
    let fileSizeKb = Number(body.fileSizeKb) || 250;
    const width = Number(body.width) || 1200;
    const height = Number(body.height) || 800;

    if (
      body.fileData &&
      typeof body.fileData === "string" &&
      body.fileData.startsWith("data:image/")
    ) {
      if (isS3Configured()) {
        const match = body.fileData.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
        if (!match) {
          return NextResponse.json({ error: "Invalid image data format." }, { status: 400 });
        }
        mimeType = match[1];
        const uploaded = await uploadBufferToS3({
          buffer: Buffer.from(match[2], "base64"),
          fileName: body.fileName || title || "upload",
          mimeType,
          category: body.category || "resort",
        });
        objectKey = uploaded.objectKey;
        finalUrl = uploaded.publicUrl;
        finalThumbnail = uploaded.publicUrl;
        cdnUrl = uploaded.cdnUrl;
        storageProvider = "s3";
        format = uploaded.ext;
        fileSizeKb = uploaded.fileSizeKb;
      } else if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY) {
        const uploadRes = await cloudinary.uploader.upload(body.fileData, {
          folder: "resort-booking",
          resource_type: "auto",
        });
        finalUrl = uploadRes.secure_url;
        finalThumbnail = uploadRes.secure_url;
        cdnUrl = uploadRes.secure_url;
        storageProvider = "cloudinary";
        fileSizeKb = Math.round(uploadRes.bytes / 1024);
        format = uploadRes.format || "jpg";
      } else {
        return NextResponse.json(
          {
            error:
              "Amazon S3 is not configured on this server. Set AWS_S3_BUCKET, AWS_ACCESS_KEY_ID, and AWS_SECRET_ACCESS_KEY.",
          },
          { status: 503 }
        );
      }
    } else if (finalUrl && finalUrl.includes("res.cloudinary.com")) {
      storageProvider = "cloudinary";
    }

    if (!title || !finalUrl) {
      return NextResponse.json(
        { error: "Title and a valid image file or URL are required." },
        { status: 400 }
      );
    }

    const id = body.id || `med-${Date.now()}`;
    const newMedia = await Media.create({
      id,
      title,
      altText,
      fileName: body.fileName || `royalgrandin-${Date.now()}.${format}`,
      url: finalUrl,
      thumbnailUrl: finalThumbnail,
      objectKey,
      cdnUrl: cdnUrl || finalUrl,
      storageProvider,
      mimeType,
      category: body.category || "resort",
      width,
      height,
      fileSizeKb,
      format,
      usedIn: Array.isArray(body.usedIn) ? body.usedIn : [],
      isPrimary: Boolean(body.isPrimary),
    });

    return NextResponse.json(newMedia, { status: 201 });
  } catch (error: any) {
    console.error("Error creating media item:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create media item" },
      { status: 500 }
    );
  }
}
