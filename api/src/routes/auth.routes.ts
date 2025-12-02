import { Router } from "express";
import {
  register,
  login,
  getProfile,
  updateProfile
} from "../controllers/AuthController";
import { authMiddleware } from "../middlewares/authMiddleware";

const router = Router();

// public
router.post("/register", register);
router.post("/login", login);

// protected
router.get("/me", authMiddleware, getProfile);
router.put("/me", authMiddleware, updateProfile);

export default router;
