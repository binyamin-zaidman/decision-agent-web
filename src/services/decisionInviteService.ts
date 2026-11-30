import decisionInviteRepository from "../repositories/decisionInviteRepository";
import decisionRepository from "../repositories/decisionRepository";
import userRepository from "../repositories/userRepository";
import { NotFoundError } from "../types/errors";
import { generateToken, hashToken } from "../utils/token";
import mailer from "./mailer";
import { emails } from "../i18n/emails";
import { config } from "../config";
const TTL = 24 * 60 * 60 * 1000; // 24 שעות

// decisionInviteService.ts
async function createInvite(decisionId: string, invitedEmail: string): Promise<void> {
  const { token, tokenHash } = generateToken();            // הכלי
  const expiresAt = new Date(Date.now() + TTL);
  await decisionInviteRepository.create(decisionId, invitedEmail, tokenHash, expiresAt);
  const link = `${config.APP_ORIGIN}/invites/accept?token=${token}`;
  void mailer
  .sendMail({ to: invitedEmail, ...emails.decisionShared(link) })
  .catch((e) => console.error("[invite] mail failed", e));
}

async function acceptInvite(rawToken: string, userId: string): Promise<string> {
  const invite = await decisionInviteRepository.findByHash(hashToken(rawToken));
  if (!invite) throw new NotFoundError();
  if (invite.expires_at < new Date()) { await decisionInviteRepository.deleteById(invite.id); throw new NotFoundError(); }
  const user = await userRepository.findById(userId);
  if (!user || user.email !== invite.invited_email) throw new NotFoundError();  
  await decisionRepository.createShare(invite.decision_id, userId);              
  await decisionInviteRepository.deleteById(invite.id);                         
  return invite.decision_id;
}

export { createInvite, acceptInvite };