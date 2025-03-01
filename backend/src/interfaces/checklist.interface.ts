import { Task } from "./tasks.interface";

export interface Checklist {
    id: string;
    name: string;
    completed: boolean;
    task: Task;
    createdAt: Date;
    updatedAt: Date;
}
