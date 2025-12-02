// api/src/app.ts
import "reflect-metadata";
import express from "express";
import cors from "cors";
import { AppDataSource } from "./config/data-source";
import authRoutes from "./routes/auth.routes";
import workoutRoutes from "./routes/workout.routes";
import mealRoutes from "./routes/meal.routes";
import goalRoutes from "./routes/goal.routes";

const app = express();

/**
 * CORS CONFIG
 * Your frontend is running on:
 *   - http://127.0.0.1:5017
 *   - (optionally) http://localhost:5017
 *
 * Allow those origins so the browser can call the API without CORS errors.
 * For a school project this is totally fine.
 */
app.use(
  cors({
    origin: [
      "http://127.0.0.1:5017",
      "http://localhost:5017",
    ],
    // we use JWT in headers, no cookies, so no need for credentials:true
  })
);

app.use(express.json());

// mount API routes
app.use("/api/auth", authRoutes);
app.use("/api/workouts", workoutRoutes);
app.use("/api/meals", mealRoutes);
app.use("/api/goals", goalRoutes);

const PORT = process.env.PORT || 4000;

AppDataSource.initialize()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`API running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Data source init error:", err);
  });

export default app;

