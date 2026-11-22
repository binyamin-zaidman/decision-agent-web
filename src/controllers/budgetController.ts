import type { Request, Response } from "express";
import budgetService from "../services/budgetService";
import { agorotToShekels } from "../utils/money";


async function getBudget(req: Request, res: Response) {
  const userId = req.session.userId!;
  const budget = await budgetService.getBudget(userId);
  res.render("budget", {
    values: {
      monthly_income: agorotToShekels(budget.monthly_income),
      monthly_expenses: agorotToShekels(budget.monthly_expenses),
      current_savings: agorotToShekels(budget.current_savings),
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
