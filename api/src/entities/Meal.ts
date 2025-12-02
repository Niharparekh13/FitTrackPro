import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne
} from "typeorm";
import { User } from "./User";

@Entity()
export class Meal {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  name!: string;

  @Column("integer")
  calories!: number;

  @Column("integer", { default: 0 })
  protein!: number;

  @Column("integer", { default: 0 })
  carbs!: number;

  @Column("integer", { default: 0 })
  fats!: number;

  @Column()
  date!: string;   // YYYY-MM-DD

  @ManyToOne(() => User, (user) => user.meals, { onDelete: "CASCADE" })
  user!: User;
}
