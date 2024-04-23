import { Component } from '@angular/core';
import { Task } from 'src/app/models/task.model';
import { Category } from 'src/app/models/category.model';
import { EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-edit-task-dialog',
  templateUrl: './edit-task-dialog.component.html',
  styleUrls: ['./edit-task-dialog.component.css'],
})
export class EditTaskDialogComponent {
  saveTask() {
    throw new Error('Method not implemented.');
  }
  @Input() visible: boolean = false;

  @Input() task: Task = {
    id: '',
    title: '',
    description: '',
    creation_date: '',
    update_date: '',
    due_date: '',
    category: '',
    order: 0,
    userID: 0,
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
