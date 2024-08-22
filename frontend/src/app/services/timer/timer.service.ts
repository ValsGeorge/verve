import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Subject, map } from 'rxjs';
import { Session } from 'src/app/models/session.model';
import { Timer } from 'src/app/models/timer.model';
import { RoomService } from '../room/room.service';

@Injectable({
  providedIn: 'root',
})
export class TimerService {
  baseUrl = 'http://localhost:8000/timers';

  constructor(private http: HttpClient, private roomService: RoomService) {}

  timerUpdatedSubject = new Subject<void>();
  timerUpdated$ = this.timerUpdatedSubject.asObservable();

  individualTimerUpdatedSubject = new Subject<boolean>();
  individualTimerUpdated$ = this.individualTimerUpdatedSubject.asObservable();

  getTimer() {
    const url = `${this.baseUrl}/`;

    return this.http.get(url, { withCredentials: true }).pipe(
      map((res: any) => {
        return res;
      })
    );
  }

  createTimer(timer: Timer) {
    const url = `${this.baseUrl}/`;

    const body = {
      work_hours: timer.work_hours,
      work_minutes: timer.work_minutes,
      work_seconds: timer.work_seconds,
      break_hours: timer.break_hours,
      break_minutes: timer.break_minutes,
      break_seconds: timer.break_seconds,
      auto_restart: timer.auto_restart,
    };

    return this.http.post(url, body, { withCredentials: true }).pipe(
      map((res: any) => {
        return res;
      })
    );
  }

  updateTimer(data: Timer) {
    const url = `${this.baseUrl}/${data.id}`;

    return this.http.put(url, data, { withCredentials: true }).pipe(
      map((res: any) => {
        this.timerUpdatedSubject.next();
        return res;
      })
    );
  }

  updateIndividualTimer(value: boolean): void {
    this.individualTimerUpdatedSubject.next(value);
  }
}
