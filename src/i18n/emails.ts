// User-facing email content. Hebrew lives here (the "edge" for email),
// not inside the service logic. Each builder returns { subject, body }.

export const emails = {
  accountExists: () => ({
    subject: "חשבון קיים",
    body: "כבר קיים חשבון עם המייל הזה. אם זה אתה — התחבר.",
  }),
  decisionShared: (link: string) => ({
    subject: "שותפה איתך החלטה",
    body: `לחץ על הקישור כדי להצטרף להחלטה: ${link}`,
  }),
  passwordReset: (link: string) => ({
    subject: "איפוס סיסמה",
    body: `לאיפוס: ${link}`,
  }),
  decisionReminder: (link: string) => ({
    subject: "תזכורת לגבי החלטה",
    body: `ביקשת תזכורת. צפה בהחלטה: ${link}`,
  }),
  verifyEmail: (link: string) => ({
    subject: "אימות כתובת המייל",
    body: `לאימות החשבון, היכנס לקישור:\n${link}`,
  }),
};
