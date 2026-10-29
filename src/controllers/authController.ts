import type { Request, Response } from "express";
import { loginUser, registerUser, updateUserProfile, GetAllUsers} from "../services/authService";
import {
  BreachedPasswordError,
  EmailAlreadyExistsError,
  InvalidCredentialsError
} from "../types/errors";
import userRepository from "../repositories/userRepository";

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
        errors: [
          "הסיסמא שגויה — היא נמצאה במאגר סיסמאות שנפרצו בעבר, אנא בחר סיסמא אחרת."
        ],
        values: req.body
      });
    }
    if (err instanceof EmailAlreadyExistsError) {
      return res.status(400).render("register", {
        errors: ["האימייל כבר קיים במערכת, אנא בחר אימייל אחר."],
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

    res.redirect("/me");// here we nuvigate to home page after login, you can change it to any page you want
  } catch (err) {
    if (err instanceof InvalidCredentialsError) {
      return res.status(401).render("login", {
        errors: ["אימייל או סיסמה שגויים"],
        values: { email: req.body.email }
      });
    }
    console.error("login failed:", err);
    res
      .status(500)
      .render("login", {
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



export default { showRegister, register, showLogin, login, logout, me, usersList, showProfile, updateProfile };
