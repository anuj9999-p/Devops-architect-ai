import Project from "../models/Project.js";
import Analysis from "../models/Analysis.js";
import { getUserId } from "../middleware/clerkAuth.js";

// POST /api/projects
export const createProject = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const { name, description, inputType, repoUrl, ideaText, tags } = req.body;

    if (!name || !inputType) {
      return res.status(400).json({ success: false, message: "name and inputType are required" });
    }
    if (inputType === "github" && !repoUrl) {
      return res.status(400).json({ success: false, message: "repoUrl is required when inputType is 'github'" });
    }
    if (inputType === "idea" && !ideaText) {
      return res.status(400).json({ success: false, message: "ideaText is required when inputType is 'idea'" });
    }

    const project = await Project.create({
      userId,
      name,
      description,
      inputType,
      repoUrl,
      ideaText,
      tags,
    });

    res.status(201).json({ success: true, project });
  } catch (err) {
    next(err);
  }
};

// GET /api/projects
export const getProjects = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const projects = await Project.find({ userId }).sort({ createdAt: -1 });
    res.json({ success: true, count: projects.length, projects });
  } catch (err) {
    next(err);
  }
};

// GET /api/projects/:id
export const getProjectById = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const project = await Project.findOne({ _id: req.params.id, userId });
    if (!project) return res.status(404).json({ success: false, message: "Project not found" });

    const analyses = await Analysis.find({ projectId: project._id }).sort({ version: -1 });

    res.json({ success: true, project, analyses });
  } catch (err) {
    next(err);
  }
};

// PUT /api/projects/:id
export const updateProject = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const { name, description, tags } = req.body;

    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, userId },
      { $set: { name, description, tags } },
      { new: true, runValidators: true }
    );

    if (!project) return res.status(404).json({ success: false, message: "Project not found" });

    res.json({ success: true, project });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/projects/:id
export const deleteProject = async (req, res, next) => {
  try {
    const userId = getUserId(req);
    const project = await Project.findOneAndDelete({ _id: req.params.id, userId });
    if (!project) return res.status(404).json({ success: false, message: "Project not found" });

    await Analysis.deleteMany({ projectId: project._id });

    res.json({ success: true, message: "Project and its analysis history deleted" });
  } catch (err) {
    next(err);
  }
};
