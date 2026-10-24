import { Router } from "express";
import authController from "../controllers/authController";
import { validate } from "../middleware/validate";
import { loginSchema, registerSchema } from "../validation/authSchema";
import { requireLogin } from "../middleware/requireLogin";
import { csrfSynchronisedProtection } from "../middleware/csrf";
import { originCheck } from "../middleware/originCheck";

const router = Router();
router.get("/register", authController.showRegister);
router.post("/register",originCheck,csrfSynchronisedProtection,validate(registerSchema, "register"),authController.register);
router.get("/login", authController.showLogin);
router.post("/login",originCheck,csrfSynchronisedProtection, validate(loginSchema, "login"), authController.login);
router.post("/logout",originCheck,csrfSynchronisedProtection, authController.logout);
router.get("/me", requireLogin, authController.me);
export default router;
