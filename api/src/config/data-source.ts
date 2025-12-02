// api/src/config/data-source.ts
import "reflect-metadata";
import { DataSource } from "typeorm";
import { User } from "../entities/User";
import { Workout } from "../entities/Workout";
import { Meal } from "../entities/Meal";
import { Goal } from "../entities/Goal";

export const AppDataSource = new DataSource({
  type: "sqlite",
  database: process.env.DB_PATH || "fittrack.sqlite",
  synchronize: true,
  logging: false,
  entities: [User, Workout, Meal, Goal],
});
