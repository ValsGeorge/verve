export interface Task {
  id: string;
  title: string;
  description: string;
  createdAt: Date | null;
  updatedAt: Date | null;
  due_date: Date | null;
  order: number;
  user: string;
  category: string;
}
