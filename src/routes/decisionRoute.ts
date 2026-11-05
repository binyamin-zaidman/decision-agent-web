import { Router } from "express";
import { requireLogin } from "../middleware/requireLogin";
import { csrfSynchronisedProtection } from "../middleware/csrf";
import { originCheck } from "../middleware/originCheck";
import decisionController from "../controllers/decisionController";
import { validate } from "../middleware/validate";
import { decisionInputSchema } from "../validation/decisionSchema";
import { decisionLimiter } from "../middleware/rateLimit";

const router = Router();
router.get('/decisions', requireLogin, decisionController.getDecisions)
router.get('/decisions/new', requireLogin, decisionController.showNew)
router.post('/decisions', requireLogin, originCheck, csrfSynchronisedProtection, validate(decisionInputSchema,"decision-new"), decisionLimiter, decisionController.createDecision)
router.get('/decisions/:id', requireLogin, decisionController.show)

export default router;