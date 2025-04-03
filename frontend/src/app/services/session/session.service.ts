import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { Session } from 'src/app/models/session.model';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class SessionService {
  baseUrl = `${environment.baseUrl}/sessions`;

  constructor(private http: HttpClient) {}

  sessionData: Session = {
    id: '',
    sessionType: '',
    sessionStart: new Date(),
    sessionEnd: new Date(),
    sessionHours: 0,
    sessionMinutes: 0,
    sessionSeconds: 0,
  };

  saveSession(data: Session) {
    const url = `${this.baseUrl}/`;

    const body = {
      sessionType: data.sessionType,
      sessionStart: data.sessionStart.toISOString(),
      sessionEnd: data.sessionEnd.toISOString(),
      sessionHours: data.sessionHours,
      sessionMinutes: data.sessionMinutes,
      sessionSeconds: data.sessionSeconds,
    };

    return this.http.post(url, body, { withCredentials: true }).pipe(
      map((res: any) => {
        return res;
      })
    );
  }

  getSessions() {
    const url = `${this.baseUrl}/user`;

    return this.http.get(url, { withCredentials: true }).pipe(
      map((res: any) => {
        return res;
      })
    );
  }
}
