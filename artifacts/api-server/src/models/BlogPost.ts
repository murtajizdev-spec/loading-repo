import mongoose from "mongoose";

const blogPostSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    excerpt: { type: String, default: "" },
    content: { type: String, default: "" },
    tags: [{ type: String }],
    coverImage: { type: String, default: "" },
    draft: { type: Boolean, default: false },
    publishedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

export const BlogPost =
  mongoose.models["BlogPost"] ??
  mongoose.model("BlogPost", blogPostSchema);
