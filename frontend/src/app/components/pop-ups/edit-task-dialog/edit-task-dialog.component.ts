import { Component, OnChanges, SimpleChanges } from '@angular/core';
import { Task } from 'src/app/models/task.model';
import { Category } from 'src/app/models/category.model';
import { EventEmitter, Input, Output } from '@angular/core';
import { TaskService } from 'src/app/services/task/task.service';
import { HostListener } from '@angular/core';

@Component({
  selector: 'app-edit-task-dialog',
  templateUrl: './edit-task-dialog.component.html',
  styleUrls: ['./edit-task-dialog.component.css'],
})
export class EditTaskDialogComponent implements OnChanges {
  constructor(private taskService: TaskService) {}
  saveTask() {
    this.taskService.updateTask(this.editableTask, this.boardId).subscribe({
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
    completed: false,
    category: '',
  };

  @Input() boardId: string = '';

  editableTask: Task = { ...this.task };

  @Output() modalClosed = new EventEmitter<void>();

  public hasChanges: boolean = false;

  today: Date = new Date();

  ngOnChanges(changes: SimpleChanges) {
    if (changes['task'] && this.task) {
      this.editableTask = { ...this.task };
    }
  }

  showDialog() {
    this.visible = true;
  }

  closeDialog() {
    this.editableTask = { ...this.task };
    this.visible = false;
    this.hasChanges = false;
    this.modalClosed.emit();
  }

  public autoResize(event: any): void {
    const textarea = event.target;
    textarea.style.height = 'auto';
    textarea.style.height = textarea.scrollHeight + 'px';
  }

  @HostListener('document:keydown.enter', ['$event'])
  handleEnterKey(event: KeyboardEvent) {
    // Prevent enter from triggering if focus is on textarea
    if (event.target instanceof HTMLTextAreaElement) {
      return;
    }
    if (this.visible && this.hasChanges) {
      this.saveTask();
    }
  }
}
