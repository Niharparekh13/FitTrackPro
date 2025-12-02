// api/src/test-app.ts
import "reflect-metadata";
import express from "express";
import cors from "cors";

import authRoutes from "./routes/auth.routes";
import workoutRoutes from "./routes/workout.routes";
import mealRoutes from "./routes/meal.routes";
import goalRoutes from "./routes/goal.routes";

// Create an Express app *without* starting an HTTP server.
// This is used only for Jest + Supertest tests.
const app = express();

app.use(
  cors({
    origin: "*",
  })
);

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/workouts", workoutRoutes);
app.use("/api/meals", mealRoutes);
app.use("/api/goals", goalRoutes);

// Named export so TS is 100% sure this is a module
export const testApp = app;

// (optional) default export if you ever want it
export default app;
