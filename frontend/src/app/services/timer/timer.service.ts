import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Subject, map } from 'rxjs';
import { Session } from 'src/app/models/session.model';
import { Timer } from 'src/app/models/timer.model';
import { BoardService } from '../board.service';
@Injectable({
  providedIn: 'root',
})
export class TimerService {
  baseUrl = 'http://localhost:8000/timers';

  constructor(private http: HttpClient, private boardService: BoardService) {}

  timerUpdatedSubject = new Subject<void>();
  timerUpdated$ = this.timerUpdatedSubject.asObservable();

  individualTimerUpdatedSubject = new Subject<boolean>();
  individualTimerUpdated$ = this.individualTimerUpdatedSubject.asObservable();

  getTimer(boardId: string) {
    const url = `${this.baseUrl}/${boardId}`;

    return this.http.get(url, { withCredentials: true }).pipe(
      map((res: any) => {
        console.log('res: ', res);
        return res;
      })
    );
  }

  createTimer(timer: Timer) {
    const url = `${this.baseUrl}/`;

    const body = {
      workHours: timer.workHours,
      workMinutes: timer.workMinutes,
      workSeconds: timer.workSeconds,
      breakHours: timer.breakHours,
      breakMinutes: timer.breakMinutes,
      breakSeconds: timer.breakSeconds,
      autoRestart: timer.autoRestart,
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
