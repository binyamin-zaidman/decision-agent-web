import { pool } from "../db/pool";
import { EmailAlreadyExistsError } from "../types/errors";
import { User, CreateUserInput } from "../types/userType";

async function createUser(user: CreateUserInput): Promise<User> {
  const query = `INSERT INTO users (email, password_hash, display_name)
                VALUES ($1, $2, $3)
                   RETURNING *`;
  try {
    const result = await pool.query(query, [
      user.email,
      user.password_hash,
      user.display_name
    ]);
    return result.rows[0] as User;
  } catch (err) {
    if ((err as { code?: string }).code === "23505") {
      // unique_violation
      throw new EmailAlreadyExistsError();
    }
    throw err;
  }
}

async function findByEmail(email: string): Promise<User | null> {
  const result = await pool.query<User>(
    "SELECT * FROM users WHERE email = $1",
    [email]
  );
  return result.rows[0] ?? null;
}

async function findById(id: string): Promise<User | null> {
  const result = await pool.query<User>("SELECT * FROM users WHERE id = $1", [id]);
  return result.rows[0] ?? null;
}

export default {
  createUser,
  findByEmail,
  findById
};
