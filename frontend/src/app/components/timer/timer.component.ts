import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
} from '@angular/core';
import { OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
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
import { Task } from 'src/app/models/task.model';
import { Category } from 'src/app/models/category.model';
import { TaskService } from 'src/app/services/task/task.service';
import { CategoryService } from 'src/app/services/category/category.service';
import { take } from 'rxjs/operators';

@Component({
  selector: 'app-timer',
  templateUrl: './timer.component.html',
  styleUrls: ['./timer.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimerComponent implements OnInit, OnDestroy {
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
  private timerStartTime: number = 0;
  private timerTargetSeconds: number = 0;
  private originalTitle: string = '';
  private visibilityChangeListener: () => void;

  showTaskPopUp: boolean = false;
  tasks: Task[] = [];
  categories: Category[] = [];
  tasksByCategory: { category: Category; tasks: Task[] }[] = [];
  searchTerm: string = '';
  selectedTaskIds: Set<string> = new Set();

  constructor(
    private timerService: TimerService,
    private sessionService: SessionService,
    private socketService: SocketService,
    private toastService: ToastService,
    private authService: AuthService,
    private route: ActivatedRoute,
    private boardService: BoardService,
    private modalPanelService: ModalPanelService,
    private cdr: ChangeDetectorRef,
    private titleService: Title,
    private taskService: TaskService,
    private categoryService: CategoryService,
  ) {
    // Save original title
    this.originalTitle = this.titleService.getTitle();

    // Setup visibility change listener
    this.visibilityChangeListener = () => {
      if (!document.hidden) {
        // Page is visible again, restore original title
        this.titleService.setTitle(this.originalTitle);
      }
    };
  }

  ngOnInit(): void {
    this.getTimers();

    // Add visibility change listener
    document.addEventListener(
      'visibilitychange',
      this.visibilityChangeListener,
    );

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
      console.log('Received socket data in TimerComponent: ', data);
      switch (data.message) {
        case 'start':
          if (!this.isBoardTimerRunning) {
            this.isBoardTimerRunning = true;
            // Set start time for board timer using board timer values, not personal timer
            this.timerStartTime = Date.now();
            this.timerTargetSeconds =
              this.boardTimer.workHours * 3600 +
              this.boardTimer.workMinutes * 60 +
              this.boardTimer.workSeconds;

            // Update display to show board timer values
            this.hours = this.boardTimer.workHours;
            this.minutes = this.boardTimer.workMinutes;
            this.seconds = this.boardTimer.workSeconds;

            if (this.timerInterval) clearInterval(this.timerInterval);
            this.timerInterval = setInterval(() => {
              this.updateTimer();
            }, 1000);
            this.cdr.detectChanges();
          }
          break;
        case 'pause':
          if (this.isBoardTimerRunning) {
            this.isBoardTimerRunning = false;
            if (this.timerInterval) clearInterval(this.timerInterval);
            this.cdr.detectChanges();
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

    // Listen for board timer updates separately
    this.socketService.boardTimer$.subscribe((data) => {
      // Update board timer values from socket data
      if (data && data.workHours !== undefined) {
        this.boardTimer.workHours = data.workHours;
        this.boardTimer.workMinutes = data.workMinutes;
        this.boardTimer.workSeconds = data.workSeconds;
        this.boardTimer.breakHours = data.breakHours;
        this.boardTimer.breakMinutes = data.breakMinutes;
        this.boardTimer.breakSeconds = data.breakSeconds;
        this.boardTimer.autoRestart = data.autoRestart;

        // Also update the display values if board timer is active
        if (!this.isIndividualTimer) {
          this.hours = data.workHours;
          this.minutes = data.workMinutes;
          this.seconds = data.workSeconds;
        }
        this.cdr.detectChanges();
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
        // Record the start time and calculate total seconds remaining
        this.timerStartTime = Date.now();
        this.timerTargetSeconds =
          this.hours * 3600 + this.minutes * 60 + this.seconds;

        if (this.timerInterval) clearInterval(this.timerInterval);
        this.timerInterval = setInterval(() => {
          this.updateTimer();
        }, 1000);
      }
    } else {
      // Board timer
      if (!this.isBoardTimerRunning) {
        // Record the start time for board timer too
        this.timerStartTime = Date.now();
        this.timerTargetSeconds =
          this.hours * 3600 + this.minutes * 60 + this.seconds;

        this.socketService.socket?.emit('startTimer', {
          boardId: this.board.id,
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
        boardId: this.board.id,
        hours: this.hours,
        minutes: this.minutes,
        seconds: this.seconds,
      });
      clearInterval(this.timerInterval);

      // Reset timer tracking
      this.timerStartTime = 0;
      this.timerTargetSeconds = 0;
    }
  }

  resetTimer(): void {
    // Only emit reset event if we're in board timer mode and not already resetting
    if (!this.isIndividualTimer && !this.isResetting) {
      this.isResetting = true; // Add this flag as a class property
      this.socketService.socket?.emit('resetTimer', {
        boardId: this.board.id,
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
    // Calculate elapsed time since start
    const elapsedMs = Date.now() - this.timerStartTime;
    const elapsedSeconds = Math.floor(elapsedMs / 1000);

    // Calculate remaining time
    const remainingSeconds = Math.max(
      0,
      this.timerTargetSeconds - elapsedSeconds,
    );

    // Update display time
    this.hours = Math.floor(remainingSeconds / 3600);
    this.minutes = Math.floor((remainingSeconds % 3600) / 60);
    this.seconds = remainingSeconds % 60;

    // Update session data
    this.sessionData.sessionHours = Math.floor(elapsedSeconds / 3600);
    this.sessionData.sessionMinutes = Math.floor((elapsedSeconds % 3600) / 60);
    this.sessionData.sessionSeconds = elapsedSeconds % 60;

    // Check if timer has finished
    if (remainingSeconds <= 0) {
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

      // Reset title when timer completes
      this.titleService.setTitle(this.originalTitle);

      this.startTimer();
    }

    // Update page title with timer if running and page is hidden
    if (
      document.hidden &&
      (this.isIndividualTimerRunning || this.isBoardTimerRunning)
    ) {
      const formattedTime = `${this.originalTitle} - ${this.hours
        .toString()
        .padStart(2, '0')}:${this.minutes
        .toString()
        .padStart(2, '0')}:${this.seconds.toString().padStart(2, '0')}`;
      this.titleService.setTitle(`${formattedTime}`);
    }

    // Manually trigger change detection for OnPush strategy
    this.cdr.markForCheck();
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
        this.cdr.markForCheck();
      }, 250);
    } else {
      this.timer = this.boardTimer;
      setTimeout(() => {
        if (!this.isIndividualTimerRunning && !this.isBoardTimerRunning)
          this.assignTimerValues(this.boardTimer);
        this.cdr.markForCheck();
      }, 250);
    }
    this.cdr.markForCheck();
  }

  isOwner(): boolean {
    return this.board?.owner?.id === this.user?.id;
  }

  ngOnDestroy(): void {
    // Clean up visibility listener
    document.removeEventListener(
      'visibilitychange',
      this.visibilityChangeListener,
    );

    // Clear timer interval
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
    }

    // Restore original title
    this.titleService.setTitle(this.originalTitle);
  }

  addTask(): void {
    this.showTaskPopUp = true;
    this.loadTasks();
  }

  closeTaskPopUp(): void {
    this.showTaskPopUp = false;
    this.searchTerm = '';
    this.selectedTaskIds.clear();
    this.cdr.markForCheck();
  }

  toggleTaskSelection(task: Task): void {
    if (this.selectedTaskIds.has(task.id)) {
      this.selectedTaskIds.delete(task.id);
    } else {
      this.selectedTaskIds.add(task.id);
    }
    this.cdr.markForCheck();
  }

  isTaskSelected(task: Task): boolean {
    return this.selectedTaskIds.has(task.id);
  }

  loadTasks(): void {
    const boardId = this.route.snapshot.params['boardId'] || this.board?.id;
    if (!boardId) {
      // Try to get boardId from modal panel data
      this.modalPanelService
        .getPanelState()
        .pipe(take(1))
        .subscribe((panelState) => {
          if (panelState.data?.boardId) {
            this.fetchTasksAndCategories(panelState.data.boardId);
          }
        });
    } else {
      this.fetchTasksAndCategories(boardId);
    }
  }

  private fetchTasksAndCategories(boardId: string): void {
    this.categoryService.getCategories(boardId).subscribe({
      next: (categories: Category[]) => {
        this.categories = categories.sort((a, b) => a.order - b.order);
        // Use cache when available, otherwise fetch; then keep receiving cache updates
        this.taskService.getTasksForBoard$(boardId).subscribe({
          next: (tasks: Task[]) => {
            this.tasks = Array.isArray(tasks) ? tasks : [];
            this.filterAndGroupTasks();
            this.cdr.markForCheck();
          },
          error: (err) => console.error('Error fetching tasks:', err),
        });
      },
      error: (error) => {
        console.error('Error fetching categories:', error);
      },
    });
  }

  filterAndGroupTasks(): void {
    // Filter tasks by search term
    let filteredTasks = this.tasks;
    if (this.searchTerm.trim()) {
      const searchLower = this.searchTerm.toLowerCase().trim();
      filteredTasks = this.tasks.filter((task) =>
        task.title.toLowerCase().includes(searchLower),
      );
    }

    // Group tasks by category
    this.tasksByCategory = this.categories
      .map((category) => ({
        category,
        tasks: filteredTasks
          .filter((task) => task.category.id === category.id)
          .sort((a, b) => a.order - b.order),
      }))
      .filter((group) => group.tasks.length > 0); // Only show categories with tasks

    this.cdr.markForCheck();
  }

  onSearchChange(): void {
    this.filterAndGroupTasks();
  }
}
