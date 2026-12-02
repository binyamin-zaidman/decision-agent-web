import type { Request, Response } from "express";
import decisionService from "../services/decisionService";
import { NotFoundError } from "../types/errors";
import * as decisionInviteService from "../services/decisionInviteService";
import { generatePdf } from "../services/pdfService";

async function createDecision(req: Request, res: Response) {
  try {
    const userId = req.session.userId!;
    const decision = await decisionService.createDecision(
      userId,
      req.body.prompt
    );
    res.redirect("/decisions/" + decision.id);
  } catch (err) {
    console.error("create decision failed:", err);
    res
      .status(500)
      .render("decision-new", { errors: ["DECISION_CREATE_FAILED"] });
  }
}

async function getDecisions(req: Request, res: Response) {
  const userId = req.session.userId!;
  const decisions = await decisionService.getDecisions(userId);
  res.render("decisions", { decisions });
}

async function showDecision(req: Request, res: Response) {
  try {
    const userId = req.session.userId!;
    const decision = await decisionService.getDecisionById(userId, req.params.id as string);
    if (!decision) return res.status(404).render("message", { code: "DECISION_NOT_FOUND" });
    res.render("decision", { decision, canShare: decision.user_id === userId });
  } catch (err) {
    console.error("show decision failed:", err);
    return res.status(500).render("message", { code: "DECISION_NOT_FOUND" });
  }
}

function showNew(_req: Request, res: Response) {
  res.render("decision-new");
}

async function showShare(req: Request, res: Response) {
  const userId = req.session.userId!;
  const decisionId = req.params.id as string;
  try {
    const decision = await decisionService.getOwnedDecisionById(userId, decisionId);
    if (!decision) return res.status(404).render("message", { code: "DECISION_NOT_FOUND" });
    res.render("decision-share", { decisionId, values: {} });
  } catch (err) {
    console.error("show decision share failed:", err);
    return res.status(500).render("message", { code: "SHARE_LOAD_FAILED" });
  }
}

async function shareDecision(req: Request, res: Response) {
  try {
    const userId = req.session.userId!;
    const email = req.body.email;
    const decisionId = req.params.id as string;
    await decisionService.shareDecision(userId, decisionId, email);
    res.redirect("/decisions/" + decisionId);
  } catch (err) {
    if (err instanceof NotFoundError)
      return res.status(404).render("message", { code: "DECISION_NOT_FOUND" });
    console.error("share decision failed:", err);
    return res.status(500).render("message", { code: "SHARE_FAILED" });
  }
}

function showAcceptInvite(req: Request, res: Response) {
  res.render("invite-accept", { token: req.query.token });
}

async function acceptInvite(req: Request, res: Response) {
  try {
    const userId = req.session.userId!;
    const decisionId = await decisionInviteService.acceptInvite(
      req.body.token,
      userId
    );
    res.redirect("/decisions/" + decisionId);
  } catch (err) {
    if (err instanceof NotFoundError)
      return res.status(404).render("message", { code: "INVITE_INVALID" });
    throw err;
  }
}

async function exportPdf(req: Request, res: Response) {
  try {
    const userId = req.session.userId!;
    const decision = await decisionService.getDecisionById(userId, req.params.id as string);
    if (!decision) return res.status(404).render("message", { code: "DECISION_NOT_FOUND" });
    const html = await new Promise<string>((resolve, reject) =>
      res.render("decision-pdf", { decision }, (err, str) =>
        err ? reject(err) : resolve(str)
      )
    );
    const pdfBuffer = await generatePdf(html);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", 'attachment; filename="decision.pdf"');
    res.send(pdfBuffer);
  } catch (err) {
    console.error("show decision failed:", err);
    return res.status(500).render("message", { code: "PDF_EXPORT_FAILED" });
  }
}

async function createReminder(req: Request, res: Response) {
  try {
    const userId = req.session.userId!;
    const decisionId = req.params.id as string;
    const remindAt = req.body.remindAt;
    await decisionService.createReminder(userId, decisionId, remindAt);
    res.redirect("/decisions/" + decisionId);
  } catch (err) {
    if (err instanceof NotFoundError)
      return res.status(404).render("message", { code: "DECISION_NOT_FOUND" });
    throw err;
  }
}

async function showReminderForm(req: Request, res: Response) {
  const userId = req.session.userId!;
  const decisionId = req.params.id as string;
  const decision = await decisionService.getDecisionById(userId, decisionId);
  if (!decision) return res.status(404).render("message", { code: "DECISION_NOT_FOUND" });
  res.render("decision-remind", { decisionId, values: {} });
}

export default {
  createDecision,
  getDecisions,
  showDecision,
  showNew,
  showShare,
  shareDecision,
  acceptInvite,
  showAcceptInvite,
  exportPdf,
  createReminder,
  showReminderForm
};
