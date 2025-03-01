import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Checklist } from 'src/app/models/checklist.model';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ChecklistService {
  constructor(private http: HttpClient) {}

  backUrl = `${environment.baseUrl}/checklists`;

  getChecklistsByTaskId(taskId: string): Observable<Checklist[]> {
    return this.http.get<Checklist[]>(`${this.backUrl}/task/${taskId}`, {
      withCredentials: true,
    });
  }

  createChecklist(checklist: Partial<Checklist>): Observable<Checklist> {
    return this.http.post<Checklist>(this.backUrl, checklist, {
      withCredentials: true,
    });
  }

  updateChecklist(checklist: Partial<Checklist>): Observable<Checklist> {
    console.log('checklist: ', checklist);
    const data = {
      name: checklist.name,
      completed: checklist.completed,
    };

    return this.http.put<Checklist>(`${this.backUrl}/${checklist.id}`, data, {
      withCredentials: true,
    });
  }

  deleteChecklist(id: string): Observable<void> {
    return this.http.delete<void>(`${this.backUrl}/${id}`, {
      withCredentials: true,
    });
  }
}
