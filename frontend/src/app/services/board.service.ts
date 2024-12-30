import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { Board } from '../models/board.model';
import { BehaviorSubject } from 'rxjs';
import { MessagesService } from '../services/messages/messages.service';
import { AuthService } from '../services/auth/auth.service';

@Injectable({
  providedIn: 'root',
})
export class BoardService {
  private unreadMessagesCount: { [boardId: string]: number } = {};
  private unreadMessagesSubject = new BehaviorSubject<{
    [boardId: string]: number;
  }>({});
  unreadMessages$ = this.unreadMessagesSubject.asObservable();

  private boardsSubject = new BehaviorSubject<Board[]>([]);
  boards$ = this.boardsSubject.asObservable();

  constructor(
    private http: HttpClient,
    private messagesService: MessagesService,
    private authService: AuthService
  ) {
    this.loadBoards();
  }

  private async loadBoards() {
    try {
      const response = await this.getBoards().toPromise();
      const boards = response as Board[];
      this.boardsSubject.next(boards);

      if (boards.length) {
        const userId = this.authService.getUserId();
        const counts = await this.messagesService.initializeUnreadCounts(
          boards,
          userId
        );
        this.updateUnreadCounts(counts);
      }
    } catch (error) {
      console.error('Failed to load boards:', error);
    }
  }

  private updateUnreadCounts(counts: { [boardId: string]: number }) {
    this.unreadMessagesCount = { ...this.unreadMessagesCount, ...counts };
    this.unreadMessagesSubject.next(this.unreadMessagesCount);
  }

  url = `${environment.baseUrl}/boards`;

  getBoards() {
    const url = `${this.url}/`;

    return this.http.get(url, { withCredentials: true });
  }

  createBoard(data: any) {
    const url = `${this.url}/`;

    const body = {
      name: data.name,
      description: data.description,
    };

    return this.http.post(url, body, { withCredentials: true });
  }

  updateBoardOrders(board: Board) {
    const url = `${this.url}/update-order`;

    return this.http.put(url, board, { withCredentials: true });
  }

  deleteBoard(id: string) {
    const url = `${this.url}/${id}`;

    return this.http.delete(url, { withCredentials: true });
  }

  joinBoard(code: string) {
    return this.http.post<Board>(
      `${this.url}/join`,
      { code },
      { withCredentials: true }
    );
  }

  getBoardByCode(code: string) {
    return this.http.get<Board>(`${this.url}/code/${code}`, {
      withCredentials: true,
    });
  }

  incrementUnreadCount(boardId: string) {
    this.unreadMessagesCount[boardId] =
      (this.unreadMessagesCount[boardId] || 0) + 1;
    this.unreadMessagesSubject.next({ ...this.unreadMessagesCount });
  }

  resetUnreadCount(boardId: string) {
    if (this.unreadMessagesCount[boardId]) {
      this.unreadMessagesCount[boardId] = 0;
      this.unreadMessagesSubject.next({ ...this.unreadMessagesCount });
    }
  }

  getUnreadCount(boardId: string): number {
    return this.unreadMessagesCount[boardId] || 0;
  }
}
