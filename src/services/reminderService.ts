import reminderRepository from "../repositories/reminderRepository";
import mailer from "./mailer";
import { emails } from "../i18n/emails";

export async function sendDueReminders() {
  const due = await reminderRepository.claimDue();
  for (const r of due) {
    try{
      const link = `${process.env.APP_ORIGIN}/decisions/${r.decision_id}`;
      await mailer.sendMail({ to: r.email, ...emails.decisionReminder(link) });
    }catch(e){
      console.error(`[scheduler] reminder failed`, r.id, e);
    }
  }
}