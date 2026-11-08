import { z } from "zod";
import type { Request, Response, NextFunction } from "express";

export function validate(schema: z.ZodType, view: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const errors = result.error.issues.map((i) => i.message);
      if (view) {
        return res.status(400).render(view, {
          errors,
          values: req.body,
          decisionId: req.params.id,
        });
      } else {
        return res.status(400).json({ errors });
      }
    }
    req.body = result.data; // ✅ normalized and validated data and securely typed
    next();
  };
}
