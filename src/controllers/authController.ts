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
    res.render("message", {code: "REGISTER_SUCCESS"} );
  } catch (err) {
    if (err instanceof BreachedPasswordError) {
      return res.status(400).render("register", {
        errors: [err.message],
        values: req.body
      });
    }
    console.error("register failed:", err);
    res.status(500).render("register", {
      errors: ["REGISTER_FAILED"],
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
    res.redirect("/me");
  } catch (err) {
    if (err instanceof InvalidCredentialsError) {
      return res.status(401).render("login", {
        errors: [err.message],
        values: { email: req.body.email }
      });
    }
    if (err instanceof EmailNotVerifiedError) {
      return res.status(403).render("login", {
        errors: [err.message],
        values: { email: req.body.email }
      });
    }
    res.status(500).render("login", {
      errors: ['LOGIN_FAILED'],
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
      errors: ["UPDATE_PROFILE_FAILED"],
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
    return res.status(400).render("message", { code: "INVALID_LINK" });
  }
  const isValid = await verificationService.verifyToken(token);
  if (isValid) {
    res.render("message", { code: "EMAIL_VERIFIED" });
  } else {
    res.status(400).render("message", { code: "TOKEN_INVALID_OR_EXPIRED" });
  }
}

function showForgotPassword(_req: Request, res: Response) {
  res.render("forgot-password");
}
async function forgotPassword(req: Request, res: Response) {
  await passwordResetService.requestReset(req.body.email);
  res.render("message", { code: "RESET_EMAIL_SENT" });  // זהה תמיד
}

function showResetPassword(req: Request, res: Response) {
  const token = req.query.token;
  if (typeof token !== "string" || !token) return res.status(400).render("message", { code: "INVALID_LINK" });
  res.render("reset-password", { token });
}

async function resetPassword(req: Request, res: Response) {
  try {
    const ok = await passwordResetService.resetPassword(req.body.token, req.body.password);
    if (!ok) return res.status(400).render("message", { code: "RESET_LINK_INVALID" });
    res.redirect("/login");
  } catch (err) {
    if (err instanceof BreachedPasswordError) {
      return res.status(400).render("reset-password", {
        token: req.body.token,                               // שומרים את ה-token
        errors: ["BREACHED_PASSWORD"]
      });
    }
    console.error("reset failed:", err);
    res.status(500).render("message", { code: "RESET_FAILED" });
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
