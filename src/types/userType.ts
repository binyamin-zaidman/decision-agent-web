export interface User {
  id: string;
  email: string;
  password_hash: string;
  display_name: string | null;
  role: string;
  created_at: Date;
}
export interface RegisterInput {
  email: string;
  password: string;
  display_name: string | null;
}
export interface CreateUserInput {
  email: string;
  password_hash: string;
  display_name: string | null;
}

export interface LoginInput {
  email: string;
  password: string;
}