export interface Task {
  id: string;
  title: string;
  description: string;
  creation_date: string;
  update_date: string;
  due_date: string;
  order: number;
  user: string;
  category: string;
}
