import mongoose, { Schema, Document, Model } from "mongoose";

export interface IMedia extends Document {
  id: string;
  title: string;
  altText: string;
  fileName: string;
  url: string;
  thumbnailUrl: string;
  objectKey?: string;
  cdnUrl?: string;
  storageProvider?: "s3" | "cloudinary" | "external";
  mimeType?: string;
  category: "resort" | "rooms" | "packages" | "activities" | "blog" | "seo" | "branding";
  width: number;
  height: number;
  fileSizeKb: number;
  format: "jpg" | "jpeg" | "png" | "webp" | "avif" | "svg";
  usedIn: string[];
  isPrimary: boolean;
}

const MediaSchema = new Schema<IMedia>(
  {
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    altText: { type: String, default: "" },
    fileName: { type: String, required: true },
    url: { type: String, required: true },
    thumbnailUrl: { type: String, required: true },
    objectKey: { type: String, default: "" },
    cdnUrl: { type: String, default: "" },
    storageProvider: {
      type: String,
      enum: ["s3", "cloudinary", "external"],
      default: "s3",
    },
    mimeType: { type: String, default: "image/jpeg" },
    category: {
      type: String,
      enum: ["resort", "rooms", "packages", "activities", "blog", "seo", "branding"],
      default: "resort",
    },
    width: { type: Number, default: 1200 },
    height: { type: Number, default: 800 },
    fileSizeKb: { type: Number, default: 250 },
    format: {
      type: String,
      enum: ["jpg", "jpeg", "png", "webp", "avif", "svg"],
      default: "jpg",
    },
    usedIn: { type: [String], default: [] },
    isPrimary: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Media: Model<IMedia> =
  mongoose.models.Media || mongoose.model<IMedia>("Media", MediaSchema);

export default Media;
