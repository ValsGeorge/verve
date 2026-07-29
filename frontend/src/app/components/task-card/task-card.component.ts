import {
  Component,
  Input,
  Output,
  EventEmitter,
  ChangeDetectionStrategy,
} from '@angular/core';
import { Task } from 'src/app/models/task.model';
import { TaskPropertiesVisibility } from 'src/app/services/display/display.service';

@Component({
  selector: 'app-task-card',
  templateUrl: './task-card.component.html',
  styleUrls: ['./task-card.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskCardComponent {
  @Input({ required: true }) task!: Task;
  @Input() showCompactView = false;
  @Input() taskPropertiesVisibility!: TaskPropertiesVisibility;
  @Input() today!: Date;

  @Output() completionToggled = new EventEmitter<{
    task: Task;
    event: Event;
  }>();
  @Output() propertiesPopupRequested = new EventEmitter<MouseEvent>();

  getTaskColor(): string {
    const task = this.task;
    if (task.completed) return 'green';
    if (!task.dueDate) return 'green';

    // Create a new Date object instead of modifying the original
    const dueDate = new Date(task.dueDate);

    if (this.isSameDay(dueDate, this.today)) {
      const dueTime =
        dueDate.getHours() * 3600 +
        dueDate.getMinutes() * 60 +
        dueDate.getSeconds();
      const currentTime =
        this.today.getHours() * 3600 +
        this.today.getMinutes() * 60 +
        this.today.getSeconds();
      return dueTime <= currentTime ? 'red' : 'orange';
    }
    return dueDate > this.today ? 'green' : 'red';
  }

  private isSameDay(date1: Date, date2: Date): boolean {
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    );
  }
}
