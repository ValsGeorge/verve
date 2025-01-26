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
    const dummySessions: Session[] = [];
    const sessionTypes = ['Work', 'Break'];

    // Define a function to wait for a specified time
    const wait = (ms: number) =>
      new Promise((resolve) => setTimeout(resolve, ms));

    let lastSessionTypeIndex = -1; // Initialize to -1 to start with 'Work'

    for (let i = 0; i < 30; i++) {
      const currentDate = new Date();
      currentDate.setDate(currentDate.getDate() - i);

      const numberOfSessions = Math.floor(Math.random() * 2) + 3; // 3-4 sessions per day

      for (let j = 0; j < numberOfSessions; j++) {
        // Alternate between 'Work' and 'Break'
        lastSessionTypeIndex = (lastSessionTypeIndex + 1) % 2;
        const sessionType = sessionTypes[lastSessionTypeIndex];

        const sessionMinutes =
          sessionType === 'Work'
            ? Math.floor(Math.random() * 91) + 30 // Work sessions: 30-120 mins
            : Math.floor(Math.random() * 16) + 5; // Break sessions: 5-20 mins

        const sessionStart = new Date(currentDate);
        sessionStart.setHours(
          Math.floor(Math.random() * 24),
          Math.floor(Math.random() * 60)
        );
        sessionStart.setSeconds(0);

        const sessionEnd = new Date(sessionStart);
        sessionEnd.setMinutes(sessionStart.getMinutes() + sessionMinutes);
        sessionEnd.setSeconds(0);

        // Save the session after a delay of 100 milliseconds
        this.sessionService
          .saveSession({
            id: '',
            sessionType: sessionType,
            sessionStart: sessionStart,
            sessionEnd: sessionEnd,
            sessionHours: Math.floor(sessionMinutes / 60),
            sessionMinutes: sessionMinutes % 60,
            sessionSeconds: 0,
          })
          .subscribe(); // Use subscribe to trigger the HTTP call

        // Await a small delay between session saves
        await wait(100);
      }
    }
  }
}
