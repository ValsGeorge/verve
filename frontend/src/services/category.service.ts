import { apiService } from './api';
import { Category, CreateCategoryDto } from '../types/category';
import { UpdateCategoryOrderDto } from '../types/board';

export class CategoryService {
  async getCategories(boardId: string): Promise<Category[]> {
    return apiService.get<Category[]>(`/categories/${boardId}`);
  }

  async getCategoryById(id: string): Promise<Category> {
    return apiService.get<Category>(`/categories/${id}`);
  }

  async createCategory(categoryData: CreateCategoryDto): Promise<Category> {
    return apiService.post<Category>('/categories', categoryData);
  }

  async updateCategory(
    id: string,
    categoryData: Partial<CreateCategoryDto>
  ): Promise<Category> {
    return apiService.put<Category>(`/categories/${id}`, categoryData);
  }

  async deleteCategory(id: string): Promise<void> {
    return apiService.delete<void>(`/categories/${id}`);
  }

  async updateCategoryOrders(
    categories: UpdateCategoryOrderDto[]
  ): Promise<void> {
    return apiService.post<void>('/categories/update-order', { categories });
  }
}

export const categoryService = new CategoryService();
