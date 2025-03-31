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
    labels: string[]; // Array of label colors
    members?: any[]; // Array of user ids
    completedAt?: Date;
    attachments?: Array<{
        url: string;
        public_id: string;
        filename: string;
    }>;
}
