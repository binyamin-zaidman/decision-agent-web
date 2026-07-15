import { Router } from "express";
import authController from "../controllers/authController";
import { validate } from "../middleware/validate";
import { registerSchema } from "../validation/authSchema";

const router = Router();
router.get("/register",authController.showRegister);
router.post("/register", validate(registerSchema), authController.register);
export default router;