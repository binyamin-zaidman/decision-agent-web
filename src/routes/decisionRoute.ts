import { Router } from "express";
import { requireLogin } from "../middleware/requireLogin";
import { csrfSynchronisedProtection } from "../middleware/csrf";
import { originCheck } from "../middleware/originCheck";
import decisionController from "../controllers/decisionController";
import { validate } from "../middleware/validate";
import { acceptInviteSchema, decisionInputSchema, shareInputSchema, remindSchema } from "../validation/decisionSchema";
import  {budgetInputSchema}  from "../validation/budgetSchema";
import { decisionLimiter, reminderLimiter } from "../middleware/rateLimit";
import budgetController from "../controllers/budgetController";
import { validateDecisionId } from "../middleware/validateDecisionId";
import { requireQueryToken } from "../middleware/requireQueryToken";

const router = Router();
router.get('/decisions', requireLogin, decisionController.getDecisions)
router.get('/decisions/new', requireLogin, decisionController.showNew)
router.post('/decisions', requireLogin, originCheck, csrfSynchronisedProtection, validate(decisionInputSchema,"decision-new"), decisionLimiter, decisionController.createDecision)
router.get('/decisions/:id', requireLogin, validateDecisionId, decisionController.showDecision)
router.get('/decisions/:id/share', requireLogin, validateDecisionId, decisionController.showShare)
router.post('/decisions/:id/share', requireLogin, validateDecisionId, originCheck, csrfSynchronisedProtection, validate(shareInputSchema,"decision-share"), decisionController.shareDecision)

router.get('/invites/accept', requireLogin, requireQueryToken, decisionController.showAcceptInvite)
router.post('/invites/accept', requireLogin, originCheck, csrfSynchronisedProtection, validate(acceptInviteSchema,"invite-accept"), decisionController.acceptInvite)

router.get('/budget', requireLogin, budgetController.getBudget)
router.post('/budget', requireLogin, originCheck, csrfSynchronisedProtection, validate(budgetInputSchema,"budget"), budgetController.saveBudget)

router.get('/decisions/:id/pdf', requireLogin, validateDecisionId, decisionController.exportPdf)

router.get('/decisions/:id/remind', requireLogin, validateDecisionId, decisionController.showReminderForm)
router.post('/decisions/:id/remind', requireLogin, validateDecisionId, originCheck, csrfSynchronisedProtection, validate(remindSchema,"decision-remind"), reminderLimiter, decisionController.createReminder)


export default router;
