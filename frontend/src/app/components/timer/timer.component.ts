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
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-timer',
  templateUrl: './timer.component.html',
  styleUrls: ['./timer.component.css'],
})
export class TimerComponent implements OnInit {
  showTimerSettings: boolean = false;

  timer: Timer = {
    id: '',
    workHours: 0,
    workMinutes: 0,
    workSeconds: 0,
    breakHours: 0,
    breakMinutes: 0,
    breakSeconds: 0,
    user: '',
    autoRestart: false,
  };

  individualTimer: Timer = {
    id: '',
    workHours: 0,
    workMinutes: 0,
    workSeconds: 0,
    breakHours: 0,
    breakMinutes: 0,
    breakSeconds: 0,
    user: '',
    autoRestart: false,
  };

  roomTimer: Timer = {
    id: '',
    workHours: 0,
    workMinutes: 0,
    workSeconds: 0,
    breakHours: 0,
    breakMinutes: 0,
    breakSeconds: 0,
    user: '',
    autoRestart: false,
  };

  sessionData: Session = {
    id: '',
    sessionType: '',
    sessionStart: new Date(),
    sessionEnd: new Date(),
    sessionHours: 0,
    sessionMinutes: 0,
    sessionSeconds: 0,
  };

  room: Room = {
    id: '',
    name: '',
    code: '',
    host: '',
    members: [],
    createdAt: new Date(),
    updatedAt: new Date(),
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
    private authService: AuthService,
    private route: ActivatedRoute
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
    this.hours = timer.workHours;
    this.minutes = timer.workMinutes;
    this.seconds = timer.workSeconds;
  }
  getTimer() {
    const boardId = this.route.snapshot.params['boardId'];
    this.timerService.getTimer(boardId).subscribe((data) => {
      console.log('timer', data);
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
        sessionType: '',
        sessionStart: new Date(),
        sessionEnd: new Date(),
        sessionHours: 0,
        sessionMinutes: 0,
        sessionSeconds: 0,
      };

      this.sessionData.sessionType = this.isWorkInterval ? 'Work' : 'Break';

      this.sessionData.sessionStart = new Date();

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
      this.sessionData.sessionEnd = new Date();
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
    this.sessionData.sessionEnd = new Date();
    this.saveSession(this.sessionData);
    this.sessionData = {
      id: '',
      sessionType: '',
      sessionStart: new Date(),
      sessionEnd: new Date(),
      sessionHours: 0,
      sessionMinutes: 0,
      sessionSeconds: 0,
    };
    clearInterval(this.timerInterval);
    if (this.isIndividualTimer) {
      this.isIndividualTimerRunning = false;
    } else {
      this.isRoomTimerRunning = false;
    }

    if (this.isWorkInterval) {
      this.hours = this.timer.workHours;
      this.minutes = this.timer.workMinutes;
      this.seconds = this.timer.workSeconds;
    } else {
      this.hours = this.timer.breakHours;
      this.minutes = this.timer.breakMinutes;
      this.seconds = this.timer.breakSeconds;
    }
  }

  saveSession(session: Session): void {
    this.sessionService.saveSession(session).subscribe((data) => {});
  }

  updateTimer(): void {
    if (this.minutes == 0 && this.seconds == 0) {
      this.pauseTimer();
      this.saveSession(this.sessionData);
      this.isWorkInterval = !this.isWorkInterval; // Toggle between work and break intervals

      if (this.isWorkInterval) {
        this.hours = this.timer.workHours;
        this.minutes = this.timer.workMinutes;
        this.seconds = this.timer.workSeconds;
      } else {
        this.hours = this.timer.breakHours;
        this.minutes = this.timer.breakMinutes;
        this.seconds = this.timer.breakSeconds;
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
        this.sessionData.sessionMinutes === 59 &&
        this.sessionData.sessionSeconds === 59
      ) {
        this.sessionData.sessionHours++;
        this.sessionData.sessionMinutes = 0;
        this.sessionData.sessionSeconds = 0;
      } else if (this.sessionData.sessionSeconds === 59) {
        this.sessionData.sessionMinutes++;
        this.sessionData.sessionSeconds = 0;
      } else {
        this.sessionData.sessionSeconds++;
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
