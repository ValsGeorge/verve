import { Task } from "./tasks.interface";
import { User } from "./users.interface";

export interface Categories {
    id: string;
    name: string;
    user: User;
    tasks: Task[];
    order: number;
    created_at: Date;
    updated_at: Date;
}
