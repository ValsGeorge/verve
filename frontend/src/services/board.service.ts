import { apiService } from './api';
import { Board, CreateBoardDto } from '../types/board';

export class BoardService {
  async getBoards(): Promise<Board[]> {
    return apiService.get<Board[]>('/boards');
  }

  async getBoardById(id: string): Promise<Board> {
    return apiService.get<Board>(`/boards/${id}`);
  }

  async getBoardByCode(code: string): Promise<Board> {
    return apiService.get<Board>(`/boards/code/${code}`);
  }

  async createBoard(boardData: CreateBoardDto): Promise<Board> {
    return apiService.post<Board>('/boards', boardData);
  }

  async joinBoard(code: string): Promise<Board> {
    return apiService.post<Board>('/boards/join', { code });
  }

  async updateBoard(
    id: string,
    boardData: Partial<CreateBoardDto>
  ): Promise<Board> {
    return apiService.put<Board>(`/boards/${id}`, boardData);
  }

  async deleteBoard(id: string): Promise<void> {
    return apiService.delete<void>(`/boards/${id}`);
  }

  async updateBoardOrders(
    boards: { id: string; order: number }[]
  ): Promise<void> {
    return apiService.put<void>('/boards/update-order', { boards });
  }
}

export const boardService = new BoardService();
