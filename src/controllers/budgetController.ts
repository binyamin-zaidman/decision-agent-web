import type { Request, Response } from "express";
import budgetService from "../services/budgetService";


async function getBudget(req: Request, res: Response) {
  const userId = req.session.userId!;
  const b = await budgetService.getBudget(userId);
  res.render("budget", {
    values: {
      monthly_income: b.monthly_income / 100,
      monthly_expenses: b.monthly_expenses / 100,
      current_savings: b.current_savings / 100,
    },
  });
}


async function saveBudget(req: Request, res: Response) {
  const userId = req.session.userId!;
  const input = req.body;
  await budgetService.saveBudget(userId, input);
  res.redirect("/budget");
}

export default { getBudget, saveBudget }
