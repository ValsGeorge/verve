import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Task } from 'src/app/models/task.model';

@Component({
  selector: 'app-task-pop-up',
  templateUrl: './task-pop-up.component.html',
  styleUrls: ['./task-pop-up.component.css'],
})
export class TaskPopUpComponent {
  saveTask() {
    console.log('save task');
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
    this.modalClosed.emit();
  }
}
