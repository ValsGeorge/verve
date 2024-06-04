import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { Session } from 'src/app/models/session.model';

@Injectable({
  providedIn: 'root',
})
export class SessionService {
  baseUrl = 'http://localhost:8000/sessions';

  constructor(private http: HttpClient) {}

  sessionData: Session = {
    id: '',
    session_type: '',
    session_start: new Date(),
    session_end: new Date(),
    session_hours: 0,
    session_minutes: 0,
    session_seconds: 0,
  };

  saveSession(data: Session) {
    const url = `${this.baseUrl}/`;
    // console.log('data: ', data);

    const body = {
      session_type: data.session_type,
      session_start: data.session_start.toISOString(),
      session_end: data.session_end.toISOString(),
      session_hours: data.session_hours,
      session_minutes: data.session_minutes,
      session_seconds: data.session_seconds,
    };

    console.log('body: ', body);
    return this.http.post(url, body, { withCredentials: true }).pipe(
      map((res: any) => {
        console.log('res: ', res);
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
