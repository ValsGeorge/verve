import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
} from '@angular/core';
import { CategoryService } from 'src/app/services/category/category.service';
import { TaskService } from 'src/app/services/task/task.service';
import { Category } from 'src/app/models/category.model';
import { Task } from 'src/app/models/task.model';
import { Session } from 'src/app/models/session.model';
import { SessionService } from 'src/app/services/session/session.service';
import { BoardService } from 'src/app/services/board.service';
import { Board } from 'src/app/models/board.model';
import { forkJoin } from 'rxjs';
@Component({
  selector: 'app-statistic',
  templateUrl: './statistic.component.html',
  styleUrls: ['./statistic.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatisticComponent {
  categories: Category[] = [];
  tasks: Task[] = [];
  sessions: Session[] = [];
  mostUsedCategory: any = null;
  boards: Board[] = [];
  completionStats = {
    completedTasks: 0,
    totalTasks: 0,
    completionRate: 0,
    overdueTasks: 0,
  };
  timeStats = {
    averageCompletionTime: 0,
    tasksCompletedThisWeek: 0,
    tasksCompletedThisMonth: 0,
  };
  labelStats = {
    mostUsedLabels: [] as {
      id: string;
      name: string;
      color: string;
      count: number;
    }[],
    averageLabelsPerTask: 0,
  };
  productivityStats = {
    mostProductiveDay: '',
    tasksPerDay: 0,
    peakHours: '',
  };
  categoryStats = {
    mostActive: { name: '', taskCount: 0 },
    distribution: [] as { name: string; percentage: number }[],
  };
  constructor(
    private categoryService: CategoryService,
    private taskService: TaskService,
    private sessionService: SessionService,
    private boardService: BoardService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.getStatistics();
  }

  getStatistics() {
    // Get sessions first
    this.sessionService.getSessions().subscribe((sessions: Session[]) => {
      this.sessions = sessions;

      // Then get boards and other data
      this.boardService.getBoards().subscribe((boards: Board[]) => {
        console.log('boards: ', boards);
        this.boards = boards;

        if (boards.length === 0) {
          this.cdr.markForCheck();
          return;
        }

        // Collect all task and category observables
        const taskObservables = boards.map((board) =>
          this.taskService.getTasks(board.id)
        );
        const categoryObservables = boards.map((board) =>
          this.categoryService.getCategories(board.id)
        );

        // Fetch all tasks from all boards
        forkJoin(taskObservables).subscribe((tasksArrays: Task[][]) => {
          // Flatten all tasks from all boards into a single array
          this.tasks = tasksArrays.flat();

          // Fetch all categories from all boards
          forkJoin(categoryObservables).subscribe(
            (categoriesArrays: Category[][]) => {
              // Flatten all categories from all boards into a single array
              this.categories = categoriesArrays.flat();

              // Now calculate all statistics
              this.calculateMostUsedCategory();
              this.calculateCompletionStats();
              this.calculateTimeStats();
              this.calculateLabelStats();
              this.calculateProductivityStats();
              this.calculateCategoryDistribution();

              // Trigger change detection
              this.cdr.markForCheck();
            }
          );
        });
      });
    });
  }

  calculateMostUsedCategory() {
    if (this.categories.length === 0 && this.tasks.length === 0) {
      return;
    }

    const categoryUsage = this.categories.map((category) => {
      const count = this.tasks.filter(
        (task) => task.category.id === category.id
      ).length;
      return { name: category.name, count: count };
    });

    this.mostUsedCategory = categoryUsage.reduce(
      (max, category) => (category.count > max.count ? category : max),
      categoryUsage[0]
    );
  }

  calculateCompletionStats() {
    const now = new Date();
    this.completionStats = this.tasks.reduce(
      (stats, task) => {
        stats.totalTasks++;
        if (task.completed) stats.completedTasks++;
        if (task.dueDate && new Date(task.dueDate) < now && !task.completed) {
          stats.overdueTasks++;
        }
        return stats;
      },
      {
        completedTasks: 0,
        totalTasks: 0,
        overdueTasks: 0,
        completionRate: 0,
      }
    );

    this.completionStats.completionRate = this.completionStats.totalTasks
      ? (this.completionStats.completedTasks /
          this.completionStats.totalTasks) *
        100
      : 0;
  }

  calculateTimeStats() {
    const now = new Date();

    // Get start of current week (Monday)
    const thisWeek = new Date(now);
    thisWeek.setDate(
      now.getDate() - now.getDay() + (now.getDay() === 0 ? -6 : 1)
    );
    thisWeek.setHours(0, 0, 0, 0);

    // Get start of current month
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    thisMonth.setHours(0, 0, 0, 0);

    this.timeStats = this.tasks.reduce(
      (stats, task) => {
        if (task.completed && task.completedAt) {
          const completedDate = new Date(task.completedAt);

          // Check if completion date is after start of current week/month
          if (completedDate >= thisWeek) {
            stats.tasksCompletedThisWeek++;
          }
          if (completedDate >= thisMonth) {
            stats.tasksCompletedThisMonth++;
          }

          if (task.completedAt && task.createdAt) {
            if (task.completedAt) {
              const completedDate = new Date(task.completedAt);
              const createdDate = new Date(task.createdAt);
              const completionTime =
                completedDate.getTime() - createdDate.getTime();
              stats.averageCompletionTime += completionTime / (1000 * 60 * 60);
            }
          }
        }
        return stats;
      },
      {
        averageCompletionTime: 0,
        tasksCompletedThisWeek: 0,
        tasksCompletedThisMonth: 0,
      }
    );

    if (this.completionStats.completedTasks > 0) {
      this.timeStats.averageCompletionTime /=
        this.completionStats.completedTasks;
    }
  }

  calculateLabelStats() {
    const labelCount: { [key: string]: number } = {};
    let totalLabels = 0;

    this.tasks.forEach((task) => {
      task.labels.forEach((label) => {
        if (label.id) {
          labelCount[label.id] = (labelCount[label.id] || 0) + 1;
          totalLabels++;
        }
      });
    });

    this.labelStats.mostUsedLabels = Object.entries(labelCount)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([id, count]) => {
        const label = this.tasks
          .find((task) => task.labels.find((l) => l.id === id))
          ?.labels.find((l) => l.id === id);
        return {
          id,
          name: label?.name || '',
          color: label?.color || '',
          count,
        };
      });

    this.labelStats.averageLabelsPerTask = this.tasks.length
      ? totalLabels / this.tasks.length
      : 0;
  }

  calculateProductivityStats() {
    // Group sessions by day and calculate total work hours
    const workByDay = this.sessions.reduce((acc, session) => {
      if (session.sessionType === 'Work' && session.sessionStart) {
        const date = new Date(session.sessionStart);
        const dayKey = date.toISOString().split('T')[0];
        const displayDate = date.toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'short',
          day: 'numeric',
        });

        if (!acc[dayKey]) {
          acc[dayKey] = { hours: 0, displayDate };
        }

        const duration =
          (session.sessionHours || 0) + (session.sessionMinutes || 0) / 60;
        acc[dayKey].hours += duration;
      }
      return acc;
    }, {} as { [key: string]: { hours: number; displayDate: string } });

    // Find most productive day by hours worked
    const mostProductiveDay = Object.entries(workByDay).sort(
      ([, a], [, b]) => b.hours - a.hours
    )[0];

    this.productivityStats = {
      mostProductiveDay: mostProductiveDay
        ? `${mostProductiveDay[1].displayDate}`
        : 'N/A',
      tasksPerDay: this.calculateAverageTasksPerDay(),
      peakHours: this.calculatePeakHours(),
    };
  }

  // Separate method for average tasks calculation
  private calculateAverageTasksPerDay() {
    const tasksByDay = this.tasks.reduce((acc, task) => {
      if (task.createdAt) {
        const dayKey = new Date(task.createdAt).toISOString().split('T')[0];
        acc[dayKey] = (acc[dayKey] || 0) + 1;
      }
      return acc;
    }, {} as { [key: string]: number });

    const days = Object.values(tasksByDay);
    return days.length > 0
      ? Math.round(
          (days.reduce((sum, count) => sum + count, 0) / days.length) * 10
        ) / 10
      : 0;
  }

  // Separate method for peak hours calculation
  private calculatePeakHours(): string {
    const dayHours = this.sessions.reduce((acc, session) => {
      if (session.sessionType === 'Work' && session.sessionStart) {
        const date = new Date(session.sessionStart);
        const dayKey = date.toISOString().split('T')[0];

        if (!acc[dayKey]) {
          acc[dayKey] = {
            hours: 0,
            displayDate: date.toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'short',
              day: 'numeric',
            }),
          };
        }

        // Add session duration in hours
        const duration =
          (session.sessionHours || 0) + (session.sessionMinutes || 0) / 60;
        acc[dayKey].hours += duration;
      }
      return acc;
    }, {} as { [key: string]: { hours: number; displayDate: string } });

    const peakDay = Object.entries(dayHours).sort(
      ([, a], [, b]) => b.hours - a.hours
    )[0];

    if (!peakDay) return 'N/A';

    return `${peakDay[1].hours.toFixed(1)} hours`;
  }

  calculateCategoryDistribution() {
    const totalTasks = this.tasks.length;
    const categoryTasks = this.categories
      .map((category) => {
        const taskCount = this.tasks.filter(
          (task) => task.category.id === category.id
        ).length;
        return {
          name: category.name,
          taskCount,
          percentage: Math.round((taskCount / totalTasks) * 100),
        };
      })
      .sort((a, b) => b.taskCount - a.taskCount);

    this.categoryStats = {
      mostActive: {
        name: categoryTasks[0]?.name || 'N/A',
        taskCount: categoryTasks[0]?.taskCount || 0,
      },
      distribution: categoryTasks,
    };
  }

  async generateDummyData() {
    const wait = (ms: number) =>
      new Promise((resolve) => setTimeout(resolve, ms));

    for (let i = 0; i < 30; i++) {
      const currentDate = new Date();
      currentDate.setDate(currentDate.getDate() - i);

      // 3-5 work/break session pairs per day
      const numberOfSessionPairs = Math.floor(Math.random() * 3) + 3;

      // Start time will be between 8 AM and 4 PM to ensure all sessions fit before midnight
      let currentTime = new Date(currentDate);
      currentTime.setHours(
        8 + Math.floor(Math.random() * 4),
        Math.floor(Math.random() * 60),
        0
      );

      for (let j = 0; j < numberOfSessionPairs; j++) {
        // Work session (45-55 minutes)
        const workMinutes = Math.floor(Math.random() * 11) + 45;

        const workStart = new Date(currentTime);
        const workEnd = new Date(currentTime);
        workEnd.setMinutes(workStart.getMinutes() + workMinutes);

        await this.sessionService
          .saveSession({
            id: '',
            sessionType: 'Work',
            sessionStart: workStart,
            sessionEnd: workEnd,
            sessionHours: Math.floor(workMinutes / 60),
            sessionMinutes: workMinutes % 60,
            sessionSeconds: 0,
          })
          .toPromise();

        // Break session (8-12 minutes)
        const breakMinutes = Math.floor(Math.random() * 5) + 8;

        const breakStart = new Date(workEnd);
        const breakEnd = new Date(breakStart);
        breakEnd.setMinutes(breakStart.getMinutes() + breakMinutes);

        await this.sessionService
          .saveSession({
            id: '',
            sessionType: 'Break',
            sessionStart: breakStart,
            sessionEnd: breakEnd,
            sessionHours: 0,
            sessionMinutes: breakMinutes,
            sessionSeconds: 0,
          })
          .toPromise();

        // Add 1-3 hours before next session pair
        currentTime = new Date(breakEnd);
        currentTime.setMinutes(
          currentTime.getMinutes() + 60 + Math.floor(Math.random() * 120)
        );

        await wait(100);
      }
    }
  }

  formatCompletionTime(hours: number): string {
    if (hours < 1) {
      const minutes = Math.round(hours * 60);
      return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
    } else if (hours < 24) {
      return `${hours.toFixed(1)} hour${hours !== 1 ? 's' : ''}`;
    } else {
      const days = hours / 24;
      return `${days.toFixed(1)} day${days !== 1 ? 's' : ''}`;
    }
  }
}
