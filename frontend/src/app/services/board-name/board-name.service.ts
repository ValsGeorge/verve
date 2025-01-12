import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Board } from 'src/app/models/board.model';
import { environment } from 'src/environments/environment';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class BoardNameService {
  private boardName = new BehaviorSubject<string>('');
  private url = `${environment.baseUrl}/boards`;
  boardName$ = this.boardName.asObservable();

  constructor(private http: HttpClient) {}

  updateBoardName(boardId: string, newName: string) {
    console.log('updateBoardName: ', newName);
    return this.http.put(`${this.url}/${boardId}`, { name: newName }).pipe(
      tap((response: any) => {
        this.boardName.next(response.name);
      })
    );
  }

  getBoardName() {
    return this.boardName.getValue();
  }

  clearBoardName() {
    this.boardName.next('');
  }

  getBoardInfo(boardId: string) {
    const url = `${this.url}/${boardId}`;
    return this.http.get(url, { withCredentials: true });
  }
}
