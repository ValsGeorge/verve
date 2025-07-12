import { apiService } from './api';
import { Label } from '../types/task';

export interface CreateLabelData {
  color: string;
  name?: string;
  board: string;
}

export interface UpdateLabelData {
  id: string;
  color: string;
  name?: string;
  board?: string;
}

class LabelService {
  // Get all labels for a specific board
  async getLabelsByBoardId(boardId: string): Promise<Label[]> {
    return apiService.get<Label[]>(`/labels/board/${boardId}`);
  }

  // Get all labels for the current user
  async getLabelsByUserId(userId: string): Promise<Label[]> {
    return apiService.get<Label[]>(`/labels/user/${userId}`);
  }

  // Get a specific label by ID
  async getLabelById(labelId: string): Promise<Label> {
    return apiService.get<Label>(`/labels/single/${labelId}`);
  }

  // Create a new label
  async createLabel(labelData: CreateLabelData): Promise<Label> {
    return apiService.post<Label>('/labels', labelData);
  }

  // Update an existing label
  async updateLabel(
    labelId: string,
    labelData: Partial<UpdateLabelData>
  ): Promise<Label> {
    return apiService.put<Label>(`/labels/${labelId}`, labelData);
  }

  // Delete a label
  async deleteLabel(labelId: string): Promise<void> {
    return apiService.delete<void>(`/labels/${labelId}`);
  }
}

export const labelService = new LabelService();
