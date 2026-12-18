import mongoose, { Schema, Document, Model } from "mongoose";

export interface ILegalPage extends Document {
  slug: string;
  title: string;
  subtitle?: string;
  content: string;
  lastUpdated: string;
  status: "published" | "draft";
  order: number;
  previousSlugs?: string[];
  seoTitle?: string;
  seoDescription?: string;
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  robotsIndex?: boolean;
  robotsFollow?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const LegalPageSchema = new Schema<ILegalPage>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    subtitle: { type: String },
    content: { type: String, required: true },
    lastUpdated: { type: String, default: "October 2026" },
    status: {
      type: String,
      enum: ["published", "draft"],
      default: "published",
    },
    order: { type: Number, default: 0 },
    previousSlugs: { type: [String], default: [] },
    seoTitle: { type: String, default: "" },
    seoDescription: { type: String, default: "" },
    canonicalUrl: { type: String, default: "" },
    ogTitle: { type: String, default: "" },
    ogDescription: { type: String, default: "" },
    robotsIndex: { type: Boolean, default: true },
    robotsFollow: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const LegalPage: Model<ILegalPage> =
  mongoose.models.LegalPage || mongoose.model<ILegalPage>("LegalPage", LegalPageSchema);

export default LegalPage;
