import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { Board } from '../models/board.model';

@Injectable({
  providedIn: 'root',
})
export class BoardService {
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
}
