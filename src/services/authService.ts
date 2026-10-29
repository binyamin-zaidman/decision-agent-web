import { randomBytes } from "node:crypto";
import userRepository from "../repositories/userRepository";
import {
  BreachedPasswordError,
  InvalidCredentialsError
} from "../types/errors";
import { LoginInput, RegisterInput, UserData } from "../types/userType";
import breachService from "./breachService";
import passwordService from "./passwordService";


export async function registerUser(input: RegisterInput): Promise<UserData> {
  const normalizedEmail = input.email.trim().toLowerCase();
  if (await breachService.isPasswordBreached(input.password)) {
    throw new BreachedPasswordError();
  }
  const hashedPassword = await passwordService.hashPassword(input.password);

  const result = await userRepository.createUser({
    email: normalizedEmail,
    password_hash: hashedPassword,
    display_name: input.display_name
  });

  return result;
}
const dummyHashPromise = passwordService.hashPassword(
  randomBytes(32).toString("hex")
);

export async function loginUser(input: LoginInput): Promise<UserData> {
  const normalizedEmail = input.email.trim().toLowerCase();
  const user = await userRepository.findByEmail(normalizedEmail);

  const hashToCheck = user?.password_hash ?? (await dummyHashPromise);
  const isMatch = await passwordService.verifyPassword(
    hashToCheck,
    input.password
  );

  if (!user || !isMatch) {
    throw new InvalidCredentialsError();
  }
  return user;
}

export function GetAllUsers() {
  return userRepository.findAll();
}

export const updateUserProfile = async (userId: string, displayName: string) => {
  return userRepository.updateProfile(userId, displayName);
};
