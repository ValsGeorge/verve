export interface Task {
  id: string;
  title: string;
  description: string;
  createdAt: Date | null;
  updatedAt: Date | null;
  dueDate: Date | null;
  order: number;
  user: string;
  completed: boolean;
  category: string;
  labels: string[]; // Change back to array of labels
}
