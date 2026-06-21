import mongoose from "mongoose";

const portfolioContentSchema = new mongoose.Schema(
  {
    section: { type: String, required: true, unique: true, index: true },
    data: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { timestamps: true },
);

export const PortfolioContent =
  mongoose.models["PortfolioContent"] ??
  mongoose.model("PortfolioContent", portfolioContentSchema);
