import type { Request, Response } from "express";
import decisionService from "../services/decisionService";

async function createDecision(req: Request, res: Response) {
  try {
    const userId = req.session.userId!;
    const decision = await decisionService.createDecision(userId, req.body.prompt);
    res.redirect("/decisions/" + decision.id); 
  } catch (err) {
    console.error("create decision failed:", err);
    res.status(500).render("decision-new", { errors: ["יצירת החלטה נכשלה, נסה שוב"] });
  }
}

async function getDecisions(req: Request, res: Response) {
  const userId = req.session.userId!;
  const decisions = await decisionService.getDecisions(userId);
  res.render("decisions", { decisions });
}

async function show(req: Request, res: Response) {
  try {
    const userId = req.session.userId!;
    const id = req.params.id;
    if (typeof id !== "string") return res.status(404).send("החלטה לא נמצאה");
    const decision = await decisionService.getDecisionById(userId, id);
    if (!decision) return res.status(404).send("החלטה לא נמצאה"); 
    res.render("decision", { decision });
  } catch (err) {
    console.error("show decision failed:", err);
    return res.status(404).send("החלטה לא נמצאה");
  }
}

function showNew(_req: Request, res: Response) {
  res.render("decision-new");
}

export default { createDecision, getDecisions, show, showNew };
