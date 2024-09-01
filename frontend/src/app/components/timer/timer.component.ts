import { Component } from '@angular/core';
import { OnInit } from '@angular/core';
import { Timer } from 'src/app/models/timer.model';
import { TimerService } from 'src/app/services/timer/timer.service';
import { Session } from 'src/app/models/session.model';
import { SessionService } from 'src/app/services/session/session.service';
import { RoomService } from 'src/app/services/room/room.service';
import { Room } from 'src/app/models/room.model';
import { SocketService } from 'src/app/services/socket/socket.service';
import { ToastService } from 'src/app/services/toast/toast.service';
import { AuthService } from 'src/app/services/auth/auth.service';
import { User } from 'src/app/models/user.model';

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

  individualTimer: Timer = {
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

  roomTimer: Timer = {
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

  room: Room = {
    id: '',
    name: '',
    code: '',
    host: '',
    members: [],
    created_at: new Date(),
    updated_at: new Date(),
  };

  user: User = {
    id: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    profilePicture: '',
  };

  hours: number = 0;
  minutes: number = 0;
  seconds: number = 0;

  timerInterval: any;
  isWorkInterval: boolean = true;

  workMinutes: number = 25;
  workSeconds: number = 0;
  breakMinutes: number = 5;
  breakSeconds: number = 0;
  autoRestart: boolean = true;

  isIndividualTimerRunning: boolean = false;
  isRoomTimerRunning: boolean = false;

  isIndividualTimer: boolean = true;

  constructor(
    private timerService: TimerService,
    private sessionService: SessionService,
    private roomService: RoomService,
    private socketService: SocketService,
    private toastService: ToastService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.getTimer();

    this.timerService.timerUpdated$.subscribe(() => {
      this.getTimer();
    });

    this.socketGetTimer('getTimer', this.timer);

    // Get room data
    this.roomService
      .getRoom()
      .pipe()
      .subscribe({
        next: (res) => {
          const roomData = res as Room;
          this.room = res as Room;
          if (this.room.host === roomData.host) {
            this.isHost = true;
          }
        },
        error: (error) => {
          this.toastService.showToast(
            'error-toast',
            'Error',
            error.error.message
          );
        },
      });
    this.roomService.roomUpdated$.subscribe(() => {
      this.roomService.getRoom();
    });

    // Get user data
    this.authService.getUser().subscribe((user) => {
      this.user = user;
    });
    this.authService.user$.subscribe((user) => {
      this.user = user;
    });

    // Listen for timer events
    this.socketService.room$.subscribe((data) => {
      if (data.message === 'start') {
        this.startTimer();
      } else if (data.message === 'pause') {
        this.pauseTimer();
      } else if (data.message === 'reset') {
        this.resetTimer();
      } else if (data.message === 'get') {
        this.roomTimer = data.timerData;
        if (!this.isIndividualTimer) {
          this.assignTimerValues(this.roomTimer);
        }
      }
    });
  }

  socketGetTimer(event: string, data?: any) {
    this.socketService.socket
      ?.timeout(1000)
      .emit('getTimer', this.timer, (err: any, response: any) => {
        if (err) this.socketGetTimer(event, data);
      });
  }
  isHost: boolean = false;

  assignTimerValues(timer: Timer): void {
    this.timer = timer;
    this.hours = timer.work_hours;
    this.minutes = timer.work_minutes;
    this.seconds = timer.work_seconds;
  }

  getTimer() {
    this.timerService.getTimer().subscribe((data) => {
      this.individualTimer = data;
      if (this.isIndividualTimer) {
        this.assignTimerValues(this.individualTimer);
      }
    });
  }

  openTimerSettings() {
    this.showTimerSettings = true;
  }

  closeTimerSettings() {
    this.showTimerSettings = false;
  }

  startTimer(): void {
    if (!this.isIndividualTimer || !this.isRoomTimerRunning) {
      if (this.isIndividualTimer) {
        this.isIndividualTimerRunning = true;
      } else {
        this.isRoomTimerRunning = true;
      }

      this.socketService.socket?.emit('startTimer', {
        hours: this.hours,
        minutes: this.minutes,
        seconds: this.seconds,
      });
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
    if (this.isIndividualTimer || this.isRoomTimerRunning) {
      if (this.isIndividualTimer) {
        this.isIndividualTimerRunning = false;
      } else {
        this.isRoomTimerRunning = false;
      }
      this.sessionData.session_end = new Date();
      this.socketService.socket?.emit('pauseTimer', {
        hours: this.hours,
        minutes: this.minutes,
        seconds: this.seconds,
      });
      clearInterval(this.timerInterval);
    }
  }

  resetTimer(): void {
    this.socketService.socket?.emit('resetTimer', {
      hours: this.hours,
      minutes: this.minutes,
      seconds: this.seconds,
    });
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
    if (this.isIndividualTimer) {
      this.isIndividualTimerRunning = false;
    } else {
      this.isRoomTimerRunning = false;
    }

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

  switchTimerType(type: string): void {
    if (type === 'individual') this.isIndividualTimer = true;
    else this.isIndividualTimer = false;
    // timer time needs to be updated
    if (this.isIndividualTimer) {
      this.timer = this.individualTimer;
      setTimeout(() => {
        if (!this.isRoomTimerRunning && !this.isIndividualTimerRunning)
          this.assignTimerValues(this.individualTimer);
      }, 250);
    } else {
      this.timer = this.roomTimer;
      setTimeout(() => {
        if (!this.isIndividualTimerRunning && !this.isRoomTimerRunning)
          this.assignTimerValues(this.roomTimer);
      }, 250);
    }
  }
}
