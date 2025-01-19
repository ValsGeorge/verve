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

  getLabels(boardId?: string): Observable<Label[]> {
    const url = boardId ? `${this.baseUrl}/${boardId}` : this.baseUrl;
    return this.http.get<Label[]>(url, { withCredentials: true });
  }

  createLabel(label: Partial<Label>): Observable<Label> {
    return this.http.post<Label>(this.baseUrl, label, {
      withCredentials: true,
    });
  }

  updateLabel(label: Label): Observable<Label> {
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
