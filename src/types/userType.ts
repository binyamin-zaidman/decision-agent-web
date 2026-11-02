export interface UserData {
  id: string;
  email: string;
  display_name: string | null;
  password_hash: string;
  email_verified: boolean;
}
export interface UserView {
  id: string;
  email: string;
  display_name: string | null;
  role: string;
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