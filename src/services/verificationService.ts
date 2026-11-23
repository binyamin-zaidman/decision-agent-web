import userRepository from "../repositories/userRepository";
import verificationTokenRepository from "../repositories/verificationTokenRepository";
import { generateToken, hashToken } from "../utils/token";
import mailer from "./mailer";
import { emails } from "../i18n/emails";
import { config } from "../config";

const TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 שעות

async function sendVerificationEmail(user: { id: string; email: string }): Promise<void> {
  await verificationTokenRepository.deleteByUser(user.id);   // רק טוקן אחד פעיל
  const { token, tokenHash } = generateToken();              // raw למייל, hash ל-DB
  const expiresAt = new Date(Date.now() + TOKEN_TTL_MS);
  await verificationTokenRepository.createVerificationToken(user.id, tokenHash, expiresAt);

  const link = `${config.APP_ORIGIN}/verify-email?token=${token}`;
  await mailer.sendMail({ to: user.email, ...emails.verifyEmail(link) });
}

async function verifyToken(rawToken:string):Promise<boolean>{
  const tokenHash = hashToken(rawToken)
  const record = await verificationTokenRepository.findByHash(tokenHash);
  if (!record) return false
  if(record.expires_at< new Date()) {await verificationTokenRepository.deleteById(record.id); return false}
  await userRepository.markEmailVerified(record.user_id);
  await verificationTokenRepository.deleteById(record.id);
  return true;

 
}

export default { sendVerificationEmail, verifyToken };