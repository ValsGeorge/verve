import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Label } from '../../models/label.model';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class LabelService {
  private baseUrl = `${environment.baseUrl}/labels`;

  constructor(private http: HttpClient) {}

  getLabelsByUserId(userId: string): Observable<Label[]> {
    return this.http.get<Label[]>(`${this.baseUrl}/user/${userId}`, {
      withCredentials: true,
    });
  }

  getLabelsByBoardId(boardId: string): Observable<Label[]> {
    console.log('boardId: ', boardId);
    return this.http.get<Label[]>(`${this.baseUrl}/board/${boardId}`, {
      withCredentials: true,
    });
  }

  createLabel(label: Label, boardId: string): Observable<Label> {
    const data = { ...label, board: boardId };
    return this.http.post<Label>(`${this.baseUrl}`, data, {
      withCredentials: true,
    });
  }

  updateLabel(label: Label): Observable<Label> {
    console.log('label: ', label);
    return this.http.put<Label>(`${this.baseUrl}/${label.id}`, label, {
      withCredentials: true,
    });
  }

  deleteLabel(labelId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${labelId}`, {
      withCredentials: true,
    });
  }
}
