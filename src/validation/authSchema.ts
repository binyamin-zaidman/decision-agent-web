import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().trim().toLowerCase().email("email address not valid").max(255),
  password: z.string().min(8, "password must be at least 8 characters").max(128),
  display_name: z.string().trim().max(100).optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("invalid credentials").max(255),
  password: z.string().min(1).max(128),
});

export const profileSchema = z.object({
  display_name: z.string().trim().max(50).optional()
    .transform((v) => (v && v.length > 0 ? v : null)),
})

export const forgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(255),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1).max(512),
  password: z.string().min(8).max(128),
});