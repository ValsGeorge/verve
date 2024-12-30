import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { Board } from '../models/board.model';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class BoardService {
  private unreadMessagesCount: { [boardId: string]: number } = {};
  private unreadMessagesSubject = new BehaviorSubject<{
    [boardId: string]: number;
  }>({});
  unreadMessages$ = this.unreadMessagesSubject.asObservable();

  constructor(private http: HttpClient) {}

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
    this.unreadMessagesCount[boardId] = 0;
    this.unreadMessagesSubject.next({ ...this.unreadMessagesCount });
  }

  getUnreadCount(boardId: string): number {
    return this.unreadMessagesCount[boardId] || 0;
  }
}
