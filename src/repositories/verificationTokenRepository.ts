import { pool } from "../db/pool";
import { VerificationToken } from "../types/verificationType";

async function createVerificationToken(userId:string, tokenHash:string, expires_at:Date):Promise<void> {
    await pool.query(
        "INSERT INTO email_verification_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, $3)",
        [userId, tokenHash, expires_at]
    );
}

async function findByHash(tokenHash:string):Promise<VerificationToken| null> {
    const result = await pool.query<VerificationToken>(
        "SELECT id, user_id, expires_at FROM email_verification_tokens WHERE token_hash = $1",
        [tokenHash]
    );
    return result.rows[0] ?? null;
}

async function deleteById(id:string):Promise<void> {
    await pool.query(
        "DELETE FROM email_verification_tokens WHERE id = $1",
        [id]
    );
}

async function deleteByUser(userId:string):Promise<void> {
    await pool.query(
        "DELETE FROM email_verification_tokens WHERE user_id = $1",
        [userId]
    );
}

export default {
    createVerificationToken,
    findByHash,
    deleteById,
    deleteByUser
}