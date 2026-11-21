import z from "zod"

export const decisionSchema = z.object({
  reframe: z.string(),
  options: z.array(z.object({
    name: z.string(),
    pros: z.array(z.string()),
    cons: z.array(z.string())
  })),
  recommendation: z.string(),
  reasoning: z.string(),
  risks: z.array(z.string())
})

export const decisionInputSchema = z.object({
  prompt: z.string().trim().min(1).max(2000),
});

export const shareInputSchema = z.object({
email: z.string().trim().toLowerCase().pipe(z.email("invalid email").max(255)),
});

export const acceptInviteSchema = z.object({
  token: z.string().min(1).max(512),
});

export const remindSchema = z.object({
  remindAt: z.coerce.date().refine((d) => {
  const now = new Date();
  const max = new Date();
  max.setFullYear(now.getFullYear() + 2);   // עד שנתיים קדימה
  return d > now && d < max;
}, { message: "תאריך חייב להיות בעתיד, עד שנתיים" })
});


export type DecisionResult=z.infer<typeof decisionSchema>