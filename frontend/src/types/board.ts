export interface User {
  id: string;
  username: string;
  email: string;
  profilePicture?: string;
}

export interface Board {
  id: string;
  name: string;
  description: string;
  owner: User;
  members: User[];
  code: string;
  order: number;
  createdAt: Date | string;
  updatedAt: Date | string;
  unreadCount?: number;
}

export interface Category {
  id: string;
  name: string;
  user: User;
  board: Board;
  order: number;
  createdAt: Date | string;
  updatedAt: Date | string;
  tasks?: Task[];
  isEditing?: boolean;
  isFiltering?: boolean;
}

export interface Label {
  id: string;
  name: string;
  color: string;
  board: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  createdAt: Date | string;
  updatedAt: Date | string;
  dueDate?: Date | string;
  order: number;
  user: User;
  category: Category;
  completed: boolean;
  labels: Label[];
  members?: User[];
  completedAt?: Date | string;
  attachments?: Array<{
    url: string;
    public_id: string;
    filename: string;
  }>;
}

export interface CreateBoardDto {
  name: string;
  description?: string;
}

export interface CreateCategoryDto {
  name: string;
  boardId: string;
}

export interface CreateTaskDto {
  title: string;
  description?: string;
  categoryId: string;
  boardId: string;
  dueDate?: Date | string;
  labels?: string[];
  members?: string[];
}

export interface UpdateTaskDto
  extends Partial<Omit<CreateTaskDto, 'labels' | 'members'>> {
  completed?: boolean;
  labels?: string[] | Label[];
  members?: string[] | User[];
}

export interface UpdateTaskOrderDto {
  taskId: string;
  boardId: string;
  sourceCategoryId: string;
  targetCategoryId: string;
  newOrder: number;
}

export interface UpdateCategoryOrderDto {
  categoryId: string;
  boardId: string;
  newOrder: number;
}
