import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Task } from 'src/app/models/task.model';

@Injectable({
  providedIn: 'root',
})
export class TimerTasksService {
  private timerTasksSubject = new BehaviorSubject<Task[]>([]);
  timerTasks$ = this.timerTasksSubject.asObservable();

  get tasks(): Task[] {
    return this.timerTasksSubject.value;
  }

  hasTask(taskId: string): boolean {
    return this.timerTasksSubject.value.some((t) => t.id === taskId);
  }

  addTask(task: Task): void {
    if (this.hasTask(task.id)) return;
    this.timerTasksSubject.next([...this.timerTasksSubject.value, task]);
  }

  addTasks(tasks: Task[]): void {
    const existing = this.timerTasksSubject.value;
    const existingIds = new Set(existing.map((t) => t.id));
    const newTasks = tasks.filter((t) => !existingIds.has(t.id));
    if (newTasks.length > 0) {
      this.timerTasksSubject.next([...existing, ...newTasks]);
    }
  }

  removeTask(taskId: string): void {
    this.timerTasksSubject.next(
      this.timerTasksSubject.value.filter((t) => t.id !== taskId),
    );
  }

  clearTasks(): void {
    this.timerTasksSubject.next([]);
  }
}
