import { BudgetInput, BudgetRow } from "../types/budgetType"
import budgetRepository from "../repositories/budgetRepository"

async function getBudget(userId:string): Promise<BudgetInput> {
    const budget = await budgetRepository.findByUserId(userId);
    return budget??{ monthly_income: 0, monthly_expenses: 0, current_savings: 0 };
} 

async function saveBudget(userId: string, input: BudgetInput): Promise<BudgetRow> {
  return budgetRepository.upsert(userId, input);
}

async function buildBudgetContext(budget: BudgetInput): Promise<string> {
const { monthly_income, monthly_expenses, current_savings } = budget;

if(monthly_expenses=== 0 && monthly_income === 0 && current_savings === 0) {
  return "המשתמש לא סיפק תקציב.";
}

const contextLines: string[] = [];
if (monthly_income > 0) {
  contextLines.push(`הכנסה חודשית: ₪${(monthly_income / 100).toFixed(2)}`);
}
if (monthly_expenses > 0) {
  contextLines.push(`הוצאות חודשיות: ₪${(monthly_expenses / 100).toFixed(2)}`);
}
if (current_savings > 0) {
  contextLines.push(`חסכונות נוכחיים: ₪${(current_savings / 100).toFixed(2)}`);
}

return contextLines.join(" | ");

}

export default{ getBudget, saveBudget, buildBudgetContext }