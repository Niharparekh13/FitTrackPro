import { Router } from "express";
import {
  getWorkouts,
  createWorkout,
  updateWorkout,
  deleteWorkout
} from "../controllers/WorkoutController";
import { authMiddleware } from "../middlewares/authMiddleware";

const router = Router();

// protect all workout routes
router.use(authMiddleware);

// GET /api/workouts
router.get("/", getWorkouts);

// POST /api/workouts
router.post("/", createWorkout);

// PUT /api/workouts/:id
router.put("/:id", updateWorkout);

// DELETE /api/workouts/:id
router.delete("/:id", deleteWorkout);

export default router;
