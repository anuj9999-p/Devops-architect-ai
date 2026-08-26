import { Router } from "express";
import { requireClerkAuth } from "../middleware/clerkAuth.js";
import { runAnalysis, getAnalysisHistory, getAnalysisVersion } from "../controllers/analysisController.js";

const router = Router();

router.use(requireClerkAuth);

router.post("/:projectId", runAnalysis);
router.get("/:projectId", getAnalysisHistory);
router.get("/:projectId/:version", getAnalysisVersion);

export default router;
