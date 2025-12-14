import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Activities, PaginatedActivities } from '../../models/activities.model';

@Injectable({
  providedIn: 'root',
})
export class ActivityService {
  private baseUrl = `${environment.baseUrl}/activities`;

  constructor(private http: HttpClient) {}

  getTaskActivities(
    taskId: string,
    cursor?: string,
    limit: number = 25
  ): Observable<PaginatedActivities> {
    let params = new HttpParams().set('limit', limit.toString());
    if (cursor) {
      params = params.set('cursor', cursor);
    }

    return this.http.get<PaginatedActivities>(
      `${this.baseUrl}/task/${taskId}`,
      {
        params,
        withCredentials: true,
      }
    );
  }
}
