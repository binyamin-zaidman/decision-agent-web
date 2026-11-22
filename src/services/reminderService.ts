import reminderRepository from "../repositories/reminderRepository";
import mailer from "./mailer";

export async function sendDueReminders() {
  const due = await reminderRepository.claimDue();
  for (const r of due) {
    try{
      await mailer.sendMail({ to: r.email, subject: "תזכורת לגבי החלטה", body:`ביקשת תזכורת. צפה בהחלטה: ${process.env.APP_ORIGIN}/decisions/${r.decision_id}` });
    }catch(e){
      console.error(`[scheduler] reminder failed`, r.id, e);
    }
  }
}