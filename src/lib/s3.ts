import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import crypto from "crypto";

export const ALLOWED_IMAGE_MIME_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/svg+xml": "svg",
};

export const MAX_UPLOAD_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export function getS3Config() {
  const region = process.env.AWS_REGION || "ap-south-1";
  const bucket = process.env.AWS_S3_BUCKET || "";
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID || "";
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY || "";
  const cloudFrontDomain = (
    process.env.AWS_CLOUDFRONT_DOMAIN ||
    process.env.NEXT_PUBLIC_CLOUDFRONT_URL ||
    ""
  ).replace(/\/+$/, "");

  return { region, bucket, accessKeyId, secretAccessKey, cloudFrontDomain };
}

export function isS3Configured(): boolean {
  const cfg = getS3Config();
  return Boolean(cfg.bucket && cfg.accessKeyId && cfg.secretAccessKey);
}

function createS3Client(): S3Client {
  const cfg = getS3Config();
  return new S3Client({
    region: cfg.region,
    credentials: {
      accessKeyId: cfg.accessKeyId,
      secretAccessKey: cfg.secretAccessKey,
    },
  });
}

export function getPublicMediaUrl(objectKey: string): string {
  const { region, bucket, cloudFrontDomain } = getS3Config();
  const cleanKey = String(objectKey || "").replace(/^\/+/, "");
  if (cloudFrontDomain) {
    const base = cloudFrontDomain.startsWith("http")
      ? cloudFrontDomain
      : `https://${cloudFrontDomain}`;
    return `${base}/${cleanKey}`;
  }
  return `https://${bucket}.s3.${region}.amazonaws.com/${cleanKey}`;
}

export function validateUploadInput(params: {
  fileName: string;
  mimeType: string;
  fileSizeBytes?: number;
}) {
  const mime = String(params.mimeType || "").toLowerCase();
  const ext = ALLOWED_IMAGE_MIME_TYPES[mime];
  if (!ext) {
    throw new Error(
      `Unsupported image format (${params.mimeType || "unknown"}). Allowed formats: JPG, PNG, WebP, AVIF, SVG.`
    );
  }
  if (params.fileSizeBytes && Number(params.fileSizeBytes) > MAX_UPLOAD_SIZE_BYTES) {
    throw new Error("File size exceeds maximum limit of 10 MB.");
  }

  const cleanName =
    String(params.fileName || "asset")
      .replace(/\.[^/.]+$/, "")
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "asset";

  return { ext, cleanName, normalizedMime: mime };
}

function buildObjectKey(category: string, cleanName: string, ext: string): string {
  const safeCat =
    String(category || "resort")
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, "") || "resort";
  const rand = crypto.randomBytes(4).toString("hex");
  return `royalgrandin/${safeCat}/${Date.now()}-${rand}-${cleanName}.${ext}`;
}

export async function createPresignedUploadUrl(params: {
  fileName: string;
  mimeType: string;
  fileSizeBytes?: number;
  category?: string;
}) {
  if (!isS3Configured()) {
    throw new Error(
      "Amazon S3 is not configured. Please set AWS_S3_BUCKET, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, and AWS_REGION."
    );
  }

  const { ext, cleanName, normalizedMime } = validateUploadInput(params);
  const objectKey = buildObjectKey(params.category || "resort", cleanName, ext);
  const { bucket } = getS3Config();
  const s3 = createS3Client();

  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: objectKey,
    ContentType: normalizedMime,
    CacheControl: "public, max-age=31536000, immutable",
  });

  const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 300 });
  const publicUrl = getPublicMediaUrl(objectKey);

  return {
    uploadUrl,
    objectKey,
    publicUrl,
    cdnUrl: publicUrl,
    ext,
    storageProvider: "s3" as const,
    expiresIn: 300,
  };
}

export async function uploadBufferToS3(params: {
  buffer: Buffer;
  fileName: string;
  mimeType: string;
  category?: string;
}) {
  if (!isS3Configured()) {
    throw new Error(
      "Amazon S3 is not configured. Please set AWS_S3_BUCKET, AWS_ACCESS_KEY_ID, and AWS_SECRET_ACCESS_KEY."
    );
  }

  const { ext, cleanName, normalizedMime } = validateUploadInput({
    fileName: params.fileName,
    mimeType: params.mimeType,
    fileSizeBytes: params.buffer.length,
  });

  const objectKey = buildObjectKey(params.category || "resort", cleanName, ext);
  const { bucket } = getS3Config();
  const s3 = createS3Client();

  await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: objectKey,
      Body: params.buffer,
      ContentType: normalizedMime,
      CacheControl: "public, max-age=31536000, immutable",
    })
  );

  const publicUrl = getPublicMediaUrl(objectKey);
  return {
    objectKey,
    publicUrl,
    cdnUrl: publicUrl,
    ext,
    fileSizeKb: Math.max(1, Math.round(params.buffer.length / 1024)),
    storageProvider: "s3" as const,
  };
}

export async function deleteObjectFromS3(objectKey: string) {
  if (!objectKey || !isS3Configured()) return;
  const { bucket } = getS3Config();
  const s3 = createS3Client();
  await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: objectKey }));
}
