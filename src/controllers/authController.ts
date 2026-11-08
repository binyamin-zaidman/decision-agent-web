import type { Request, Response } from "express";
import {
  loginUser,
  registerUser,
  updateUserProfile,
  GetAllUsers
} from "../services/authService";
import {
  BreachedPasswordError,
  EmailNotVerifiedError,
  InvalidCredentialsError
} from "../types/errors";
import userRepository from "../repositories/userRepository";
import verificationService from "../services/verificationService";
import passwordResetService from "../services/passwordResetService";

async function showRegister(_req: Request, res: Response) {
  res.render("register");
}

async function register(req: Request, res: Response) {
  try {
    await registerUser(req.body);
    res.send("נרשמת בהצלחה ✅ בדוק את המייל שלך לאימות");
  } catch (err) {
    if (err instanceof BreachedPasswordError) {
      return res.status(400).render("register", {
        errors: ["הסיסמא שגויה — אנא בחר סיסמא אחרת."],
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

function regenerateSession(req: Request): Promise<void> {
  return new Promise((resolve, reject) =>
    req.session.regenerate((err) => (err ? reject(err) : resolve()))
  );
}
function saveSession(req: Request): Promise<void> {
  return new Promise((resolve, reject) =>
    req.session.save((err) => (err ? reject(err) : resolve()))
  );
}

async function showLogin(_req: Request, res: Response) {
  res.render("login");
}

async function login(req: Request, res: Response) {
  try {
    const user = await loginUser(req.body);

    await regenerateSession(req); // ← מזהה סשן חדש = session fixation מת
    req.session.userId = user.id;
    await saveSession(req); // ← לכתוב לפני ה-redirect (מניעת race)

    res.redirect("/me"); // here we nuvigate to home page after login, you can change it to any page you want
  } catch (err) {
    if (err instanceof InvalidCredentialsError) {
      return res.status(401).render("login", {
        errors: ["אימייל או סיסמה שגויים"],
        values: { email: req.body.email }
      });
    }
    if (err instanceof EmailNotVerifiedError) {
      return res.status(403).render("login", {
        errors: ["המייל עדיין לא אומת. בדוק את תיבת המייל שלך."],
        values: { email: req.body.email }
      });
    }
    res.status(500).render("login", {
      errors: ["ההתחברות נכשלה"],
      values: { email: req.body.email }
    });
  }
}

async function logout(req: Request, res: Response) {
  req.session.destroy((err) => {
    if (err) console.error("logout failed:", err);
    res.clearCookie("connect.sid");
    res.redirect("/login");
  });
}

async function me(req: Request, res: Response) {
  const user = await userRepository.findById(req.session.userId!); // requireLogin מבטיח שקיים
  res.render("me", { user });
}
async function usersList(req: Request, res: Response) {
  const users = await GetAllUsers();
  res.render("admin", { users });
}
async function updateProfile(req: Request, res: Response) {
  const userId = req.session.userId!;
  const userNameToChange = req.body.display_name;
  try {
    await updateUserProfile(userId, userNameToChange);
    res.redirect("/profile");
  } catch (err) {
    console.error("update profile failed:", err);
    res.status(500).render("profile", {
      errors: ["עדכון הפרופיל נכשל"],
      values: { display_name: userNameToChange }
    });
  }
}

async function showProfile(req: Request, res: Response) {
  const user = await userRepository.findById(req.session.userId!);
  res.render("profile", { user });
}
async function verifyEmail(req: Request, res: Response) {
  const token = req.query.token;
  if (!token || typeof token !== "string") {
    return res.status(400).send("קישור לא תקין");
  }
  const isValid = await verificationService.verifyToken(token);
  if (isValid) {
    res.send("אימות עבר בהצלחה");
  } else {
    res.status(400).send("הטוקן אינו תקף או שפג תוקפו");
  }
}

function showForgotPassword(_req: Request, res: Response) {
  res.render("forgot-password");
}
async function forgotPassword(req: Request, res: Response) {
  await passwordResetService.requestReset(req.body.email);
  res.send("אם הכתובת קיימת, שלחנו אליה קישור לאיפוס. בדוק את התיבה.");  // זהה תמיד
}

function showResetPassword(req: Request, res: Response) {
  const token = req.query.token;
  if (typeof token !== "string" || !token) return res.status(400).send("קישור לא תקין");
  res.render("reset-password", { token });
}

async function resetPassword(req: Request, res: Response) {
  try {
    const ok = await passwordResetService.resetPassword(req.body.token, req.body.password);
    if (!ok) return res.status(400).send("הקישור לא תקין או שפג תוקפו. בקש חדש.");
    res.redirect("/login");
  } catch (err) {
    if (err instanceof BreachedPasswordError) {
      return res.status(400).render("reset-password", {
        token: req.body.token,                               // שומרים את ה-token
        errors: ["הסיסמה נמצאה במאגר שנפרץ — בחר אחרת."]
      });
    }
    console.error("reset failed:", err);
    res.status(500).send("האיפוס נכשל");
  }
}

export default {
  showRegister,
  register,
  showLogin,
  login,
  logout,
  me,
  usersList,
  showProfile,
  updateProfile,
  verifyEmail,
  showForgotPassword,
  forgotPassword,
  showResetPassword,
  resetPassword
};
