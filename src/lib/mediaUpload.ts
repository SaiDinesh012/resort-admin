export interface UploadedMediaResult {
  url: string;
  objectKey?: string;
  cdnUrl?: string;
  storageProvider: "s3" | "cloudinary" | "external";
  mediaId?: string;
}

const ALLOWED_CLIENT_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/svg+xml",
]);

const MAX_BYTES = 10 * 1024 * 1024; // 10MB

export async function uploadImageFile(
  file: File,
  options: { category?: string; title?: string; altText?: string } = {}
): Promise<UploadedMediaResult> {
  if (!ALLOWED_CLIENT_TYPES.has(file.type.toLowerCase())) {
    throw new Error("Unsupported file type. Please upload JPG, PNG, WebP, AVIF, or SVG.");
  }
  if (file.size > MAX_BYTES) {
    throw new Error("File size exceeds 10 MB limit.");
  }

  const category = options.category || "resort";
  const title =
    options.title || file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ") || "Resort Image";
  const altText = options.altText || title;

  // 1. Attempt direct Private S3 Presigned Upload + CloudFront CDN delivery
  const presignRes = await fetch("/api/media/presign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fileName: file.name,
      mimeType: file.type,
      fileSizeBytes: file.size,
      category,
    }),
  });

  if (presignRes.ok) {
    const presignData = await presignRes.json();
    const s3PutRes = await fetch(presignData.uploadUrl, {
      method: "PUT",
      headers: {
        "Content-Type": file.type,
      },
      body: file,
    });

    if (!s3PutRes.ok) {
      throw new Error(`Direct S3 upload failed (${s3PutRes.status}). Check S3 bucket CORS & permissions.`);
    }

    // Persist metadata in MongoDB
    const saveRes = await fetch("/api/media", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        altText,
        fileName: file.name,
        url: presignData.cdnUrl || presignData.publicUrl,
        thumbnailUrl: presignData.cdnUrl || presignData.publicUrl,
        objectKey: presignData.objectKey,
        cdnUrl: presignData.cdnUrl || presignData.publicUrl,
        storageProvider: "s3",
        mimeType: file.type,
        format: presignData.ext || "jpg",
        fileSizeKb: Math.max(1, Math.round(file.size / 1024)),
        category,
      }),
    });

    if (!saveRes.ok) {
      const err = await saveRes.json().catch(() => ({}));
      throw new Error(err.error || "Failed to register uploaded S3 image in database.");
    }

    const saved = await saveRes.json();
    return {
      url: saved.cdnUrl || saved.url,
      objectKey: saved.objectKey,
      cdnUrl: saved.cdnUrl,
      storageProvider: "s3",
      mediaId: saved.id,
    };
  }

  // 2. Fallback to server-side upload (/api/media) when S3 presigning returns 503
  if (presignRes.status === 503) {
    const base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("Failed to read file."));
      reader.readAsDataURL(file);
    });

    const fallbackRes = await fetch("/api/media", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        altText,
        fileName: file.name,
        fileData: base64,
        category,
      }),
    });

    if (!fallbackRes.ok) {
      const err = await fallbackRes.json().catch(() => ({}));
      throw new Error(
        err.error || "Upload failed. Configure AWS S3 environment variables to enable uploads."
      );
    }

    const saved = await fallbackRes.json();
    return {
      url: saved.cdnUrl || saved.url,
      objectKey: saved.objectKey,
      cdnUrl: saved.cdnUrl,
      storageProvider: saved.storageProvider || "cloudinary",
      mediaId: saved.id,
    };
  }

  const errData = await presignRes.json().catch(() => ({}));
  throw new Error(errData.error || "Upload initialization failed.");
}
