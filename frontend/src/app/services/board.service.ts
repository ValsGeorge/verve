import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { Board } from '../models/board.model';
import { BehaviorSubject, Observable } from 'rxjs';
import { MessagesService } from '../services/messages/messages.service';
import { AuthService } from '../services/auth/auth.service';

@Injectable({
  providedIn: 'root',
})
export class BoardService {
  private boardsSubject = new BehaviorSubject<Board[]>([]);
  boards$ = this.boardsSubject.asObservable();

  constructor(
    private http: HttpClient,
    private messagesService: MessagesService,
    private authService: AuthService
  ) {
    this.loadBoards();
  }

  // Fetches the user's boards (already in the user's own order) from the server.
  async loadBoards() {
    try {
      const response = await this.getBoards().toPromise();
      const boards = response as Board[];
      this.boardsSubject.next(boards);

      if (boards.length) {
        const userId = this.authService.getUserId();
        await this.messagesService.initializeUnreadCounts(boards, userId);
      }
    } catch (error) {
      console.error('Failed to load boards:', error);
    }
  }

  addBoard(board: Board) {
    const currentBoards = this.boardsSubject.value;
    this.boardsSubject.next([...currentBoards, board]);
  }

  url = `${environment.baseUrl}/boards`;

  getBoards() {
    const url = `${this.url}/`;

    return this.http.get<Board[]>(url, { withCredentials: true });
  }

  getBoard(id: string): Observable<Board> {
    const url = `${this.url}/${id}`;

    return this.http.get<Board>(url, { withCredentials: true });
  }

  createBoard(data: any) {
    const url = `${this.url}/`;

    const body = {
      name: data.name,
      description: data.description,
    };

    return this.http.post(url, body, { withCredentials: true });
  }

  // Saves the current user's own board order: all their board ids, top to bottom.
  updateBoardOrder(boardIds: string[]) {
    const url = `${this.url}/update-order`;

    return this.http.put(url, { boardIds }, { withCredentials: true });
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

  updateBoard(id: string, board: Board) {
    const url = `${this.url}/${id}`;
    // Only send name and description to match CreateBoardDto
    const body = {
      name: board.name,
      description: board.description,
    };
    return this.http.put(url, body, { withCredentials: true });
  }
}
