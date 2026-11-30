import "dotenv/config";
import { z } from "zod";

// Single source of truth for environment config.
// Parsed + validated ONCE here; a missing/invalid var crashes the boot loudly
// (fail-fast) instead of silently falling back to an insecure default —
// OWASP A05 (Security Misconfiguration). All issues are reported together.
const schema = z
  .object({
    NODE_ENV: z
      .enum(["development", "production", "test"])
      .default("development"),
    PORT: z.coerce.number().int().positive().default(3000),
    DATABASE_URL: z.string().min(1),
    SESSION_SECRET: z.string().min(32),
    APP_ORIGIN: z.url(),
    ANTHROPIC_API_KEY: z.string().min(1),
    SMTP_HOST: z.string().optional(),
    SMTP_PORT: z.preprocess(
      (v) => (v === "" ? undefined : v),
      z.coerce.number().int().positive().optional()
    ),
    SMTP_USER: z.string().optional(),
    SMTP_PASS: z.string().optional(),
    MAIL_FROM: z.string().optional(),
    CHROMIUM_PATH: z.string().optional()
  })
  .refine(
    (c) => {
      const n = [c.SMTP_HOST, c.SMTP_USER, c.SMTP_PASS].filter(Boolean).length;
      return n === 0 || n === 3;
    },
    {
      message: "SMTP_HOST/SMTP_USER/SMTP_PASS must be all set or all empty",
      path: ["SMTP_HOST"]
    }
  );

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  console.error("❌ Invalid environment variables:");
  for (const issue of parsed.error.issues) {
    console.error(`  ${issue.path.join(".")}: ${issue.message}`);
  }
  process.exit(1);
}

export const config = parsed.data;
