export interface BudgetRow {
  id: string;
  user_id: string;
  monthly_income: number; 
  monthly_expenses: number;
  current_savings: number;
  updated_at: Date;
  created_at: Date;
}

export interface BudgetInput {
  monthly_income: number;
  monthly_expenses: number;
  current_savings: number;
}
