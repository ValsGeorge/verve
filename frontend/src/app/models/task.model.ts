export interface Task {
  id: string;
  title: string;
  description: string;
  creation_date: string;
  update_date: string;
  due_date: string;
  category: string;
  order: number;
  userID: number;
}
