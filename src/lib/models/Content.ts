import mongoose, { Schema, Document, Model } from "mongoose";

export interface IBlogPost extends Document {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featuredImage: string;
  category: string;
  author: string;
  authorAvatar?: string;
  publishedAt?: string;
  status: "published" | "draft" | "scheduled";
  seoTitle?: string;
  seoDescription?: string;
  previousSlugs?: string[];
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  robotsIndex?: boolean;
  robotsFollow?: boolean;
  tags: string[];
  readTime: number;
}

export interface IReview extends Document {
  id: string;
  customerId: string;
  customerName: string;
  customerCity?: string;
  customerAvatar?: string;
  bookingId?: string;
  rating: number;
  title: string;
  body: string;
  roomId?: string;
  packageId?: string;
  status: "published" | "pending" | "rejected";
  reply?: string;
  repliedAt?: string;
}

export interface IFAQ extends Document {
  id: string;
  question: string;
  answer: string;
  category: string;
  order: number;
  status: "active" | "inactive";
}

export interface IAttraction extends Document {
  id: string;
  name: string;
  description: string;
  distance: string;
  duration: string;
  type: "nature" | "heritage" | "adventure" | "town" | "religious";
  image?: string;
}

const BlogPostSchema = new Schema<IBlogPost>(
  {
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    excerpt: { type: String, required: true },
    content: { type: String, required: true },
    featuredImage: { type: String, required: true },
    category: { type: String, required: true },
    author: { type: String, required: true, default: "Resort Editorial" },
    authorAvatar: { type: String },
    publishedAt: { type: String },
    status: {
      type: String,
      enum: ["published", "draft", "scheduled"],
      default: "published",
    },
    seoTitle: { type: String },
    seoDescription: { type: String },
    previousSlugs: { type: [String], default: [] },
    canonicalUrl: { type: String },
    ogTitle: { type: String },
    ogDescription: { type: String },
    ogImage: { type: String },
    robotsIndex: { type: Boolean, default: true },
    robotsFollow: { type: Boolean, default: true },
    tags: { type: [String], default: [] },
    readTime: { type: Number, default: 5 },
  },
  { timestamps: true }
);

const ReviewSchema = new Schema<IReview>(
  {
    id: { type: String, required: true, unique: true },
    customerId: { type: String, required: true },
    customerName: { type: String, required: true },
    customerCity: { type: String },
    customerAvatar: { type: String },
    bookingId: { type: String },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, required: true },
    body: { type: String, required: true },
    roomId: { type: String },
    packageId: { type: String },
    status: {
      type: String,
      enum: ["published", "pending", "rejected"],
      default: "published",
    },
    reply: { type: String },
    repliedAt: { type: String },
  },
  { timestamps: true }
);

const FAQSchema = new Schema<IFAQ>(
  {
    id: { type: String, required: true, unique: true },
    question: { type: String, required: true },
    answer: { type: String, required: true },
    category: { type: String, default: "General" },
    order: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  { timestamps: true }
);

const AttractionSchema = new Schema<IAttraction>(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    distance: { type: String, required: true },
    duration: { type: String, required: true },
    type: {
      type: String,
      enum: ["nature", "heritage", "adventure", "town", "religious"],
      default: "nature",
    },
    image: { type: String },
  },
  { timestamps: true }
);

export interface IExperience extends Document {
  id: string;
  slug?: string;
  previousSlugs?: string[];
  title: string;
  description: string;
  image: string;
  category: "wellness" | "dining" | "adventure" | "nature" | "cultural";
  duration: string;
  price: number;
  featured: boolean;
  status: "active" | "inactive";
  order: number;
  seoTitle?: string;
  seoDescription?: string;
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  robotsIndex?: boolean;
  robotsFollow?: boolean;
}

const ExperienceSchema = new Schema<IExperience>(
  {
    id: { type: String, required: true, unique: true },
    slug: { type: String, unique: true, sparse: true, index: true },
    previousSlugs: { type: [String], default: [] },
    title: { type: String, required: true },
    description: { type: String, required: true },
    image: { type: String, required: true },
    category: {
      type: String,
      enum: ["wellness", "dining", "adventure", "nature", "cultural"],
      default: "wellness",
    },
    duration: { type: String, default: "1-2 hours" },
    price: { type: Number, default: 0 },
    featured: { type: Boolean, default: true },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    order: { type: Number, default: 0 },
    seoTitle: { type: String },
    seoDescription: { type: String },
    canonicalUrl: { type: String },
    ogTitle: { type: String },
    ogDescription: { type: String },
    ogImage: { type: String },
    robotsIndex: { type: Boolean, default: true },
    robotsFollow: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const BlogPost: Model<IBlogPost> =
  mongoose.models.BlogPost || mongoose.model<IBlogPost>("BlogPost", BlogPostSchema);

export const Review: Model<IReview> =
  mongoose.models.Review || mongoose.model<IReview>("Review", ReviewSchema);

export const FAQ: Model<IFAQ> =
  mongoose.models.FAQ || mongoose.model<IFAQ>("FAQ", FAQSchema);

export const Attraction: Model<IAttraction> =
  mongoose.models.Attraction || mongoose.model<IAttraction>("Attraction", AttractionSchema);

export const Experience: Model<IExperience> =
  mongoose.models.Experience || mongoose.model<IExperience>("Experience", ExperienceSchema);
