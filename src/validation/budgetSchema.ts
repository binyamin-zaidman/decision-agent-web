import {z} from "zod";


const MAX_AGOROT = 100_000_000 * 100;   // תקרה: 100M ₪

const money = z
.string()
.trim()
.regex(/^\d+(\.\d{1,2})?$/, "סכום לא תקין")
.transform((s) => Math.round(parseFloat(s) * 100))
.refine((agorot) => agorot <= MAX_AGOROT, "סכום גדול מדי");


export const budgetInputSchema = z.object({
  monthly_income: money,
  monthly_expenses: money,
  current_savings: money
});
