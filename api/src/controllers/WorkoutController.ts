import { Response } from "express";
import { AppDataSource } from "../config/data-source";
import { Workout } from "../entities/Workout";
import { User } from "../entities/User";
import { AuthRequest } from "../middlewares/authMiddleware";

const workoutRepo = AppDataSource.getRepository(Workout);
const userRepo = AppDataSource.getRepository(User);

export async function getWorkouts(req: AuthRequest, res: Response) {
  try {
    if (!req.userId) return res.status(401).json({ message: "Unauthorized" });

    const workouts = await workoutRepo.find({
      where: { user: { id: req.userId } },
      order: { date: "DESC" }
    });

    return res.json(workouts);
  } catch (err) {
    console.error("getWorkouts error:", err);
    return res.status(500).json({ message: "Error loading workouts." });
  }
}

export async function createWorkout(req: AuthRequest, res: Response) {
  try {
    if (!req.userId) return res.status(401).json({ message: "Unauthorized" });

    const { type, duration, calories, date } = req.body;

    if (!type || !duration || !calories || !date) {
      return res.status(400).json({
        message: "type, duration, calories and date are required."
      });
    }

    const user = await userRepo.findOneBy({ id: req.userId });
    if (!user) {
      return res.status(401).json({ message: "User not found." });
    }

    const workout = workoutRepo.create({
      type,
      duration,
      calories,
      date,
      user
    });

    await workoutRepo.save(workout);
    return res.status(201).json(workout);
  } catch (err) {
    console.error("createWorkout error:", err);
    return res.status(500).json({ message: "Error creating workout." });
  }
}

export async function updateWorkout(req: AuthRequest, res: Response) {
  try {
    if (!req.userId) return res.status(401).json({ message: "Unauthorized" });

    const id = parseInt(req.params.id, 10);
    const workout = await workoutRepo.findOne({
      where: { id, user: { id: req.userId } }
    });

    if (!workout) {
      return res.status(404).json({ message: "Workout not found." });
    }

    const { type, duration, calories, date } = req.body;

    if (type !== undefined) workout.type = type;
    if (duration !== undefined) workout.duration = duration;
    if (calories !== undefined) workout.calories = calories;
    if (date !== undefined) workout.date = date;

    await workoutRepo.save(workout);
    return res.json(workout);
  } catch (err) {
    console.error("updateWorkout error:", err);
    return res.status(500).json({ message: "Error updating workout." });
  }
}

export async function deleteWorkout(req: AuthRequest, res: Response) {
  try {
    if (!req.userId) return res.status(401).json({ message: "Unauthorized" });

    const id = parseInt(req.params.id, 10);
    const result = await workoutRepo.delete({
      id,
      user: { id: req.userId } as any
    });

    if (result.affected === 0) {
      return res.status(404).json({ message: "Workout not found." });
    }

    return res.status(204).send();
  } catch (err) {
    console.error("deleteWorkout error:", err);
    return res.status(500).json({ message: "Error deleting workout." });
  }
}
