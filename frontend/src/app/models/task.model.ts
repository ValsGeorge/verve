export interface Task {
  id: string;
  title: string;
  description: string;
  created_at: Date | null;
  updated_at: Date | null;
  due_date: Date | null;
  order: number;
  user: string;
  category: string;
}
