import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Label } from '../../models/label.model';
import { environment } from 'src/environments/environment';
import { TaskService } from '../task/task.service';
import { tap } from 'rxjs/operators';
import { Task } from '../../models/task.model';

@Injectable({
  providedIn: 'root',
})
export class LabelService {
  private baseUrl = `${environment.baseUrl}/labels`;

  constructor(private http: HttpClient, private taskService: TaskService) {}

  getLabelsByUserId(userId: string): Observable<Label[]> {
    return this.http.get<Label[]>(`${this.baseUrl}/user/${userId}`, {
      withCredentials: true,
    });
  }

  getLabelsByBoardId(boardId: string): Observable<Label[]> {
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
    return this.http.put<Label>(`${this.baseUrl}/${label.id}`, label, {
      withCredentials: true,
    });
  }

  /**
   * Returns a new array with `label` added if absent, or removed if present.
   * Does not mutate `labels`.
   */
  toggleLabelInList(labels: Label[], label: Label): Label[] {
    const index = labels.findIndex((l) => l.id === label.id);
    if (index === -1) {
      return [...labels, label];
    }
    return labels.filter((l) => l.id !== label.id);
  }

  deleteLabel(labelId: string): Observable<void> {
    return this.http
      .delete<void>(`${this.baseUrl}/${labelId}`, {
        withCredentials: true,
      })
      .pipe(
        tap(() => {
          this.taskService.taskUpdatedSubject.next({
            task: {} as Task,
            action: 'update',
          });
        })
      );
  }
}
