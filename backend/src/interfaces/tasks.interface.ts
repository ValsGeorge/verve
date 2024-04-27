import { User } from "./users.interface";
import { Categories } from "./categories.interface";

export interface Task {
    id: string;
    title: string;
    description: string;
    created_at: Date;
    updated_at: Date;
    due_date: Date;
    order: number;
    user: User;
    category: Categories;
}
