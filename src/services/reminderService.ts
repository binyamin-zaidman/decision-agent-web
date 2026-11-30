import reminderRepository from "../repositories/reminderRepository";
import mailer from "./mailer";
import { emails } from "../i18n/emails";
import { config } from "../config";

export async function sendDueReminders() {
  const due = await reminderRepository.claimDue();
  for (const r of due) {
    try{
      const link = `${config.APP_ORIGIN}/decisions/${r.decision_id}`;
      await mailer.sendMail({ to: r.email, ...emails.decisionReminder(link) });
    }catch(e){
      console.error(`[scheduler] reminder failed`, r.id, e);
      try {
    await reminderRepository.releaseClaim(r.id);
  } catch (re) {
    console.error(`[scheduler] releaseClaim failed`, r.id, re);
  }}
  }
}