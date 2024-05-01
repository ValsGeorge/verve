export interface Task {
  id: string;
  title: string;
  description: string;
  created_at: string;
  updated_at: string;
  due_date: string;
  order: number;
  user: string;
  category: string;
}
