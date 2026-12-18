import mongoose, { Schema, Document, Model } from "mongoose";

export interface IRedirect extends Document {
  id: string;
  fromPath: string;
  toPath: string;
  statusCode: 301 | 302 | 307 | 308;
  isActive: boolean;
  source: "manual" | "auto_slug";
  notes?: string;
}

const RedirectSchema = new Schema<IRedirect>(
  {
    id: { type: String, required: true, unique: true },
    fromPath: { type: String, required: true, unique: true, trim: true },
    toPath: { type: String, required: true, trim: true },
    statusCode: { type: Number, enum: [301, 302, 307, 308], default: 301 },
    isActive: { type: Boolean, default: true },
    source: { type: String, enum: ["manual", "auto_slug"], default: "manual" },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

export const Redirect: Model<IRedirect> =
  mongoose.models.Redirect || mongoose.model<IRedirect>("Redirect", RedirectSchema);

export default Redirect;
