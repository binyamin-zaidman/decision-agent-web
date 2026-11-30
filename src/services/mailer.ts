import nodemailer from "nodemailer";
import { config } from "../config";

export type Mail = { to: string; subject: string; body: string };

const port = config.SMTP_PORT ?? 465;
const secure = port === 465;
// Build the transport once — only if SMTP is configured.
// No SMTP (e.g. dev) → fall back to the console stub, so nothing breaks.
const transport =
  config.SMTP_HOST && config.SMTP_USER && config.SMTP_PASS
    ? nodemailer.createTransport({
        host: config.SMTP_HOST,
        port,
        secure,
        requireTLS: !secure,                 // ← 587: חובה STARTTLS, אחרת נכשל (fail-closed)
        auth: { user: config.SMTP_USER, pass: config.SMTP_PASS },
      })
    : null;

async function sendMail(mail: Mail): Promise<void> {
  if (!transport) {
    console.log(`\n[mailer:stub] → ${mail.to}\n${mail.subject}\n${mail.body}\n`);
    return;
  }
  await transport.sendMail({
    from: config.MAIL_FROM ?? config.SMTP_USER,
    to: mail.to,
    subject: mail.subject,
    text: mail.body,
  });
}

export default { sendMail };  