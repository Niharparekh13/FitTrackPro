import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany
} from "typeorm";
import { Workout } from "./Workout";
import { Meal } from "./Meal";
import { Goal } from "./Goal";

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  name!: string;

  @Column({ unique: true })
  email!: string;

  @Column()
  passwordHash!: string;

  @Column("integer", { nullable: true })
  age!: number | null;

  @Column("integer", { nullable: true })
  weight!: number | null;

  @OneToMany(() => Workout, (workout) => workout.user)
  workouts!: Workout[];

  @OneToMany(() => Meal, (meal) => meal.user)
  meals!: Meal[];

  @OneToMany(() => Goal, (goal) => goal.user)
  goals!: Goal[];
}
