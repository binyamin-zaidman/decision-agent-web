import { DecisionResult } from "../validation/decisionSchema";

export interface DecisionRow {
  id: string;
  user_id: string;
  prompt: string;
  result: DecisionResult;
  model: string;
  created_at: Date;
}
export interface DecisionListRow extends DecisionRow {
  owned: boolean;
}