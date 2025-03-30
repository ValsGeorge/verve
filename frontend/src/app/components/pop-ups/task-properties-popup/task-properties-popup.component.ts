import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Task } from 'src/app/models/task.model';
import {
  DisplayService,
  TaskPropertiesVisibility,
} from 'src/app/services/display/display.service';

@Component({
  selector: 'app-task-properties-popup',
  templateUrl: './task-properties-popup.component.html',
  styleUrls: ['./task-properties-popup.component.css'],
})
export class TaskPropertiesPopupComponent {
  @Input() task!: Task;
  @Input() x: number = 0;
  @Input() y: number = 0;
  @Input() visible: boolean = false;
  @Input() boardId: string = '';
  @Output() toggleCompletion = new EventEmitter<{ task: Task; event: Event }>();
  @Output() close = new EventEmitter<void>();

  taskPropertiesVisibility: TaskPropertiesVisibility = {
    description: true,
    dueDate: true,
    labels: true,
    members: true,
  };

  constructor(private displayService: DisplayService) {
    this.displayService.displaySettings$.subscribe((settings) => {
      const boardSettings = settings[this.boardId] || {
        viewType: 'board',
        compactView: false,
        taskProperties: {
          description: true,
          dueDate: true,
          labels: true,
        },
      };
      this.taskPropertiesVisibility = boardSettings.taskProperties;
    });
  }

  onClickOutside() {
    this.close.emit();
  }

  getTaskColor(task: Task): string {
    if (task.completed) return 'green';
    if (!task.dueDate) return 'green';

    const today = new Date();
    const dueDate = new Date(task.dueDate);

    if (this.isSameDay(dueDate, today)) {
      const dueTime =
        dueDate.getHours() * 3600 +
        dueDate.getMinutes() * 60 +
        dueDate.getSeconds();
      const currentTime =
        today.getHours() * 3600 + today.getMinutes() * 60 + today.getSeconds();
      return dueTime <= currentTime ? 'red' : 'orange';
    }
    return dueDate > today ? 'green' : 'red';
  }

  private isSameDay(date1: Date, date2: Date): boolean {
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    );
  }
}
