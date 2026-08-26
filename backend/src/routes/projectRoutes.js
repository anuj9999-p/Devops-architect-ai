import { Router } from "express";
import { requireClerkAuth } from "../middleware/clerkAuth.js";
import {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
} from "../controllers/projectController.js";

const router = Router();

// All project routes require a signed-in Clerk user
router.use(requireClerkAuth);

router.route("/").post(createProject).get(getProjects);

router.route("/:id").get(getProjectById).put(updateProject).delete(deleteProject);

export default router;
