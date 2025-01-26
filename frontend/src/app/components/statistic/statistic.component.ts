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
