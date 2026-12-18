import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { createPresignedUploadUrl, isS3Configured } from "@/lib/s3";

export async function POST(request: Request) {
  const authError = await requireAdminApi(request);
  if (authError) return authError;

  try {
    const body = await request.json();
    const { fileName, mimeType, fileSizeBytes, category } = body || {};

    if (!fileName || !mimeType) {
      return NextResponse.json(
        { error: "fileName and mimeType are required." },
        { status: 400 }
      );
    }

    if (!isS3Configured()) {
      return NextResponse.json(
        {
          configured: false,
          error:
            "Amazon S3 upload is not configured. Set AWS_S3_BUCKET, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, and AWS_REGION.",
        },
        { status: 503 }
      );
    }

    const presigned = await createPresignedUploadUrl({
      fileName,
      mimeType,
      fileSizeBytes,
      category: category || "resort",
    });

    return NextResponse.json({
      configured: true,
      ...presigned,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to generate S3 presigned URL" },
      { status: 400 }
    );
  }
}
