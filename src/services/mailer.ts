export type Mail = { to: string; subject: string; body: string };

async function sendMail(mail: Mail): Promise<void> {
  console.log(`\n[mailer] → ${mail.to}\n${mail.subject}\n${mail.body}\n`);
}
export default { sendMail };