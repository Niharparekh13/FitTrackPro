import { Response } from "express";
import { AppDataSource } from "../config/data-source";
import { Goal } from "../entities/Goal";
import { User } from "../entities/User";
import { AuthRequest } from "../middlewares/authMiddleware";

const goalRepo = AppDataSource.getRepository(Goal);
const userRepo = AppDataSource.getRepository(User);

export async function getGoals(req: AuthRequest, res: Response) {
  try {
    if (!req.userId) return res.status(401).json({ message: "Unauthorized" });

    const goals = await goalRepo.find({
      where: { user: { id: req.userId } },
      order: { dueDate: "ASC" }
    });

    return res.json(goals);
  } catch (err) {
    console.error("getGoals error:", err);
    return res.status(500).json({ message: "Error loading goals." });
  }
}

export async function createGoal(req: AuthRequest, res: Response) {
  try {
    if (!req.userId) return res.status(401).json({ message: "Unauthorized" });

    const { title, target, current, dueDate } = req.body;

    if (!title || !target || !dueDate) {
      return res
        .status(400)
        .json({ message: "title, target and dueDate are required." });
    }

    const user = await userRepo.findOneBy({ id: req.userId });
    if (!user) {
      return res.status(401).json({ message: "User not found." });
    }

    const goal = goalRepo.create({
      title,
      target,
      current: current ?? 0,
      dueDate,
      user
    });

    await goalRepo.save(goal);
    return res.status(201).json(goal);
  } catch (err) {
    console.error("createGoal error:", err);
    return res.status(500).json({ message: "Error creating goal." });
  }
}

export async function updateGoal(req: AuthRequest, res: Response) {
  try {
    if (!req.userId) return res.status(401).json({ message: "Unauthorized" });

    const id = parseInt(req.params.id, 10);
    const goal = await goalRepo.findOne({
      where: { id, user: { id: req.userId } }
    });

    if (!goal) {
      return res.status(404).json({ message: "Goal not found." });
    }

    const { title, target, current, dueDate } = req.body;

    if (title !== undefined) goal.title = title;
    if (target !== undefined) goal.target = target;
    if (current !== undefined) goal.current = current;
    if (dueDate !== undefined) goal.dueDate = dueDate;

    await goalRepo.save(goal);
    return res.json(goal);
  } catch (err) {
    console.error("updateGoal error:", err);
    return res.status(500).json({ message: "Error updating goal." });
  }
}

export async function deleteGoal(req: AuthRequest, res: Response) {
  try {
    if (!req.userId) return res.status(401).json({ message: "Unauthorized" });

    const id = parseInt(req.params.id, 10);
    const result = await goalRepo.delete({
      id,
      user: { id: req.userId } as any
    });

    if (result.affected === 0) {
      return res.status(404).json({ message: "Goal not found." });
    }

    return res.status(204).send();
  } catch (err) {
    console.error("deleteGoal error:", err);
    return res.status(500).json({ message: "Error deleting goal." });
  }
}
