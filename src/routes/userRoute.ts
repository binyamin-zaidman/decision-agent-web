import { Router } from "express";
import authController from "../controllers/authController";
import { validate } from "../middleware/validate";
import { loginSchema, registerSchema, profileSchema, forgotPasswordSchema, resetPasswordSchema } from "../validation/authSchema";
import { requireLogin } from "../middleware/requireLogin";
import { csrfSynchronisedProtection } from "../middleware/csrf";
import { originCheck } from "../middleware/originCheck";
import { requireRole } from "../middleware/requireRole";
import { forgotPasswordLimiter, loginEmailSlowDown, loginIpLimiter, registerLimiter } from "../middleware/rateLimit";
import { requireQueryToken } from "../middleware/requireQueryToken";

const router = Router();
router.get("/register", authController.showRegister);
router.post("/register",originCheck,csrfSynchronisedProtection,validate(registerSchema, "register"), registerLimiter, authController.register);
router.get("/login", authController.showLogin);
router.post("/login",originCheck,csrfSynchronisedProtection, validate(loginSchema, "login"),loginEmailSlowDown, loginIpLimiter,authController.login);
router.post("/logout",originCheck,csrfSynchronisedProtection, authController.logout);
router.get("/me", requireLogin, authController.me);
router.get("/admin", requireLogin, requireRole("admin"), authController.usersList);
router.get("/profile",  requireLogin, authController.showProfile);
router.post("/profile",requireLogin,originCheck,csrfSynchronisedProtection, validate(profileSchema, "profile"),authController.updateProfile);
router.get("/verify-email", requireQueryToken, authController.verifyEmail);
router.get("/forgot-password", authController.showForgotPassword);
router.post("/forgot-password", originCheck, csrfSynchronisedProtection,validate(forgotPasswordSchema, "forgot-password"), forgotPasswordLimiter, authController.forgotPassword);
router.get("/reset-password", requireQueryToken, authController.showResetPassword);
router.post("/reset-password", originCheck, csrfSynchronisedProtection,validate(resetPasswordSchema, "reset-password"), authController.resetPassword);

export default router;
