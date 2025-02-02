export interface Checklist {
  id: string;
  name: string;
  completed: boolean;
  task: string; // Changed from task: string to taskId
  createdAt: Date;
  updatedAt: Date;
}
