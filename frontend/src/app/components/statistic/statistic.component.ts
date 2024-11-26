import { Component } from '@angular/core';
import { CategoryService } from 'src/app/services/category/category.service';
import { TaskService } from 'src/app/services/task/task.service';
import { Category } from 'src/app/models/category.model';
import { Task } from 'src/app/models/task.model';
import { Session } from 'src/app/models/session.model';
import { SessionService } from 'src/app/services/session/session.service';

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

  constructor(
    private categoryService: CategoryService,
    private taskService: TaskService,
    private sessionService: SessionService
  ) {}

  ngOnInit() {
    this.getStatistics();
  }

  getStatistics() {
    // ! EDIT LATER
    this.categoryService.getCategories('0').subscribe((categories: any) => {
      this.categories = categories;
      this.calculateMostUsedCategory();
    });
    this.taskService.getTasks().subscribe((tasks: any) => {
      this.tasks = tasks;
    });
  }

  calculateMostUsedCategory() {
    if (this.categories.length === 0) {
      return;
    }

    const categoryUsage = this.categories.map((category) => {
      const count = this.tasks.filter(
        (task) => task.category === category.id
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
            session_type: sessionType,
            session_start: sessionStart,
            session_end: sessionEnd,
            session_hours: Math.floor(sessionMinutes / 60),
            session_minutes: sessionMinutes % 60,
            session_seconds: 0,
          })
          .subscribe(); // Use subscribe to trigger the HTTP call

        // Await a small delay between session saves
        await wait(100);
      }
    }
  }
}
