import { pool } from "../db/pool";
import { PasswordResetToken } from "../types/passwordResetType";

async function createPasswordResetToken(userId:string, tokenHash:string, expires_at:Date):Promise<void> {
    await pool.query(
        "INSERT INTO password_reset_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, $3)",
        [userId, tokenHash, expires_at]
    );
}

async function findByHash(tokenHash:string):Promise<PasswordResetToken| null> {
    const result = await pool.query<PasswordResetToken>(
        "SELECT id, user_id, expires_at FROM password_reset_tokens WHERE token_hash = $1",
        [tokenHash]
    );
    return result.rows[0] ?? null;
}

async function deleteById(id:string):Promise<void> {
    await pool.query(
        "DELETE FROM password_reset_tokens WHERE id = $1",
        [id]
    );
}

async function deleteByUser(userId:string):Promise<void> {
    await pool.query(
        "DELETE FROM password_reset_tokens WHERE user_id = $1",
        [userId]
    );
}

export default {
    createPasswordResetToken,
    findByHash,
    deleteById,
    deleteByUser
}