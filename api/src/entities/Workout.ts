import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne
} from "typeorm";
import { User } from "./User";

@Entity()
export class Workout {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  type!: string;

  @Column("integer")
  duration!: number;   // minutes

  @Column("integer")
  calories!: number;

  @Column()
  date!: string;       // YYYY-MM-DD

  @ManyToOne(() => User, (user) => user.workouts, { onDelete: "CASCADE" })
  user!: User;
}
