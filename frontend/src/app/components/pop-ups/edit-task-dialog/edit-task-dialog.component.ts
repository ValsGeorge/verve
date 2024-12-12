import { Component } from '@angular/core';
import { Task } from 'src/app/models/task.model';
import { Category } from 'src/app/models/category.model';
import { EventEmitter, Input, Output } from '@angular/core';
import { TaskService } from 'src/app/services/task/task.service';

@Component({
  selector: 'app-edit-task-dialog',
  templateUrl: './edit-task-dialog.component.html',
  styleUrls: ['./edit-task-dialog.component.css'],
})
export class EditTaskDialogComponent {
  constructor(private taskService: TaskService) {}
  saveTask() {
    this.taskService.updateTask(this.task).subscribe({
      next: (res) => {
        this.closeDialog();
      },
      error: (err) => {
        console.log('err: ', err);
      },
    });
  }
  @Input() visible: boolean = false;

  @Input() task: Task = {
    id: '',
    title: '',
    description: '',
    createdAt: null,
    updatedAt: null,
    dueDate: null,
    order: 0,
    user: '',
    category: '',
  };

  @Output() modalClosed = new EventEmitter<void>();

  public hasChanges: boolean = false;

  showDialog() {
    this.visible = true;
  }

  closeDialog() {
    this.visible = false;
    this.modalClosed.emit();
  }

  public autoResize(event: any): void {
    const textarea = event.target;
    textarea.style.height = 'auto';
    textarea.style.height = textarea.scrollHeight + 'px';
  }
}
