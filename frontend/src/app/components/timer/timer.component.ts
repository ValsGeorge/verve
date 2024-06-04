import { Component } from '@angular/core';
import { OnInit } from '@angular/core';
import { Timer } from 'src/app/models/timer.model';
import { TimerService } from 'src/app/services/timer/timer.service';
import { Session } from 'src/app/models/session.model';
import { SessionService } from 'src/app/services/session/session.service';

@Component({
  selector: 'app-timer',
  templateUrl: './timer.component.html',
  styleUrls: ['./timer.component.css'],
})
export class TimerComponent implements OnInit {
  showTimerSettings: boolean = false;

  timer: Timer = {
    id: '',
    work_hours: 0,
    work_minutes: 0,
    work_seconds: 0,
    break_hours: 0,
    break_minutes: 0,
    break_seconds: 0,
    user: '',
    auto_restart: false,
  };

  sessionData: Session = {
    id: '',
    session_type: '',
    session_start: new Date(),
    session_end: new Date(),
    session_hours: 0,
    session_minutes: 0,
    session_seconds: 0,
  };

  hours: number = 0;
  minutes: number = 0;
  seconds: number = 0;

  isTimerRunning: boolean = false;
  timerInterval: any;
  isWorkInterval: boolean = true;

  constructor(
    private timerService: TimerService,
    private sessionService: SessionService
  ) {}

  ngOnInit(): void {
    this.getTimer();

    this.timerService.timerUpdated$.subscribe(() => {
      this.getTimer();
    });
  }

  getTimer() {
    this.timerService.getTimer().subscribe((data) => {
      this.timer = data;
      this.hours = this.timer.work_hours;
      this.minutes = this.timer.work_minutes;
      this.seconds = this.timer.work_seconds;
    });
  }

  openTimerSettings() {
    this.showTimerSettings = true;
  }

  closeTimerSettings() {
    this.showTimerSettings = false;
  }

  startTimer(): void {
    if (!this.isTimerRunning) {
      this.isTimerRunning = true;
      this.sessionData = {
        id: '',
        session_type: '',
        session_start: new Date(),
        session_end: new Date(),
        session_hours: 0,
        session_minutes: 0,
        session_seconds: 0,
      };

      this.sessionData.session_type = this.isWorkInterval ? 'Work' : 'Break';

      this.sessionData.session_start = new Date();

      this.timerInterval = setInterval(() => {
        this.updateTimer();
      }, 1000);
    }
  }

  pauseTimer(): void {
    if (this.isTimerRunning) {
      this.isTimerRunning = false;
      this.sessionData.session_end = new Date();
      clearInterval(this.timerInterval);
    }
  }

  resetTimer(): void {
    this.isTimerRunning = false;
    this.sessionData.session_end = new Date();
    this.saveSession(this.sessionData);
    this.sessionData = {
      id: '',
      session_type: '',
      session_start: new Date(),
      session_end: new Date(),
      session_hours: 0,
      session_minutes: 0,
      session_seconds: 0,
    };
    clearInterval(this.timerInterval);

    if (this.isWorkInterval) {
      this.hours = this.timer.work_hours;
      this.minutes = this.timer.work_minutes;
      this.seconds = this.timer.work_seconds;
    } else {
      this.hours = this.timer.break_hours;
      this.minutes = this.timer.break_minutes;
      this.seconds = this.timer.break_seconds;
    }
  }

  saveSession(session: Session): void {
    this.sessionService.saveSession(session).subscribe((data) => {
      console.log(data);
    });
  }

  updateTimer(): void {
    if (this.minutes == 0 && this.seconds == 0) {
      this.pauseTimer();
      this.saveSession(this.sessionData);
      this.isWorkInterval = !this.isWorkInterval; // Toggle between work and break intervals

      if (this.isWorkInterval) {
        this.hours = this.timer.work_hours;
        this.minutes = this.timer.work_minutes;
        this.seconds = this.timer.work_seconds;
      } else {
        this.hours = this.timer.break_hours;
        this.minutes = this.timer.break_minutes;
        this.seconds = this.timer.break_seconds;
      }

      this.startTimer();
    } else {
      if (this.hours > 0 && this.minutes === 0 && this.seconds === 0) {
        this.hours--;
        this.minutes = 59;
        this.seconds = 59;
      } else if (this.seconds === 0) {
        this.minutes--;
        this.seconds = 59;
      } else {
        this.seconds--;
      }
      if (
        this.sessionData.session_minutes === 59 &&
        this.sessionData.session_seconds === 59
      ) {
        this.sessionData.session_hours++;
        this.sessionData.session_minutes = 0;
        this.sessionData.session_seconds = 0;
      } else if (this.sessionData.session_seconds === 59) {
        this.sessionData.session_minutes++;
        this.sessionData.session_seconds = 0;
      } else {
        this.sessionData.session_seconds++;
      }
    }
    // this.titleService.setTitle(
    //   this.minutes + ':' + this.seconds + ' - ' + 'Todo'
    // );
  }
}
