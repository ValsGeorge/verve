import {
  Component,
  EventEmitter,
  Input,
  Output,
  HostListener,
  ChangeDetectionStrategy,
} from '@angular/core';
import { Subject } from 'rxjs';
import { Category } from 'src/app/models/category.model';
import { Task } from 'src/app/models/task.model';
import { TaskService } from 'src/app/services/task/task.service';

@Component({
  selector: 'app-task-pop-up',
  templateUrl: './task-pop-up.component.html',
  styleUrls: ['./task-pop-up.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskPopUpComponent {
  constructor(private taskService: TaskService) {}

  @Input() visible: boolean = false;

  @Input() task: Task = {
    id: '',
    title: '',
    description: '',
    createdAt: new Date(),
    updatedAt: new Date(),
    dueDate: null,
    order: 0,
    user: '',
    members: [],
    completed: false,
    completedAt: null,
    category: {
      id: '',
      name: '',
      tasks: [],
      order: 0,
      isEditing: false,
      isFiltering: false,
    },
    labels: [],
    time_spent: 0,
  };

  @Input() category: Category = {
    id: '',
    name: '',
    tasks: [],
    order: 0,
    isEditing: false,
    isFiltering: false,
  };

  @Input() boardId: string = '';

  @Output() modalClosed = new EventEmitter<void>();

  // create a variable that updates the task.ts that a new task has been created

  showDialog() {
    this.visible = true;
  }

  saveTask() {
    this.taskService
      .createTask(this.task, this.category, this.boardId)
      .subscribe((res) => {
        // reset the form
        this.task = {
          id: '',
          title: '',
          description: '',
          createdAt: new Date(),
          updatedAt: new Date(),
          dueDate: null,
          order: 0,
          user: '',
          members: [],
          completed: false,
          category: this.category,
          completedAt: null,
          labels: [],
          time_spent: 0,
        };
      });
    this.closeDialog();
  }

  closeDialog() {
    this.visible = false;
    this.modalClosed.emit();
  }

  @HostListener('document:keydown.enter', ['$event'])
  handleEnterKey(event: KeyboardEvent) {
    // Prevent enter from triggering if focus is on textarea
    if (event.target instanceof HTMLTextAreaElement) {
      return;
    }
    if (this.visible) {
      this.saveTask();
    }
  }
}
