import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    userId: {
      type: String, // Clerk userId
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
    inputType: {
      type: String,
      enum: ["github", "idea"],
      required: true,
    },
    repoUrl: {
      type: String,
      trim: true,
      default: "",
    },
    ideaText: {
      type: String,
      trim: true,
      default: "",
    },
    latestVersion: {
      type: Number,
      default: 0,
    },
    tags: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

projectSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model("Project", projectSchema);
