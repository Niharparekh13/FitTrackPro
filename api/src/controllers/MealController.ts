import { Response } from "express";
import { AppDataSource } from "../config/data-source";
import { Meal } from "../entities/Meal";
import { User } from "../entities/User";
import { AuthRequest } from "../middlewares/authMiddleware";

const mealRepo = AppDataSource.getRepository(Meal);
const userRepo = AppDataSource.getRepository(User);

export async function getMeals(req: AuthRequest, res: Response) {
  try {
    if (!req.userId) return res.status(401).json({ message: "Unauthorized" });

    const meals = await mealRepo.find({
      where: { user: { id: req.userId } },
      order: { date: "DESC" }
    });

    return res.json(meals);
  } catch (err) {
    console.error("getMeals error:", err);
    return res.status(500).json({ message: "Error loading meals." });
  }
}

export async function createMeal(req: AuthRequest, res: Response) {
  try {
    if (!req.userId) return res.status(401).json({ message: "Unauthorized" });

    const { name, calories, protein, carbs, fats, date } = req.body;

    if (!name || !calories || !date) {
      return res.status(400).json({
        message: "name, calories and date are required."
      });
    }

    const user = await userRepo.findOneBy({ id: req.userId });
    if (!user) {
      return res.status(401).json({ message: "User not found." });
    }

    const meal = mealRepo.create({
      name,
      calories,
      protein: protein ?? 0,
      carbs: carbs ?? 0,
      fats: fats ?? 0,
      date,
      user
    });

    await mealRepo.save(meal);
    return res.status(201).json(meal);
  } catch (err) {
    console.error("createMeal error:", err);
    return res.status(500).json({ message: "Error creating meal." });
  }
}

export async function updateMeal(req: AuthRequest, res: Response) {
  try {
    if (!req.userId) return res.status(401).json({ message: "Unauthorized" });

    const id = parseInt(req.params.id, 10);
    const meal = await mealRepo.findOne({
      where: { id, user: { id: req.userId } }
    });

    if (!meal) {
      return res.status(404).json({ message: "Meal not found." });
    }

    const { name, calories, protein, carbs, fats, date } = req.body;

    if (name !== undefined) meal.name = name;
    if (calories !== undefined) meal.calories = calories;
    if (protein !== undefined) meal.protein = protein;
    if (carbs !== undefined) meal.carbs = carbs;
    if (fats !== undefined) meal.fats = fats;
    if (date !== undefined) meal.date = date;

    await mealRepo.save(meal);
    return res.json(meal);
  } catch (err) {
    console.error("updateMeal error:", err);
    return res.status(500).json({ message: "Error updating meal." });
  }
}

export async function deleteMeal(req: AuthRequest, res: Response) {
  try {
    if (!req.userId) return res.status(401).json({ message: "Unauthorized" });

    const id = parseInt(req.params.id, 10);
    const result = await mealRepo.delete({
      id,
      user: { id: req.userId } as any
    });

    if (result.affected === 0) {
      return res.status(404).json({ message: "Meal not found." });
    }

    return res.status(204).send();
  } catch (err) {
    console.error("deleteMeal error:", err);
    return res.status(500).json({ message: "Error deleting meal." });
  }
}
