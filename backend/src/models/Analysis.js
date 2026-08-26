import mongoose from "mongoose";

/**
 * Each document in this collection represents ONE version of an
 * architecture report generated for a given Project. Re-running
 * analysis on the same project creates a new Analysis document
 * with an incremented `version`, giving full history.
 */
const analysisSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    userId: {
      type: String,
      required: true,
      index: true,
    },
    version: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "completed", "failed"],
      default: "pending",
    },
    errorMessage: {
      type: String,
      default: "",
    },
    sourceSnapshot: {
      // exact input used to generate this version, frozen at generation time
      inputType: { type: String, enum: ["github", "idea"] },
      repoUrl: String,
      ideaText: String,
      repoMeta: mongoose.Schema.Types.Mixed, // github metadata if applicable
    },
    report: {
      summary: { type: String, default: "" },
      microservices: { type: mongoose.Schema.Types.Mixed, default: [] },
      databaseSchema: { type: mongoose.Schema.Types.Mixed, default: [] },
      apiRoutes: { type: mongoose.Schema.Types.Mixed, default: [] },
      dockerSetup: { type: String, default: "" },
      cicdPlan: { type: String, default: "" },
      securityChecklist: { type: mongoose.Schema.Types.Mixed, default: [] },
      scalingRecommendations: { type: String, default: "" },
      deploymentNotes: { type: String, default: "" },
    },
    rawModelOutput: {
      type: String, // full raw text, kept for debugging / audit
      default: "",
    },
    aiModel: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

analysisSchema.index({ projectId: 1, version: -1 });

export default mongoose.model("Analysis", analysisSchema);
