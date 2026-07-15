import type { Request, Response } from "express";
import { registerUser } from "../services/authService";
import {
  BreachedPasswordError,
  EmailAlreadyExistsError
} from "../types/errors";

async function showRegister(_req: Request, res: Response) {
  res.render("register");
}

async function register(req: Request, res: Response) {
  try {
    await registerUser(req.body);
    res.send("נרשמת בהצלחה ✅ (בהמשך נוסיף התחברות)");
  } catch (err) {
    if (err instanceof BreachedPasswordError) {
      return res.status(400).render("register", {
        errors: ["אחד מהפרטים שהזנת שגוי — נסה שוב"],
        values: req.body
      });
    }
    if (err instanceof EmailAlreadyExistsError) {
      // הודעה מכוונת-עמימות — לא מאשרת שהאימייל קיים
      return res.status(400).render("register", {
        errors: ["אחד מהפרטים שהזנת שגוי — נסה שוב"],
        values: req.body
      });
    }
    console.error("register failed:", err);
    res.status(500).render("register", {
      errors: ["ההרשמה נכשלה, נסה שוב"],
      values: req.body
    });
  }
}

export default { showRegister, register };
