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

export type DecisionResult=z.infer<typeof decisionSchema>