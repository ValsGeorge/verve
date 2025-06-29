import { apiService } from './api';
import {
  Task,
  CreateTaskDto,
  UpdateTaskDto,
  UpdateTaskOrderDto,
} from '../types/board';

export class TaskService {
  async getTasks(boardId: string): Promise<Task[]> {
    return apiService.get<Task[]>(`/tasks/${boardId}`);
  }

  async getTaskById(id: string): Promise<Task> {
    return apiService.get<Task>(`/tasks/${id}`);
  }

  async createTask(taskData: CreateTaskDto): Promise<Task> {
    return apiService.post<Task>('/tasks', taskData);
  }

  async updateTask(id: string, taskData: UpdateTaskDto): Promise<Task> {
    return apiService.put<Task>(`/tasks/${id}`, taskData);
  }

  async deleteTask(id: string): Promise<void> {
    return apiService.delete<void>(`/tasks/${id}`);
  }

  async updateTaskOrder(orderData: UpdateTaskOrderDto): Promise<void> {
    return apiService.put<void>('/tasks/update-order', orderData);
  }

  async updateTaskCompletion(task: Task): Promise<Task> {
    return this.updateTask(task.id, { completed: task.completed });
  }

  async uploadTaskAttachment(taskId: string, file: any): Promise<Task> {
    const formData = new FormData();
    formData.append('attachment', file);

    return apiService.post<Task>(`/tasks/${taskId}/attachment`, formData);
  }

  async deleteTaskAttachment(taskId: string, publicId: string): Promise<void> {
    return apiService.delete<void>(`/tasks/${taskId}/attachment/${publicId}`);
  }
}

export const taskService = new TaskService();
