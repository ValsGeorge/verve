import { User } from "./users.interface";
import { Categories } from "./categories.interface";

export interface Task {
    id: string;
    title: string;
    description: string;
    createdAt: Date;
    updatedAt: Date;
    dueDate: Date;
    order: number;
    user: User;
    category: Categories;
    completed: boolean;
    label: string | null; // Single label color
}
