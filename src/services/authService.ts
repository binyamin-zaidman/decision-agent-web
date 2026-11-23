import { randomBytes } from "node:crypto";
import userRepository from "../repositories/userRepository";
import {
  BreachedPasswordError,
  EmailAlreadyExistsError,
  EmailNotVerifiedError,
  InvalidCredentialsError
} from "../types/errors";
import { LoginInput, RegisterInput, UserData } from "../types/userType";
import breachService from "./breachService";
import passwordService from "./passwordService";
import verificationService from "./verificationService";
import mailer from "./mailer";
import { emails } from "../i18n/emails";


export async function registerUser(input: RegisterInput): Promise<void> {
  const normalizedEmail = input.email.trim().toLowerCase();
  if (await breachService.isPasswordBreached(input.password)) {
    throw new BreachedPasswordError();
  }
  const hashedPassword = await passwordService.hashPassword(input.password);

  try{const user = await userRepository.createUser({
    email: normalizedEmail,
    password_hash: hashedPassword,
    display_name: input.display_name
  });
  await verificationService.sendVerificationEmail(user);  
 }catch(err){
 if (err instanceof EmailAlreadyExistsError) {
      await mailer.sendMail({ to: normalizedEmail, ...emails.accountExists() });          // קיים → לא מסגירים
      return;                                                               // תגובה ניטרלית
    }
    throw err; 
}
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

if (!user.email_verified) {         
  throw new EmailNotVerifiedError();
}
return user;
}

export function getAllUsers() {
  return userRepository.findAll();
}

export function getUserById(userId: string) {
  return userRepository.findById(userId);
}

export const updateUserProfile = (userId: string, displayName: string) => {
  return userRepository.updateProfile(userId, displayName);
};
