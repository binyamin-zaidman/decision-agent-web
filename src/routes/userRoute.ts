import { Router } from "express";
import authController from "../controllers/authController";
import { validate } from "../middleware/validate";
import { loginSchema, registerSchema } from "../validation/authSchema";
import { requireLogin } from "../middleware/requireLogin";

const router = Router();
router.get("/register", authController.showRegister);
router.post("/register",validate(registerSchema, "register"),authController.register);
router.get("/login", authController.showLogin);
router.post("/login", validate(loginSchema, "login"), authController.login);
router.post("/logout", authController.logout);
router.get("/me", requireLogin, authController.me);
export default router;
