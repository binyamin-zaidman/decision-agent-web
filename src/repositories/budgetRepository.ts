import { pool } from "../db/pool";
import { BudgetInput, BudgetRow } from "../types/budgetType";

async function findByUserId(userId: string): Promise<BudgetRow | null> {
  const result = await pool.query<BudgetRow>(
    "SELECT * FROM budgets WHERE user_id = $1",
    [userId]
  );
  return result.rows[0] ? mapRow(result.rows[0]) : null;
}
async function upsert(userId: string, data: BudgetInput): Promise<BudgetRow> {
  const result = await pool.query<BudgetRow>(
    `INSERT INTO budgets (user_id, monthly_income, monthly_expenses, current_savings) 
    VALUES ($1, $2, $3, $4) 
    ON CONFLICT (user_id) DO UPDATE SET
    monthly_income   = EXCLUDED.monthly_income,
    monthly_expenses = EXCLUDED.monthly_expenses,
    current_savings  = EXCLUDED.current_savings,
    updated_at       = now()
RETURNING *`,
    [userId, data.monthly_income, data.monthly_expenses, data.current_savings]
  );
  return mapRow(result.rows[0]);
}

function mapRow(row: any): BudgetRow {
  return {
    ...row,
    monthly_income: Number(row.monthly_income),
    monthly_expenses: Number(row.monthly_expenses),
    current_savings: Number(row.current_savings)
  };
}

export default { findByUserId, upsert };
