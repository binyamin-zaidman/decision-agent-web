import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().trim().toLowerCase().email("email address not valid").max(255),
  password: z.string().min(8, "password must be at least 8 characters").max(128),
  display_name: z.string().trim().max(100).optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
});