import { BudgetInput, BudgetRow } from "../types/budgetType"
import budgetRepository from "../repositories/budgetRepository"

async function getBudget(userId:string): Promise<BudgetInput> {
    const budget = await budgetRepository.findByUserId(userId);
    return budget??{ monthly_income: 0, monthly_expenses: 0, current_savings: 0 };
} 

async function saveBudget(userId: string, input: BudgetInput): Promise<BudgetRow> {
  return budgetRepository.upsert(userId, input);
}

export default{ getBudget, saveBudget }