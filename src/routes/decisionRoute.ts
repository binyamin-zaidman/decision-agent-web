import { Router } from "express";
import { requireLogin } from "../middleware/requireLogin";
import { csrfSynchronisedProtection } from "../middleware/csrf";
import { originCheck } from "../middleware/originCheck";
import decisionController from "../controllers/decisionController";
import { validate } from "../middleware/validate";
import { acceptInviteSchema, decisionInputSchema, shareInputSchema } from "../validation/decisionSchema";
import { decisionLimiter } from "../middleware/rateLimit";

const router = Router();
router.get('/decisions', requireLogin, decisionController.getDecisions)
router.get('/decisions/new', requireLogin, decisionController.showNew)
router.post('/decisions', requireLogin, originCheck, csrfSynchronisedProtection, validate(decisionInputSchema,"decision-new"), decisionLimiter, decisionController.createDecision)
router.get('/decisions/:id', requireLogin, decisionController.show)
router.get('/decisions/:id/share', requireLogin, decisionController.showShare)
router.post('/decisions/:id/share', requireLogin, originCheck, csrfSynchronisedProtection,validate(shareInputSchema,"decision-share"), decisionController.shareDecision)
router.get('/invites/accept', requireLogin, decisionController.showAcceptInvite)
router.post('/invites/accept', requireLogin,originCheck, csrfSynchronisedProtection,validate(acceptInviteSchema,"invite-accept"), decisionController.acceptInvite)


export default router;