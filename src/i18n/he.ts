const he: Record<string, string> = {
  // errors
  INVALID_CREDENTIALS: "אימייל או סיסמה שגויים",
  EMAIL_NOT_VERIFIED:  "המייל עדיין לא אומת. בדוק את תיבת המייל שלך.",
  BREACHED_PASSWORD: "הסיסמה נמצאה במאגר שנפרץ — בחר אחרת",
  UPDATE_PROFILE_FAILED: "עדכון הפרופיל נכשל",
  LOGIN_FAILED:        "ההתחברות נכשלה - נסה שוב",
  REGISTER_FAILED:   "ההרשמה נכשלה, נסה שוב",
  REGISTER_SUCCESS:  "נרשמת בהצלחה ✅ בדוק את המייל שלך לאימות",
  DECISION_CREATE_FAILED: "יצירת החלטה נכשלה, נסה שוב",
  REQUEST_REJECTED: "הבקשה נדחתה. רענן את הדף ונסה שוב.",
  SHARE_FAILED: "שיתוף ההחלטה נכשל, נסה שוב",

  // labels
  LOGIN_TITLE:    "התחברות",
  REGISTER_TITLE:    "הרשמה",
  FIELD_EMAIL:    "אימייל",
  FIELD_PASSWORD: "סיסמה",
  ACTION_LOGIN:   "התחברות",
  ACTION_REGISTER:   "הרשמה",
  FIELD_DISPLAY_NAME: "שם משתמש",

  // titles / headings
  ADMIN_TITLE:         "ניהול משתמשים",
  BUDGET_TITLE:        "תקציב",
  BUDGET_HEADING:      "עדכון התקציב שלי",
  DECISION_NEW_TITLE:  "החלטה חדשה",
  DECISION_TITLE:      "החלטה",
  DECISIONS_TITLE:     "ההחלטות שלי",
  SHARE_TITLE:         "שיתוף החלטה",
  REMIND_TITLE:        "יצירת תזכורת",
  INVITE_TITLE:        "קבלת שיתוף החלטה",
  FORGOT_TITLE:        "איפוס סיסמה",
  RESET_TITLE:         "איפוס סיסמה",
  ME_TITLE:            "החשבון שלי",
  PROFILE_TITLE:       "עדכון פרופיל",
  PROFILE_HEADING:     "עדכון שם הפרופיל",

  // nav
  NAV_DECISIONS: "החלטות",
  NAV_BUDGET:    "תקציב",
  NAV_PROFILE:   "פרופיל",

  // decision sections (decision.njk + decision-pdf.njk)
  DECISION_QUESTION:       "השאלה",
  DECISION_REFRAME:        "מסגור מחדש",
  DECISION_OPTIONS:        "אפשרויות",
  DECISION_PROS:           "יתרונות",
  DECISION_CONS:           "חסרונות",
  DECISION_RECOMMENDATION: "המלצה",
  DECISION_REASONING:      "נימוק",
  DECISION_RISKS:          "סיכונים",

  // field labels
  FIELD_MONTHLY_INCOME:   "הכנסה חודשית",
  FIELD_MONTHLY_EXPENSES: "הוצאות חודשיות",
  FIELD_CURRENT_SAVINGS:  "חיסכון נוכחי",
  FIELD_NEW_PASSWORD:     "סיסמה חדשה",
  FIELD_PROFILE_NAME:     "שם הפרופיל",
  COL_DISPLAY_NAME:       "שם תצוגה",
  COL_ROLE:               "תפקיד",
  LABEL_NAME:             "שם",

  // actions (buttons / links)
  ACTION_SAVE:              "שמירת שינויים",
  ACTION_SHOW_DECISION:     "הצג החלטה",
  ACTION_NEW_DECISION:      "+ החלטה חדשה",
  ACTION_DOWNLOAD_PDF:      "הורד PDF",
  ACTION_SET_REMINDER:      "קבע תזכורת",
  ACTION_CREATE_REMINDER:   "צור תזכורת",
  ACTION_SHARE_DECISION:    "שתף החלטה",
  ACTION_SHARE:             "שתף",
  ACTION_ACCEPT:            "קבל",
  ACTION_SEND_LINK:         "שלח קישור",
  ACTION_RESET_PASSWORD:    "אפס סיסמה",
  ACTION_LOGOUT:            "התנתק",
  ACTION_BACK_TO_DECISIONS: "← חזרה לכל ההחלטות",
  ACTION_BACK_TO_DECISION:  "חזרה להחלטה",
  DECISION_SHARED_WITH_YOU: "משותף איתך",

  // free text / messages
  ME_LOGGED_IN:             "מחובר ✅",
  ADMIN_NO_USERS:           "אין משתמשים",
  DECISIONS_EMPTY:          "עדיין אין החלטות.",
  INVITE_CONFIRM:           "האם לקבל את שיתוף ההחלטה?",
  PROFILE_DESCRIPTION:      "השם שיוזן כאן יוצג בפרופיל שלך.",
  PROFILE_NAME_PLACEHOLDER: "לדוגמה: ישראל ישראלי",
  PROFILE_NAME_HINT:        "אפשר להזין עד 50 תווים.",

  // controller → message.njk
  EMAIL_VERIFIED:           "אימות עבר בהצלחה",
  INVALID_LINK:             "קישור לא תקין",
  TOKEN_INVALID_OR_EXPIRED: "הטוקן אינו תקף או שפג תוקפו",
  RESET_EMAIL_SENT:         "אם הכתובת קיימת, שלחנו אליה קישור לאיפוס. בדוק את התיבה.",
  RESET_LINK_INVALID:       "הקישור לא תקין או שפג תוקפו. בקש חדש.",
  RESET_FAILED:             "האיפוס נכשל",
  DECISION_NOT_FOUND:       "החלטה לא נמצאה",
  SHARE_LOAD_FAILED:        "טעינת מסך השיתוף נכשלה",
  INVITE_INVALID:           "הזמנה לא תקפה",
  PDF_EXPORT_FAILED:        "שגיאה בייצוא ל-PDF",
  SERVER_ERROR:             "משהו השתבש. נסה שוב מאוחר יותר.",
};

export function t(code: string): string {
  return he[code] ?? code;
}
