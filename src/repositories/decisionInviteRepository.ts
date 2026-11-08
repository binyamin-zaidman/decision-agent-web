import { pool } from "../db/pool";
import { DecisionInvite } from "../types/verificationType";

async function create(decisionId:string, invitedEmail:string, tokenHash:string, expires_at:Date):Promise<void> {
    await pool.query(
        "INSERT INTO decision_invites_tokens (decision_id, invited_email, token_hash, expires_at) VALUES ($1, $2, $3, $4)",
        [decisionId, invitedEmail, tokenHash, expires_at]
    );
}

async function findByHash(tokenHash:string):Promise<DecisionInvite| null> {
    const result = await pool.query<DecisionInvite>(
        "SELECT id, decision_id, invited_email, expires_at FROM decision_invites_tokens WHERE token_hash = $1",
        [tokenHash]
    );
    return result.rows[0] ?? null;
}

async function deleteById(id:string):Promise<void> {
    await pool.query(
        "DELETE FROM decision_invites_tokens WHERE id = $1",
        [id]
    );
}


export default {
    create,
    findByHash,
    deleteById,
}