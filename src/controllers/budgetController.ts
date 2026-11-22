import type { Request, Response } from "express";
import budgetService from "../services/budgetService";


async function getBudget(req: Request, res: Response) {
  const userId = req.session.userId!;
  const budget = await budgetService.getBudget(userId);
  res.render("budget", {
    values: {
      monthly_income: budget.monthly_income / 100,
      monthly_expenses: budget.monthly_expenses / 100,
      current_savings: budget.current_savings / 100,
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
