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
    console.log('save task');
    this.taskService.updateTask(this.task).subscribe({
      next: (res) => {
        console.log('res: ', res);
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
    created_at: null,
    updated_at: null,
    due_date: null,
    order: 0,
    user: '',
    category: '',
  };

  @Output() modalClosed = new EventEmitter<void>();

  showDialog() {
    this.visible = true;
  }

  closeDialog() {
    this.visible = false;
    console.log('close dialog');
    this.modalClosed.emit();
  }
}
