import { ChangeDetectionStrategy, Component } from '@angular/core';
import { OnInit } from '@angular/core';
import { Timer } from 'src/app/models/timer.model';
import { TimerService } from 'src/app/services/timer/timer.service';
import { Session } from 'src/app/models/session.model';
import { SessionService } from 'src/app/services/session/session.service';
import { SocketService } from 'src/app/services/socket/socket.service';
import { ToastService } from 'src/app/services/toast/toast.service';
import { AuthService } from 'src/app/services/auth/auth.service';
import { User } from 'src/app/models/user.model';
import { ActivatedRoute } from '@angular/router';
import { Board } from 'src/app/models/board.model';
import { BoardService } from 'src/app/services/board.service';
import { ModalPanelService } from 'src/app/services/modal-panel/modal-panel.service';

@Component({
  selector: 'app-timer',
  templateUrl: './timer.component.html',
  styleUrls: ['./timer.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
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

  boardTimer: Timer = {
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

  board: Board = {
    id: '',
    name: '',
    code: '',
    owner: {
      id: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      profilePicture: '',
    },
    description: '',
    order: 0,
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
  isBoardTimerRunning: boolean = false;

  isIndividualTimer: boolean = true;

  private isResetting: boolean = false;

  constructor(
    private timerService: TimerService,
    private sessionService: SessionService,
    private socketService: SocketService,
    private toastService: ToastService,
    private authService: AuthService,
    private route: ActivatedRoute,
    private boardService: BoardService,
    private modalPanelService: ModalPanelService
  ) {}

  ngOnInit(): void {
    this.getTimers();

    this.timerService.timerUpdated$.subscribe(() => {
      this.getTimers();
    });

    // Get user data
    this.authService.getUser().subscribe((user) => {
      this.user = user;
    });
    this.authService.user$.subscribe((user) => {
      this.user = user;
    });

    // Get Board
    let boardId = this.route.snapshot.params['boardId'];

    // If boardId is not available from route, try to get it from modal panel data
    if (!boardId) {
      this.modalPanelService.getPanelState().subscribe((panelState) => {
        if (panelState.data?.boardId) {
          boardId = panelState.data.boardId;
          this.boardService.getBoard(boardId).subscribe((board: Board) => {
            this.board = board;
          });
        }
      });
    } else {
      this.boardService.getBoard(boardId).subscribe((board: Board) => {
        this.board = board;
      });
    }

    // Listen for timer events
    this.socketService.board$.subscribe((data) => {
      // Handle board timer events at all times
      switch (data.message) {
        case 'start':
          if (!this.isBoardTimerRunning) {
            this.isBoardTimerRunning = true;
            if (this.timerInterval) clearInterval(this.timerInterval);
            this.timerInterval = setInterval(() => {
              this.updateTimer();
            }, 1000);
          }
          break;
        case 'pause':
          if (this.isBoardTimerRunning) {
            this.isBoardTimerRunning = false;
            if (this.timerInterval) clearInterval(this.timerInterval);
          }
          break;
        case 'reset':
          if (!this.isResetting) {
            // Only handle reset if we didn't initiate it
            this.resetTimer();
          }
          break;
      }

      if (data.timerData) {
        this.hours = data.timerData.hours;
        this.minutes = data.timerData.minutes;
        this.seconds = data.timerData.seconds;
      }
    });
  }

  isHost: boolean = false;

  assignTimerValues(timer: Timer): void {
    this.timer = timer;
    this.hours = timer.workHours;
    this.minutes = timer.workMinutes;
    this.seconds = timer.workSeconds;
  }

  getTimers() {
    // Get personal timer
    this.timerService.getPersonalTimer().subscribe((data) => {
      this.individualTimer = data;
      if (this.isIndividualTimer) {
        this.assignTimerValues(this.individualTimer);
      }
    });

    // Get boardId from route params or modal panel data
    let boardId = this.route.snapshot.params['boardId'];

    // If boardId is not available from route, try to get it from modal panel data
    if (!boardId) {
      this.modalPanelService.getPanelState().subscribe((panelState) => {
        if (panelState.data?.boardId) {
          boardId = panelState.data.boardId;
          this.getBoardTimer(boardId);
        }
      });
    } else {
      this.getBoardTimer(boardId);
    }
  }

  private getBoardTimer(boardId: string) {
    this.timerService.getBoardTimer(boardId).subscribe((data) => {
      this.boardTimer = data;
      if (!this.isIndividualTimer) {
        this.assignTimerValues(this.boardTimer);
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
    if (this.isIndividualTimer) {
      if (!this.isIndividualTimerRunning) {
        this.isIndividualTimerRunning = true;
        if (this.timerInterval) clearInterval(this.timerInterval);
        this.timerInterval = setInterval(() => {
          this.updateTimer();
        }, 1000);
      }
    } else {
      // Board timer
      if (!this.isBoardTimerRunning) {
        this.socketService.socket?.emit('startTimer', {
          hours: this.hours,
          minutes: this.minutes,
          seconds: this.seconds,
        });
      }
    }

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
  }

  pauseTimer(): void {
    if (this.isIndividualTimer || this.isBoardTimerRunning) {
      if (this.isIndividualTimer) {
        this.isIndividualTimerRunning = false;
      } else {
        this.isBoardTimerRunning = false;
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
    // Only emit reset event if we're in board timer mode and not already resetting
    if (!this.isIndividualTimer && !this.isResetting) {
      this.isResetting = true; // Add this flag as a class property
      this.socketService.socket?.emit('resetTimer', {
        hours: this.timer.workHours,
        minutes: this.timer.workMinutes,
        seconds: this.timer.workSeconds,
      });
    }

    // Clear existing interval and reset states
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }

    this.isIndividualTimerRunning = false;
    this.isBoardTimerRunning = false;

    // Reset timer values
    if (this.isWorkInterval) {
      this.hours = this.timer.workHours;
      this.minutes = this.timer.workMinutes;
      this.seconds = this.timer.workSeconds;
    } else {
      this.hours = this.timer.breakHours;
      this.minutes = this.timer.breakMinutes;
      this.seconds = this.timer.breakSeconds;
    }

    // Handle session data
    if (this.sessionData.sessionStart) {
      this.sessionData.sessionEnd = new Date();
      this.saveSession(this.sessionData);
    }

    this.sessionData = {
      id: '',
      sessionType: '',
      sessionStart: new Date(),
      sessionEnd: new Date(),
      sessionHours: 0,
      sessionMinutes: 0,
      sessionSeconds: 0,
    };

    // Clear the resetting flag after a short delay
    setTimeout(() => {
      this.isResetting = false;
    }, 100);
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
        if (!this.isBoardTimerRunning && !this.isIndividualTimerRunning)
          this.assignTimerValues(this.individualTimer);
      }, 250);
    } else {
      this.timer = this.boardTimer;
      setTimeout(() => {
        if (!this.isIndividualTimerRunning && !this.isBoardTimerRunning)
          this.assignTimerValues(this.boardTimer);
      }, 250);
    }
  }

  isOwner(): boolean {
    return this.board?.owner?.id === this.user?.id;
  }
}
