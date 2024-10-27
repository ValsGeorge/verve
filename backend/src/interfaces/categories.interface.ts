import { Boards } from "./boards.interface";
import { Task } from "./tasks.interface";
import { User } from "./users.interface";

export interface Categories {
    id: string;
    name: string;
    user: User;
    board: Boards;
    tasks: Task[];
    order: number;
    createdAt: Date;
    updatedAt: Date;
}
