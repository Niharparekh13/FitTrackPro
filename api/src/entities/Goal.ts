import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne
} from "typeorm";
import { User } from "./User";

@Entity()
export class Goal {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  title!: string;

  @Column("integer")
  target!: number;

  @Column("integer", { default: 0 })
  current!: number;

  @Column()
  dueDate!: string;  // YYYY-MM-DD

  @ManyToOne(() => User, (user) => user.goals, { onDelete: "CASCADE" })
  user!: User;
}
