import { pool } from "../db/pool";
import { DecisionRow } from "../types/decisionType";
import { DecisionResult } from "../validation/decisionSchema";

async function create(userId: string, prompt: string, result:DecisionResult, model: string): Promise<DecisionRow> {
    const QueryResult = await pool.query(
        "INSERT INTO decisions (user_id, prompt, result, model) VALUES ($1, $2, $3, $4) RETURNING *",
        [userId, prompt, result,model]
    );
    return QueryResult.rows[0];
}

async function findByIdForUser(id: string,userId: string): Promise<DecisionRow | null> {
  const result = await pool.query(
    "SELECT * FROM decisions WHERE id = $1 AND user_id = $2",
    [id, userId]
  );
  return result.rows[0] ?? null;
}


async function findByUser(userId: string): Promise<DecisionRow[]> {
  const result = await pool.query(
    "SELECT * FROM decisions WHERE user_id = $1 ORDER BY created_at DESC",
    [userId]
  );
  return result.rows;
}

export default {findByIdForUser, findByUser, create}