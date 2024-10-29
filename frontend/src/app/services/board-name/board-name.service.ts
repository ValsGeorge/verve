import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Board } from 'src/app/models/board.model';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class BoardNameService {
  private boardName = new BehaviorSubject<string>('');
  private url = `${environment.baseUrl}/boards`;
  boardName$ = this.boardName.asObservable();

  constructor(private http: HttpClient) {}

  updateBoardName(name: string) {
    this.boardName.next(name);
  }

  getBoardName() {
    return this.boardName.getValue();
  }

  getBoardInfo(boardId: string) {
    const url = `${this.url}/${boardId}`;
    return this.http.get(url, { withCredentials: true });
  }
}
