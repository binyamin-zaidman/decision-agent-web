import { pool } from "../db/pool";

async function deleteByUserId(userId: string): Promise<void> {
  await pool.query("DELETE FROM session WHERE sess->>'userId' = $1", [userId]);
}

export default { deleteByUserId };