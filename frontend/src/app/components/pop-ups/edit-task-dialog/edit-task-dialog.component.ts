import {
  ChangeDetectionStrategy,
  Component,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { Task } from 'src/app/models/task.model';
import { Category } from 'src/app/models/category.model';
import { EventEmitter, Input, Output } from '@angular/core';
import { TaskService } from 'src/app/services/task/task.service';
import { HostListener } from '@angular/core';
import { Label } from 'src/app/models/label.model';
import { ChecklistService } from 'src/app/services/checklist/checklist.service';
import { Checklist } from 'src/app/models/checklist.model';
import { BoardService } from 'src/app/services/board.service';
import { Board } from 'src/app/models/board.model';
import { User } from 'src/app/models/user.model';
import { HttpEventType } from '@angular/common/http';
import { ToastService } from 'src/app/services/toast/toast.service';

@Component({
  selector: 'app-edit-task-dialog',
  templateUrl: './edit-task-dialog.component.html',
  styleUrls: ['./edit-task-dialog.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditTaskDialogComponent implements OnChanges {
  constructor(
    private taskService: TaskService,
    private checklistService: ChecklistService,
    private boardService: BoardService,
    private toastService: ToastService
  ) {}

  saveTask() {
    this.taskService.updateTask(this.editableTask, this.boardId).subscribe({
      next: (res) => {
        this.toastService.showToast(
          'success-toast',
          'Success',
          'Task updated successfully'
        );
        this.originalSnapshot = this.createSnapshot(this.editableTask);
        this.hasChanges = false;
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
    createdAt: new Date(),
    updatedAt: new Date(),
    dueDate: null,
    order: 0,
    user: '',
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
    members: [],
    time_spent: 0,
  };

  @Input() boardId: string = '';

  editableTask: Task = { ...this.task };
  private originalSnapshot: any = this.createSnapshot(this.task);

  @Output() modalClosed = new EventEmitter<void>();

  public hasChanges: boolean = false;

  today: Date = new Date();

  showLabelsPopup = false;
  labelsPopupX = 0;
  labelsPopupY = 0;

  checklists: Checklist[] = [];
  newChecklistName: string = '';
  showChecklistSection = false;
  isAddingChecklist = false;

  showMembersPopup = false;
  membersPopupX = 0;
  membersPopupY = 0;

  board: Board = {
    id: '',
    name: '',
    description: '',
    code: '',
    order: 0,
    members: [],
    createdAt: new Date(),
    updatedAt: new Date(),
    owner: {
      id: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      profilePicture: '',
    },
  };

  selectedFile: File | null = null;
  isUploading = false;
  uploadProgress = 0;

  // Mobile action buttons for carousel
  mobileActionButtons: Array<{
    label: string;
    icon: string;
    action: (event: any) => void;
  }> = [];

  ngOnChanges(changes: SimpleChanges) {
    if (changes['task'] && this.task) {
      this.syncEditableFromTask();
    }
  }

  private syncEditableFromTask() {
    this.editableTask = {
      ...this.task,
      labels: this.task.labels ? [...this.task.labels] : [],
      members: this.task.members ? [...this.task.members] : [],
    };
    this.originalSnapshot = this.createSnapshot(this.editableTask);
    this.hasChanges = false;
  }

  private createSnapshot(task: Task) {
    return {
      title: task.title || '',
      description: task.description || '',
      completed: !!task.completed,
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString() : null,
      labels: (task.labels || []).map((l: any) => l.id).sort(),
      members: (task.members || []).map((m: any) => m.id).sort(),
    };
  }

  private recomputeHasChanges() {
    const currentSnapshot = this.createSnapshot(this.editableTask);
    this.hasChanges =
      JSON.stringify(currentSnapshot) !== JSON.stringify(this.originalSnapshot);
  }

  initializeMobileActionButtons() {
    this.mobileActionButtons = [
      {
        label: 'Members',
        icon: 'plus',
        action: (event: any) => this.openMembersPopup(event),
      },
      {
        label: 'Labels',
        icon: 'label',
        action: (event: any) => this.openLabelsPopup(event),
      },
    ];

    // Add checklist button only if no checklists exist and section is not shown
    if (this.checklists.length === 0 && !this.showChecklistSection) {
      this.mobileActionButtons.push({
        label: 'Checklist',
        icon: 'check_box_marked',
        action: (event: any) => (this.showChecklistSection = true),
      });
    }
  }

  ngOnInit() {
    if (this.task.id) {
      this.loadChecklists();
    }

    // Initialize mobile action buttons
    this.initializeMobileActionButtons();
  }

  loadChecklists() {
    this.checklistService.getChecklistsByTaskId(this.task.id).subscribe({
      next: (checklists) => {
        this.checklists = checklists;
      },
      error: (error) => {
        console.error('Error loading checklists:', error);
      },
    });
  }

  cancelAddChecklist() {
    this.isAddingChecklist = false;
    this.newChecklistName = '';
  }

  addChecklist() {
    if (!this.newChecklistName.trim()) return;

    const newChecklist: Partial<Checklist> = {
      name: this.newChecklistName,
      task: this.task.id,
      completed: false,
    };

    this.checklistService.createChecklist(newChecklist).subscribe({
      next: (checklist) => {
        this.checklists.push(checklist);
        this.newChecklistName = '';
        this.isAddingChecklist = false;
      },
      error: (error) => {
        console.error('Error creating checklist:', error);
      },
    });
  }

  toggleChecklist(checklist: Checklist) {
    // Instantly update the UI
    const index = this.checklists.findIndex((c) => c.id === checklist.id);
    if (index !== -1) {
      this.checklists[index] = {
        ...checklist,
        completed: !checklist.completed,
      };
    }

    // Then update in the backend
    const updatedChecklist = { ...checklist, completed: !checklist.completed };
    this.checklistService.updateChecklist(updatedChecklist).subscribe({
      error: (error) => {
        console.error('Error updating checklist:', error);
        // Revert the change if the API call fails
        if (index !== -1) {
          this.checklists[index] = checklist;
        }
      },
    });
  }

  deleteChecklist(checklist: Checklist) {
    this.checklistService.deleteChecklist(checklist.id).subscribe({
      next: () => {
        this.checklists = this.checklists.filter((c) => c.id !== checklist.id);
      },
      error: (error) => {
        console.error('Error deleting checklist:', error);
      },
    });
  }

  showDialog() {
    this.visible = true;
  }

  closeDialog() {
    // Close labels popup if it's open
    if (this.showLabelsPopup) {
      this.showLabelsPopup = false;
    }
    this.syncEditableFromTask();
    this.visible = false;
    this.modalClosed.emit();
  }

  public autoResize(event: any): void {
    const textarea = event.target;
    textarea.style.height = 'auto';
    textarea.style.height = textarea.scrollHeight + 'px';
  }

  @HostListener('document:keydown.enter', ['$event'])
  handleEnterKey(event: Event) {
    // Prevent enter from triggering if focus is on textarea
    if (event.target instanceof HTMLTextAreaElement) {
      return;
    }
    if (this.visible && this.hasChanges) {
      this.saveTask();
    }
  }
  isSameDay(date1: Date, date2: Date): boolean {
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    );
  }
  getTaskColor(task: Task): string {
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

  openLabelsPopup(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();

    // Calculate position to avoid going off screen
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const popupWidth = 288; // w-72 = 18rem = 288px
    const popupHeight = 400; // approximate height

    // Get the button element that was clicked
    const buttonElement = event.currentTarget as HTMLElement;
    const buttonRect = buttonElement.getBoundingClientRect();

    // Calculate position relative to the button (already in viewport coordinates)
    let x = buttonRect.left;
    let y = buttonRect.bottom + 5; // 5px gap below button

    // Ensure popup doesn't go off the right edge
    if (x + popupWidth > viewportWidth) {
      x = viewportWidth - popupWidth - 10;
    }

    // Ensure popup doesn't go off the bottom edge
    if (y + popupHeight > viewportHeight) {
      // Position above the button instead
      y = buttonRect.top - popupHeight - 5;
    }

    // Ensure popup doesn't go off the left edge
    if (x < 10) {
      x = 10;
    }

    // Ensure popup doesn't go off the top edge
    if (y < 10) {
      y = 10;
    }

    // For mobile, center the popup horizontally
    if (window.innerWidth < 768) {
      // mobile breakpoint
      x = (viewportWidth - popupWidth) / 2;
      y = Math.max(10, Math.min(y, viewportHeight - popupHeight - 10));
    }

    this.labelsPopupX = x;
    this.labelsPopupY = y;

    // Debug logging
    console.log('Labels popup position:', {
      x,
      y,
      viewportWidth,
      viewportHeight,
      buttonRect,
    });

    this.showLabelsPopup = true;
  }

  openMembersPopup(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();

    // Calculate position to avoid going off screen
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const popupWidth = 288; // w-72 = 18rem = 288px
    const popupHeight = 400; // approximate height

    // Get the button element that was clicked
    const buttonElement = event.currentTarget as HTMLElement;
    const buttonRect = buttonElement.getBoundingClientRect();

    // Calculate position relative to the button
    let x = buttonRect.left;
    let y = buttonRect.bottom + 5; // 5px gap below button

    // Ensure popup doesn't go off the right edge
    if (x + popupWidth > viewportWidth) {
      x = viewportWidth - popupWidth - 10;
    }

    // Ensure popup doesn't go off the bottom edge
    if (y + popupHeight > viewportHeight) {
      // Position above the button instead
      y = buttonRect.top - popupHeight - 5;
    }

    // Ensure popup doesn't go off the left edge
    if (x < 10) {
      x = 10;
    }

    // Ensure popup doesn't go off the top edge
    if (y < 10) {
      y = 10;
    }

    // For mobile, center the popup horizontally
    if (window.innerWidth < 768) {
      // mobile breakpoint
      x = (viewportWidth - popupWidth) / 2;
      y = Math.max(10, Math.min(y, viewportHeight - popupHeight - 10));
    }

    this.membersPopupX = x;
    this.membersPopupY = y;

    if (!this.board?.id) {
      // Only fetch board if we don't have it already
      this.boardService.getBoard(this.boardId).subscribe((board) => {
        this.board = board;
        this.showMembersPopup = true;
      });
    } else {
      // If we already have the board, just show the popup
      this.showMembersPopup = true;
    }
  }
  updateTaskLabels(labels: Label[]): void {
    this.editableTask.labels = labels;
    this.recomputeHasChanges();
  }

  handleDialogContentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (
      this.showLabelsPopup &&
      !target.closest('.labels-popup') &&
      !target.closest('.labels-trigger')
    ) {
      this.showLabelsPopup = false;
    }
    if (
      this.showMembersPopup &&
      !target.closest('.members-popup') &&
      !target.closest('.members-trigger')
    ) {
      this.showMembersPopup = false;
    }
  }

  toggleTaskCompletion(event: Event): void {
    event.stopPropagation();
    this.editableTask.completed = !this.editableTask.completed;
    this.recomputeHasChanges();
  }

  getCompletionPercentage(): string {
    return (
      (this.checklists.filter((c) => c.completed).length /
        this.checklists.length) *
        100 +
      '%'
    );
  }

  getCompletedCount(): string {
    return `${this.checklists.filter((c) => c.completed).length}/${
      this.checklists.length
    }`;
  }

  closeMembersPopup(): void {
    this.showMembersPopup = false;
  }

  handleMemberAdded(member: User): void {
    if (!this.editableTask.members) {
      this.editableTask.members = [];
    }
    console.log('Adding member: ', member);
    console.log('Editable task before: ', this.editableTask);

    // Check if member is already in the list
    if (!this.editableTask.members.some((m) => m.id === member.id)) {
      this.editableTask.members.push(member);
      console.log('hasChanges: ', this.hasChanges);
      this.recomputeHasChanges();
      console.log('hasChanges after: ', this.hasChanges);
    }
  }

  handleMemberRemoved(member: User): void {
    this.editableTask.members = this.editableTask.members.filter(
      (m) => m.id !== member.id
    );
    this.recomputeHasChanges();
  }

  onTaskFieldChange(): void {
    this.recomputeHasChanges();
  }

  onDueDateChange(date: any): void {
    this.editableTask.dueDate = date;
    this.recomputeHasChanges();
  }

  // Method to handle file selection
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
    }
  }

  // Method to upload file
  uploadAttachment(): void {
    if (!this.selectedFile) return;

    const formData = new FormData();
    formData.append('attachment', this.selectedFile);

    this.isUploading = true;
    this.uploadProgress = 0;

    this.taskService
      .uploadAttachment(this.editableTask.id, formData)
      .subscribe({
        next: (event: any) => {
          if (event.type === HttpEventType.UploadProgress) {
            this.uploadProgress = Math.round(
              (100 * event.loaded) / event.total
            );
          } else if (event.type === HttpEventType.Response) {
            // Upload completed successfully
            const attachment = event.body.attachment;
            if (this.editableTask.attachments) {
              this.editableTask.attachments.push(attachment);
            } else {
              this.editableTask.attachments = [attachment];
            }

            // Save the updated task to persist changes
            this.taskService
              .updateTask(this.editableTask, this.boardId)
              .subscribe({
                next: (updatedTask) => {
                  // Update the task reference so it's updated when reopened
                  Object.assign(this.task, updatedTask);

                  // Show success toast
                  this.toastService.showToast(
                    'success-toast',
                    'Upload Successful',
                    `File "${this.selectedFile?.name}" has been uploaded successfully.`
                  );

                  // Reset upload state
                  this.selectedFile = null;
                  this.isUploading = false;
                  this.uploadProgress = 0;
                  this.hasChanges = true;

                  // Emit socket event to notify other users
                  this.taskService.emitTaskAttachmentUpdate({
                    action: 'add',
                    task: updatedTask,
                    board: this.boardId,
                    attachment: attachment,
                  });
                },
                error: (err) => {
                  console.error('Error saving task after upload:', err);
                  this.toastService.showToast(
                    'error-toast',
                    'Upload Failed',
                    'Failed to save task after file upload. Please try again.'
                  );
                  this.isUploading = false;
                },
              });
          }
        },
        error: (err) => {
          console.error('Error uploading file:', err);
          this.toastService.showToast(
            'error-toast',
            'Upload Failed',
            `Failed to upload "${this.selectedFile?.name}". ${err.error.message}`
          );
          this.isUploading = false;
          this.selectedFile = null;
        },
      });
  }

  // Method to delete attachment
  deleteAttachment(publicId: string): void {
    const attachment = this.editableTask.attachments?.find(
      (a) => a.public_id === publicId
    );
    if (!attachment) return;

    this.taskService
      .deleteAttachment(this.editableTask.id, publicId)
      .subscribe({
        next: (updatedTask) => {
          // Update the task's attachments
          this.editableTask.attachments = this.editableTask.attachments?.filter(
            (a) => a.public_id !== publicId
          );

          // Update the task reference
          Object.assign(this.task, updatedTask);
          this.hasChanges = true;

          // Show success toast
          this.toastService.showToast(
            'success-toast',
            'Attachment Deleted',
            `File "${attachment.filename}" has been deleted successfully.`
          );

          // Emit socket event to notify other users
          this.taskService.emitTaskAttachmentUpdate({
            action: 'delete',
            task: updatedTask,
            board: this.boardId,
            attachment: attachment,
          });
        },
        error: (err) => {
          console.error('Error deleting attachment:', err);
          this.toastService.showToast(
            'error-toast',
            'Delete Failed',
            `Failed to delete "${attachment.filename}". Please try again.`
          );
        },
      });
  }
}
