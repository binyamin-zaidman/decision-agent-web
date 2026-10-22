import { Router } from "express";
import authController from "../controllers/authController";
import { validate } from "../middleware/validate";
import { loginSchema, registerSchema } from "../validation/authSchema";
import { requireLogin } from "../middleware/requireLogin";
import { csrfSynchronisedProtection } from "../middleware/csrf";

const router = Router();
router.get("/register", authController.showRegister);
router.post("/register",csrfSynchronisedProtection,validate(registerSchema, "register"),authController.register);
router.get("/login", authController.showLogin);
router.post("/login",csrfSynchronisedProtection, validate(loginSchema, "login"), authController.login);
router.post("/logout",csrfSynchronisedProtection, authController.logout);
router.get("/me", requireLogin, authController.me);
export default router;
