import passwordResetTokenRepository from "../repositories/passwordResetTokenRepository";
import userRepository from "../repositories/userRepository";
import { BreachedPasswordError } from "../types/errors";
import { generateToken, hashToken } from "../utils/token";
import breachService from "./breachService";
import mailer from "./mailer";
import { emails } from "../i18n/emails";
import sessionRepository from "../repositories/sessionRepository";
import passwordService from "./passwordService";
import { config } from "../config";

const TOKEN_TTL_MS = 60 * 60 * 1000; // שעה

async function requestReset(email: string): Promise<void> {
  const user = await userRepository.findByEmail(email.trim().toLowerCase());          
  if (!user) return;                                                                  
  await passwordResetTokenRepository.deleteByUser(user.id);                           
  const { token, tokenHash } = generateToken();                                       
  const expiresAt = new Date(Date.now() + TOKEN_TTL_MS);                              
  await passwordResetTokenRepository.createPasswordResetToken(user.id, tokenHash, expiresAt); 
  const link = `${config.APP_ORIGIN}/reset-password?token=${token}`;             
  await mailer.sendMail({ to: user.email, ...emails.passwordReset(link) });
}

async function resetPassword(rawToken: string, newPassword: string): Promise<boolean> {
  const tokenHash = hashToken(rawToken);
  const record = await passwordResetTokenRepository.findByHash(tokenHash);
  if (!record) return false;                                     // לא נמצא
  if (record.expires_at < new Date()) {                          // פג תוקף
    await passwordResetTokenRepository.deleteById(record.id);
    return false;
  }
  if (await breachService.isPasswordBreached(newPassword)) {     // breach — לפני צריכה!
    throw new BreachedPasswordError();
  }
  const newHash = await passwordService.hashPassword(newPassword);
  await userRepository.updatePassword(record.user_id, newHash);  // עדכון
  await passwordResetTokenRepository.deleteById(record.id);       // צריכה (חד-פעמי)
  await sessionRepository.deleteByUserId(record.user_id);         // ← ביטול sessions
  return true;
}

export default { requestReset, resetPassword };