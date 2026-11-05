import { DecisionResult } from "../validation/decisionSchema";

export interface DecisionRow {
  id: string;
  prompt: string;
  result: DecisionResult;
  model: string;
  created_at: Date;
}