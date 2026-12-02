import { pool } from "../db/pool";
import { DecisionRow, DecisionListRow } from "../types/decisionType";
import { DecisionResult } from "../validation/decisionSchema";

async function create(userId: string, prompt: string, result:DecisionResult, model: string): Promise<DecisionRow> {
    const queryResult = await pool.query(
        "INSERT INTO decisions (user_id, prompt, result, model) VALUES ($1, $2, $3, $4) RETURNING *",
        [userId, prompt, result,model]
    );
    return queryResult.rows[0];
}

async function findOwnedById(id: string, ownerId: string): Promise<DecisionRow | null> {
  const result = await pool.query(
    "select * from decisions where id = $1 and user_id = $2",
    [id, ownerId]
  )
  return result.rows[0] ?? null;
}

async function findByIdForUser(id: string, userId: string): Promise<DecisionRow | null> {
 const result = await pool.query(
  `SELECT d.*
   FROM decisions d
   WHERE d.id = $1
     AND (
       d.user_id = $2
       OR EXISTS (
         SELECT 1
         FROM decision_shares s
         WHERE s.decision_id = d.id
           AND s.shared_with = $2
       )
     )`,
  [id, userId]
);
  return result.rows[0] ?? null;
}


async function findByUser(userId: string): Promise<DecisionListRow[]> {
  const result = await pool.query(
    `SELECT d.*, (d.user_id = $1) AS owned
       FROM decisions d
      WHERE d.user_id = $1
         OR EXISTS (
           SELECT 1 FROM decision_shares s
           WHERE s.decision_id = d.id AND s.shared_with = $1
         )
      ORDER BY d.created_at DESC`,
    [userId]
  );
  return result.rows;
}

async function createShare(decisionId: string, sharedWith: string) {
  await pool.query(
    "INSERT INTO decision_shares (decision_id, shared_with) VALUES ($1, $2) ON CONFLICT DO NOTHING",
    [decisionId, sharedWith]
  );
}


export default {findByIdForUser, findByUser, create, createShare, findOwnedById}