import { Component } from '@angular/core';
import { CategoryService } from 'src/app/services/category/category.service';
import { TaskService } from 'src/app/services/task/task.service';
import { Category } from 'src/app/models/category.model';
import { Task } from 'src/app/models/task.model';
import { Session } from 'src/app/models/session.model';
import { SessionService } from 'src/app/services/session/session.service';
import { BoardService } from 'src/app/services/board.service';
import { Board } from 'src/app/models/board.model';
@Component({
  selector: 'app-statistic',
  templateUrl: './statistic.component.html',
  styleUrls: ['./statistic.component.css'],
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
    averageCompletionTime: 0, // in days
    tasksCompletedThisWeek: 0,
    tasksCompletedThisMonth: 0,
  };
  labelStats = {
    mostUsedLabels: [] as { name: string; count: number }[],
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
    private boardService: BoardService
  ) {}

  ngOnInit() {
    this.getStatistics();
  }

  getStatistics() {
    // ! EDIT LATER
    this.boardService.getBoards().subscribe((boards: Board[]) => {
      console.log('boards: ', boards);
      this.boards = boards;
      this.boards.forEach((board) => {
        this.taskService.getTasks(board.id).subscribe((tasks: Task[]) => {
          this.tasks = tasks;
          this.calculateMostUsedCategory();
          this.calculateCompletionStats();
          this.calculateTimeStats();
          this.calculateLabelStats();
          this.calculateProductivityStats();
          this.calculateCategoryDistribution();
        });
        this.categoryService
          .getCategories(board.id)
          .subscribe((categories: Category[]) => {
            this.categories = categories;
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
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    this.timeStats = this.tasks.reduce(
      (stats, task) => {
        if (task.completed && task.updatedAt) {
          if (task.updatedAt && task.createdAt) {
            const completionTime =
              task.updatedAt.getTime() - task.createdAt.getTime();
            stats.averageCompletionTime +=
              completionTime / (1000 * 60 * 60 * 24);
          }
          if (task.updatedAt > weekAgo) stats.tasksCompletedThisWeek++;
          if (task.updatedAt > monthAgo) stats.tasksCompletedThisMonth++;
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
        if (label.name) {
          labelCount[label.name] = (labelCount[label.name] || 0) + 1;
          totalLabels++;
        }
      });
    });

    this.labelStats.mostUsedLabels = Object.entries(labelCount)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([name, count]) => ({ name, count }));

    this.labelStats.averageLabelsPerTask = this.tasks.length
      ? totalLabels / this.tasks.length
      : 0;
  }

  calculateProductivityStats() {
    // Group tasks by day
    const tasksByDay = this.tasks.reduce((acc, task) => {
      if (task.createdAt) {
        const day = task.createdAt.toLocaleDateString('en-US', {
          weekday: 'long',
        });
        acc[day] = (acc[day] || 0) + 1;
      }
      return acc;
    }, {} as { [key: string]: number });

    // Find most productive day
    const mostProductiveDay = Object.entries(tasksByDay).sort(
      ([, a], [, b]) => b - a
    )[0];

    // Calculate tasks per day
    const totalDays = Object.values(tasksByDay).length || 1;
    const tasksPerDay = this.tasks.length / totalDays;

    // Calculate peak hours (when most tasks are created)
    const hourCounts = this.tasks.reduce((acc, task) => {
      if (task.createdAt) {
        const hour = task.createdAt.getHours();
        acc[hour] = (acc[hour] || 0) + 1;
      }
      return acc;
    }, {} as { [key: number]: number });

    const peakHour = Object.entries(hourCounts).sort(
      ([, a], [, b]) => b - a
    )[0];

    this.productivityStats = {
      mostProductiveDay: mostProductiveDay?.[0] || 'N/A',
      tasksPerDay: Math.round(tasksPerDay * 10) / 10,
      peakHours: `${peakHour?.[0]}:00`,
    };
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
}
