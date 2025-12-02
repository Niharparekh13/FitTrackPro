import { Router } from "express";
import {
  getGoals,
  createGoal,
  updateGoal,
  deleteGoal
} from "../controllers/GoalContoller";
import { authMiddleware } from "../middlewares/authMiddleware";

const router = Router();

router.use(authMiddleware);

router.get("/", getGoals);
router.post("/", createGoal);
router.put("/:id", updateGoal);
router.delete("/:id", deleteGoal);

export default router;
