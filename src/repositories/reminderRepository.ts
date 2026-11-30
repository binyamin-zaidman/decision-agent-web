import { pool } from "../db/pool";
import { DueReminder, ReminderRow } from "../types/reminderType";


const MAX_ATTEMPTS = 3;
async function claimDue(): Promise<DueReminder[]> {
  const result = await pool.query(
  `UPDATE reminders r SET sent_at = now() 
    FROM users u
    WHERE r.user_id = u.id
    AND r.sent_at IS NULL 
    AND r.id IN (
      SELECT id FROM reminders
    WHERE remind_at <= now() AND sent_at IS NULL AND attempts < $1
    ORDER BY remind_at
    LIMIT 100
  )
RETURNING r.*, u.email;`,[MAX_ATTEMPTS]
  );
  return result.rows;
}

async function create(
  decisionId: string,
  userId: string,
  remindAt: Date
): Promise<ReminderRow> {
  const result = await pool.query(
    "INSERT INTO reminders (decision_id, user_id, remind_at) VALUES ($1, $2, $3) RETURNING *",
    [decisionId, userId, remindAt]
  );
  return result.rows[0];
}

async function releaseClaim(id: string): Promise<void> {
 await pool.query(
    `UPDATE reminders SET sent_at = NULL, attempts = attempts + 1 WHERE id = $1`,
    [id]
  );
}
export default { claimDue, create, releaseClaim };
