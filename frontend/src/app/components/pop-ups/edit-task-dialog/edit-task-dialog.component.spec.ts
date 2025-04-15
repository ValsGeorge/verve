import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EditTaskDialogComponent } from './edit-task-dialog.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import {
  NO_ERRORS_SCHEMA,
  Pipe,
  PipeTransform,
  Component,
  Input,
  Output,
  EventEmitter,
  SimpleChange,
} from '@angular/core';
import { TaskService } from 'src/app/services/task/task.service';
import { ChecklistService } from 'src/app/services/checklist/checklist.service';
import { BoardService } from 'src/app/services/board.service';
import { ToastService } from 'src/app/services/toast/toast.service';
import { of } from 'rxjs';
import { Task } from 'src/app/models/task.model';
import { Category } from 'src/app/models/category.model';
import { Board } from 'src/app/models/board.model';
import { Checklist } from 'src/app/models/checklist.model';
import { Label } from 'src/app/models/label.model';
import { User } from 'src/app/models/user.model';

// Mock Dialog Component
@Component({
  selector: 'app-dialog',
  template: '<ng-content></ng-content>',
})
class MockDialogComponent {
  @Input() visible: boolean = false;
  @Input() modal: boolean = true;
  @Input() closable: boolean = true;
  @Input() class: string = '';
  @Input() header: boolean = true;
  @Input() footer: boolean = true;
  @Input() resizable: boolean = true;
  @Output() onHide = new EventEmitter<void>();
  @Output() onClose = new EventEmitter<void>();
}

// Better mock CustomDate pipe that matches the actual implementation's behavior
@Pipe({ name: 'customDate' })
class MockCustomDatePipe implements PipeTransform {
  transform(value: any, format?: string): string {
    if (!value) return '';

    const date = new Date(value);
    const today = new Date();

    // Check if same day as today
    const isToday =
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();

    // Check if it's tomorrow
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const isTomorrow =
      date.getDate() === tomorrow.getDate() &&
      date.getMonth() === tomorrow.getMonth() &&
      date.getFullYear() === tomorrow.getFullYear();

    if (format === 'onlyDate') {
      if (isToday) return 'Today';
      if (isTomorrow) return 'Tomorrow';
      return date.toLocaleDateString();
    }

    // Default format
    if (isToday) {
      return `Today, ${date.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })}`;
    }

    return date.toLocaleString();
  }
}

describe('EditTaskDialogComponent', () => {
  let component: EditTaskDialogComponent;
  let fixture: ComponentFixture<EditTaskDialogComponent>;
  let taskService: jasmine.SpyObj<TaskService>;
  let checklistService: jasmine.SpyObj<ChecklistService>;
  let boardService: jasmine.SpyObj<BoardService>;
  let toastService: jasmine.SpyObj<ToastService>;

  const mockCategory: Category = {
    id: 'cat-1',
    name: 'Test Category',
    tasks: [],
    order: 0,
    isEditing: false,
    isFiltering: false,
  };

  const mockTask: Task = {
    id: 'task-1',
    title: 'Test Task',
    description: 'Test Description',
    createdAt: new Date(),
    updatedAt: new Date(),
    completedAt: null,
    dueDate: new Date(),
    order: 0,
    user: 'user-1',
    completed: false,
    category: mockCategory,
    labels: [],
    members: [],
  };

  const mockBoard: Board = {
    id: 'board-1',
    name: 'Test Board',
    description: 'Test Board Description',
    owner: {
      id: 'user-1',
      username: 'testuser',
      email: 'test@example.com',
      password: '',
      confirmPassword: '',
      profilePicture: '',
    },
    code: 'test-code',
    order: 0,
    members: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockChecklist: Checklist = {
    id: 'checklist-1',
    name: 'Test Checklist',
    completed: false,
    task: 'task-1',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    taskService = jasmine.createSpyObj('TaskService', [
      'updateTask',
      'uploadAttachment',
      'deleteAttachment',
      'emitTaskAttachmentUpdate',
    ]);

    checklistService = jasmine.createSpyObj('ChecklistService', [
      'getChecklistsByTaskId',
      'createChecklist',
      'updateChecklist',
      'deleteChecklist',
    ]);

    boardService = jasmine.createSpyObj('BoardService', ['getBoard']);
    toastService = jasmine.createSpyObj('ToastService', ['showToast']);

    // Configure the mocks
    taskService.updateTask.and.returnValue(of(mockTask));
    checklistService.getChecklistsByTaskId.and.returnValue(of([mockChecklist]));
    checklistService.createChecklist.and.returnValue(of(mockChecklist));
    checklistService.updateChecklist.and.returnValue(
      of({ ...mockChecklist, completed: true })
    );
    checklistService.deleteChecklist.and.returnValue(of(void 0));
    boardService.getBoard.and.returnValue(of(mockBoard));

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, FormsModule],
      declarations: [
        EditTaskDialogComponent,
        MockCustomDatePipe,
        MockDialogComponent,
      ],
      providers: [
        { provide: TaskService, useValue: taskService },
        { provide: ChecklistService, useValue: checklistService },
        { provide: BoardService, useValue: boardService },
        { provide: ToastService, useValue: toastService },
      ],
      schemas: [NO_ERRORS_SCHEMA], // Ignore unknown elements
    });

    fixture = TestBed.createComponent(EditTaskDialogComponent);
    component = fixture.componentInstance;
    component.task = { ...mockTask };
    component.boardId = 'board-1';
    component.visible = true;

    // Manually trigger ngOnChanges to initialize editableTask
    component.ngOnChanges({
      task: new SimpleChange(null, component.task, true),
    });

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with the provided task', () => {
    expect(component.editableTask.id).toBe(mockTask.id);
    expect(component.editableTask.title).toBe(mockTask.title);
    expect(component.editableTask.description).toBe(mockTask.description);
  });

  it('should save task when saveTask is called', () => {
    // Spy on closeDialog method
    spyOn(component, 'closeDialog');

    component.saveTask();

    expect(taskService.updateTask).toHaveBeenCalledWith(
      component.editableTask,
      'board-1'
    );
    expect(component.closeDialog).toHaveBeenCalled();
  });

  it('should close dialog when closeDialog is called', () => {
    // Spy on the output event
    spyOn(component.modalClosed, 'emit');

    component.closeDialog();

    expect(component.visible).toBeFalse();
    expect(component.modalClosed.emit).toHaveBeenCalled();
    expect(component.hasChanges).toBeFalse();
  });

  it('should load checklists when component initializes', () => {
    // Call ngOnInit explicitly since it's already called in beforeEach
    component.ngOnInit();

    expect(checklistService.getChecklistsByTaskId).toHaveBeenCalledWith(
      mockTask.id
    );
    expect(component.checklists.length).toBe(1);
    expect(component.checklists[0].id).toBe('checklist-1');
  });

  it('should toggle checklist completion status', () => {
    component.checklists = [mockChecklist];

    component.toggleChecklist(mockChecklist);

    expect(checklistService.updateChecklist).toHaveBeenCalledWith({
      ...mockChecklist,
      completed: true,
    });
    expect(component.checklists[0].completed).toBeTrue();
  });

  it('should add a new checklist', () => {
    component.newChecklistName = 'New Checklist';
    component.isAddingChecklist = true;

    component.addChecklist();

    expect(checklistService.createChecklist).toHaveBeenCalledWith({
      name: 'New Checklist',
      task: mockTask.id,
      completed: false,
    });
    expect(component.newChecklistName).toBe('');
    expect(component.isAddingChecklist).toBeFalse();
  });

  it('should delete a checklist', () => {
    component.checklists = [mockChecklist];

    component.deleteChecklist(mockChecklist);

    expect(checklistService.deleteChecklist).toHaveBeenCalledWith(
      mockChecklist.id
    );
    expect(component.checklists.length).toBe(0);
  });

  it('should update task labels', () => {
    const mockLabels: Label[] = [
      { id: 'label-1', color: '#ff0000', name: 'Red Label' },
      { id: 'label-2', color: '#00ff00', name: 'Green Label' },
    ];

    component.updateTaskLabels(mockLabels);

    expect(component.editableTask.labels).toBe(mockLabels);
    expect(component.hasChanges).toBeTrue();
  });

  it('should toggle task completion', () => {
    const mockEvent = new Event('click');
    spyOn(mockEvent, 'stopPropagation');

    const initialCompletionState = component.editableTask.completed;

    component.toggleTaskCompletion(mockEvent);

    expect(mockEvent.stopPropagation).toHaveBeenCalled();
    expect(component.editableTask.completed).toBe(!initialCompletionState);
    expect(component.hasChanges).toBeTrue();
  });

  it('should handle member addition', () => {
    const mockUser: User = {
      id: 'user-2',
      username: 'testuser2',
      email: 'test2@example.com',
      password: '',
      confirmPassword: '',
      profilePicture: '',
    };

    component.handleMemberAdded(mockUser);

    expect(component.editableTask.members).toContain(mockUser);
    expect(component.hasChanges).toBeTrue();
  });

  it('should handle member removal', () => {
    const mockUser: User = {
      id: 'user-2',
      username: 'testuser2',
      email: 'test2@example.com',
      password: '',
      confirmPassword: '',
      profilePicture: '',
    };

    // Add the user first
    component.editableTask.members = [mockUser];

    component.handleMemberRemoved(mockUser);

    expect(component.editableTask.members).not.toContain(mockUser);
    expect(component.hasChanges).toBeTrue();
  });

  it('should calculate correct task color based on due date', () => {
    // Test completed task
    const completedTask = { ...mockTask, completed: true };
    expect(component.getTaskColor(completedTask)).toBe('green');

    // Test task with no due date
    const noDueDateTask = { ...mockTask, dueDate: null };
    expect(component.getTaskColor(noDueDateTask)).toBe('green');

    // Test task with future due date
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 7);
    const futureDueDateTask = { ...mockTask, dueDate: futureDate };
    expect(component.getTaskColor(futureDueDateTask)).toBe('green');

    // Test task with past due date
    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 1);
    const pastDueDateTask = { ...mockTask, dueDate: pastDate };
    expect(component.getTaskColor(pastDueDateTask)).toBe('red');
  });

  it('should calculate correct completion percentage', () => {
    // No items completed
    component.checklists = [
      { ...mockChecklist, completed: false },
      { ...mockChecklist, id: 'checklist-2', completed: false },
    ];
    expect(component.getCompletionPercentage()).toBe('0%');

    // One item completed (50%)
    component.checklists[0].completed = true;
    expect(component.getCompletionPercentage()).toBe('50%');

    // All items completed (100%)
    component.checklists[1].completed = true;
    expect(component.getCompletionPercentage()).toBe('100%');
  });

  it('should get completed count correctly', () => {
    // No items completed
    component.checklists = [
      { ...mockChecklist, completed: false },
      { ...mockChecklist, id: 'checklist-2', completed: false },
    ];
    expect(component.getCompletedCount()).toBe('0/2');

    // One item completed
    component.checklists[0].completed = true;
    expect(component.getCompletedCount()).toBe('1/2');

    // All items completed
    component.checklists[1].completed = true;
    expect(component.getCompletedCount()).toBe('2/2');
  });
});
