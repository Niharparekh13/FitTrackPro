import { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { AppDataSource } from "../config/data-source";
import { User } from "../entities/User";
import { AuthRequest } from "../middlewares/authMiddleware";

const userRepo = AppDataSource.getRepository(User);

function makeToken(user: User) {
  const secret = process.env.JWT_SECRET || "dev-secret";
  return jwt.sign({ userId: user.id }, secret, { expiresIn: "7d" });
}

function sanitizeUser(user: User) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    age: user.age,
    weight: user.weight
  };
}

// POST /api/auth/register
export async function register(req: Request, res: Response) {
  try {
    const { name, email, password, age, weight } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Name, email and password are required." });
    }

    const existing = await userRepo.findOne({ where: { email } });
    if (existing) {
      return res.status(400).json({ message: "Email is already registered." });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = userRepo.create({
      name,
      email,
      passwordHash,
      age: age ?? null,
      weight: weight ?? null
    });

    await userRepo.save(user);

    const token = makeToken(user);

    return res.status(201).json({
      token,
      user: sanitizeUser(user)
    });
  } catch (err) {
    console.error("register error:", err);
    return res.status(500).json({ message: "Registration failed." });
  }
}

// POST /api/auth/login
export async function login(req: Request, res: Response) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required." });
    }

    const user = await userRepo.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    const token = makeToken(user);

    return res.json({
      token,
      user: sanitizeUser(user)
    });
  } catch (err) {
    console.error("login error:", err);
    return res.status(500).json({ message: "Login failed." });
  }
}

// GET /api/auth/me
export async function getProfile(req: AuthRequest, res: Response) {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: "Unauthorized." });
    }

    const user = await userRepo.findOne({ where: { id: req.userId } });
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    return res.json(sanitizeUser(user));
  } catch (err) {
    console.error("getProfile error:", err);
    return res.status(500).json({ message: "Failed to load profile." });
  }
}

// PUT /api/auth/me
export async function updateProfile(req: AuthRequest, res: Response) {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: "Unauthorized." });
    }

    const user = await userRepo.findOne({ where: { id: req.userId } });
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const { name, age, weight } = req.body;

    if (name !== undefined && name.trim() !== "") {
      user.name = name.trim();
    }
    if (age !== undefined) {
      user.age = age === null || age === "" ? null : Number(age);
    }
    if (weight !== undefined) {
      user.weight = weight === null || weight === "" ? null : Number(weight);
    }

    await userRepo.save(user);

    return res.json(sanitizeUser(user));
  } catch (err) {
    console.error("updateProfile error:", err);
    return res.status(500).json({ message: "Failed to update profile." });
  }
}
