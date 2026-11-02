import { pool } from "../db/pool";
import { EmailAlreadyExistsError } from "../types/errors";
import { CreateUserInput, UserData, UserView } from "../types/userType";

async function createUser(user: CreateUserInput): Promise<UserData> {
  const query = `INSERT INTO users (email, password_hash, display_name)
                VALUES ($1, $2, $3)
                  RETURNING email, display_name, id, password_hash`;
  try {
    const result = await pool.query(query, [
      user.email,
      user.password_hash,
      user.display_name
    ]);
    return result.rows[0] as UserData;
  } catch (err) {
    if ((err as { code?: string }).code === "23505") {
      // unique_violation
      throw new EmailAlreadyExistsError();
    }
    throw err;
  }
}

async function findByEmail(email: string): Promise<UserData | null> {
  const result = await pool.query<UserData>(
    "SELECT * FROM users WHERE email = $1",
    [email]
  );
  return result.rows[0] ?? null;
}

async function findById(id: string): Promise<UserView | null> {
  const result = await pool.query<UserView>(
    "SELECT email, display_name, id, role FROM users WHERE id = $1",
    [id]
  );
  return result.rows[0] ?? null;
}

async function findAll(): Promise<UserView[]> {
  const result = await pool.query<UserView>(
    "SELECT email, display_name, id, role FROM users"
  );
  return result.rows ?? [];
}
async function updateProfile(
  userId: string,
  displayName: string
): Promise<UserView> {
  const result = await pool.query<UserView>(
    "UPDATE users SET display_name = $1 WHERE id = $2 RETURNING email, display_name, id, role",
    [displayName, userId]
  );
  return result.rows[0] as UserView;
}

async function markEmailVerified(userId: string): Promise<void> {
  await pool.query(
    "UPDATE users SET email_verified = true WHERE id = $1",
    [userId]
  );
}
async function updatePassword(userId: string, passwordHash: string): Promise<void> {
  await pool.query(
    "UPDATE users SET password_hash = $1 WHERE id = $2",
    [passwordHash, userId]
  );
}

export default {
  createUser,
  findByEmail,
  findById,
  findAll,
  updateProfile,
  markEmailVerified,
  updatePassword,
};
