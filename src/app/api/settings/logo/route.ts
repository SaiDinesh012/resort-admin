import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Setting from "@/lib/models/Setting";
import cloudinary from "@/lib/cloudinary";
import { requireAdminApi } from "@/lib/auth";
import { isS3Configured, uploadBufferToS3 } from "@/lib/s3";

export async function POST(request: Request) {
  const authError = await requireAdminApi(request);
  if (authError) return authError;

  try {
    await connectDB();
    const body = await request.json();
    const { fileData, url } = body;

    const imageToUpload = fileData || url;
    if (!imageToUpload) {
      return NextResponse.json({ error: "No image file or URL provided" }, { status: 400 });
    }

    let finalLogoUrl = url;

    if (typeof imageToUpload === "string" && imageToUpload.startsWith("data:image/")) {
      if (isS3Configured()) {
        const match = imageToUpload.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
        if (!match) {
          return NextResponse.json({ error: "Invalid image data format" }, { status: 400 });
        }
        const uploaded = await uploadBufferToS3({
          buffer: Buffer.from(match[2], "base64"),
          fileName: "royalgrandin-logo",
          mimeType: match[1],
          category: "branding",
        });
        finalLogoUrl = uploaded.publicUrl;
      } else if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY) {
        const uploadRes = await cloudinary.uploader.upload(imageToUpload, {
          folder: "resort-booking/logo",
          resource_type: "auto",
        });
        finalLogoUrl = uploadRes.secure_url;
      } else {
        return NextResponse.json(
          { error: "Amazon S3 is not configured to upload logo files." },
          { status: 503 }
        );
      }
    }

    const key = "site_config";
    const existing = await Setting.findOne({ key });
    const existingVal = (existing && existing.value ? existing.value : {}) as Record<string, any>;
    const updatedValue = { ...existingVal, logoUrl: finalLogoUrl };

    const setting = await Setting.findOneAndUpdate(
      { key },
      { key, value: updatedValue },
      { upsert: true, new: true }
    );

    return NextResponse.json({
      success: true,
      logoUrl: finalLogoUrl,
      settings: setting.value,
    });
  } catch (error: any) {
    console.error("Error uploading logo:", error);
    return NextResponse.json(
      { error: error.message || "Failed to upload logo" },
      { status: 500 }
    );
  }
}
