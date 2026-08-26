import Project from "../models/Project.js";
import Analysis from "../models/Analysis.js";
import { getUserId } from "../middleware/clerkAuth.js";
import { generateArchitectureReport } from "../services/aiService.js";
import { fetchRepoMeta } from "../services/githubService.js";

// POST /api/analysis/:projectId  -> generates a new version
export const runAnalysis = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const project = await Project.findOne({ _id: req.params.projectId, userId });
    if (!project) return res.status(404).json({ success: false, message: "Project not found" });

    const nextVersion = (project.latestVersion || 0) + 1;

    let repoMeta = null;
    if (project.inputType === "github") {
      repoMeta = await fetchRepoMeta(project.repoUrl);
    }

    let previousVersionSummary = null;
    if (nextVersion > 1) {
      const prev = await Analysis.findOne({ projectId: project._id, version: nextVersion - 1 });
      previousVersionSummary = prev?.report?.summary || null;
    }

    // Create a placeholder "pending" doc first so the UI can poll if desired
    const analysis = await Analysis.create({
      projectId: project._id,
      userId,
      version: nextVersion,
      status: "pending",
      sourceSnapshot: {
        inputType: project.inputType,
        repoUrl: project.repoUrl,
        ideaText: project.ideaText,
        repoMeta,
      },
    });

    try {
      const { report, rawModelOutput, aiModel } = await generateArchitectureReport({
        inputType: project.inputType,
        repoUrl: project.repoUrl,
        ideaText: project.ideaText,
        repoMeta,
        projectName: project.name,
        previousVersionSummary,
      });

      analysis.report = report;
      analysis.rawModelOutput = rawModelOutput;
      analysis.aiModel = aiModel;
      analysis.status = "completed";
      await analysis.save();

      project.latestVersion = nextVersion;
      await project.save();

      return res.status(201).json({ success: true, analysis });
    } catch (aiErr) {
      analysis.status = "failed";
      analysis.errorMessage = aiErr.message;
      await analysis.save();
      throw aiErr;
    }
  } catch (err) {
    next(err);
  }
};

// GET /api/analysis/:projectId -> full version history for a project
export const getAnalysisHistory = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const project = await Project.findOne({ _id: req.params.projectId, userId });
    if (!project) return res.status(404).json({ success: false, message: "Project not found" });

    const analyses = await Analysis.find({ projectId: project._id }).sort({ version: -1 });
    res.json({ success: true, count: analyses.length, analyses });
  } catch (err) {
    next(err);
  }
};

// GET /api/analysis/:projectId/:version -> a single version
export const getAnalysisVersion = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const project = await Project.findOne({ _id: req.params.projectId, userId });
    if (!project) return res.status(404).json({ success: false, message: "Project not found" });

    const analysis = await Analysis.findOne({ projectId: project._id, version: Number(req.params.version) });
    if (!analysis) return res.status(404).json({ success: false, message: "Analysis version not found" });

    res.json({ success: true, analysis });
  } catch (err) {
    next(err);
  }
};
