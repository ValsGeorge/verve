import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Activities } from '../../models/activities.model';

@Injectable({
  providedIn: 'root',
})
export class ActivityService {
  private baseUrl = `${environment.baseUrl}/activities`;

  constructor(private http: HttpClient) {}

  getTaskActivities(taskId: string): Observable<Activities[]> {
    return this.http.get<Activities[]>(`${this.baseUrl}/task/${taskId}`, {
      withCredentials: true,
    });
  }
}
