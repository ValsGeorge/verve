import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TaskPopUpComponent } from './task-pop-up.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { TaskService } from 'src/app/services/task/task.service';
import { of } from 'rxjs';
import { Task } from 'src/app/models/task.model';
import { Category } from 'src/app/models/category.model';
import {
  NO_ERRORS_SCHEMA,
  Component,
  Input,
  Output,
  EventEmitter,
  Pipe,
  PipeTransform,
} from '@angular/core';

// Mock Dialog Component
@Component({
  selector: 'app-dialog',
  template: '<ng-content></ng-content>',
})
class MockDialogComponent {
  @Input() visible: boolean = false;
  @Input() modal: boolean = true;
  @Input() closable: boolean = true;
  @Input() style: string = '';
  @Input() header: boolean = true;
  @Input() footer: boolean = true;
  @Input() resizable: boolean = true;
  @Output() onHide = new EventEmitter<void>();
  @Output() onClose = new EventEmitter<void>();
}

// Mock Calendar Component
@Component({
  selector: 'app-calendar',
  template: '',
})
class MockCalendarComponent {
  @Input() selectedDate: Date | null = null;
  @Output() selectedDateChange = new EventEmitter<Date>();
}

// Mock CustomDate Pipe
@Pipe({ name: 'customDate' })
class MockCustomDatePipe implements PipeTransform {
  transform(value: any, format?: string): string {
    return value ? value.toString() : '';
  }
}

describe('TaskPopUpComponent', () => {
  let component: TaskPopUpComponent;
  let fixture: ComponentFixture<TaskPopUpComponent>;
  let taskService: jasmine.SpyObj<TaskService>;

  const mockCategory: Category = {
    id: 'cat-1',
    name: 'Test Category',
    tasks: [],
    order: 0,
    isEditing: false,
    isFiltering: false,
  };

  const mockTask: Task = {
    id: '',
    title: 'New Task',
    description: 'Test Description',
    createdAt: new Date(),
    updatedAt: new Date(),
    completedAt: null,
    dueDate: null,
    order: 0,
    user: '',
    completed: false,
    category: mockCategory,
    labels: [],
    members: [],
  };

  beforeEach(() => {
    taskService = jasmine.createSpyObj('TaskService', ['createTask']);
    taskService.createTask.and.returnValue(of({ ...mockTask, id: 'task-1' }));

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, FormsModule],
      declarations: [
        TaskPopUpComponent,
        MockDialogComponent,
        MockCalendarComponent,
        MockCustomDatePipe,
      ],
      providers: [{ provide: TaskService, useValue: taskService }],
      schemas: [NO_ERRORS_SCHEMA], // For any other components we don't explicitly mock
    });

    fixture = TestBed.createComponent(TaskPopUpComponent);
    component = fixture.componentInstance;
    component.boardId = 'board-1';
    component.category = mockCategory;

    // Initialize task with valid data
    component.task = { ...mockTask };

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with default task values', () => {
    const defaultTask = {
      id: '',
      title: 'New Task',
      description: 'Test Description',
      createdAt: jasmine.any(Date),
      updatedAt: jasmine.any(Date),
      completedAt: null,
      dueDate: null,
      order: 0,
      user: '',
      completed: false,
      category: mockCategory,
      labels: [],
      members: [],
    };

    expect(component.task).toEqual(jasmine.objectContaining(defaultTask));
  });

  it('should show dialog when showDialog is called', () => {
    component.visible = false;
    component.showDialog();
    expect(component.visible).toBeTrue();
  });

  it('should close dialog when closeDialog is called', () => {
    component.visible = true;

    // Spy on the output event
    spyOn(component.modalClosed, 'emit');

    component.closeDialog();

    expect(component.visible).toBeFalse();
    expect(component.modalClosed.emit).toHaveBeenCalled();
  });

  it('should create a task when saveTask is called', () => {
    // Set up the task with specific test data
    const testTask = {
      ...mockTask,
      title: 'Test Task',
      description: 'Test Description',
    };

    component.task = testTask;

    // Spy on closeDialog method
    spyOn(component, 'closeDialog').and.callThrough();

    // Call saveTask
    component.saveTask();

    // Verify task service was called with the task BEFORE it was reset
    expect(taskService.createTask).toHaveBeenCalledWith(
      jasmine.objectContaining({
        title: 'Test Task',
        description: 'Test Description',
      }),
      mockCategory,
      'board-1'
    );

    // Verify the dialog was closed
    expect(component.closeDialog).toHaveBeenCalled();
  });

  it('should handle Enter key press', () => {
    // Set up visible state
    component.visible = true;

    // Spy on saveTask method
    spyOn(component, 'saveTask').and.callThrough();

    // Create mock event (not a textarea)
    const mockEvent = {
      target: document.createElement('div'),
      preventDefault: jasmine.createSpy('preventDefault'),
    } as unknown as KeyboardEvent;

    // Call the handler
    component.handleEnterKey(mockEvent);

    // Verify saveTask was called
    expect(component.saveTask).toHaveBeenCalled();
  });

  it('should not handle Enter key press when target is a textarea', () => {
    // Set up visible state
    component.visible = true;

    // Spy on saveTask method
    spyOn(component, 'saveTask').and.callThrough();

    // Create mock event with textarea target
    const mockEvent = {
      target: document.createElement('textarea'),
      preventDefault: jasmine.createSpy('preventDefault'),
    } as unknown as KeyboardEvent;

    // Call the handler
    component.handleEnterKey(mockEvent);

    // Verify saveTask was NOT called
    expect(component.saveTask).not.toHaveBeenCalled();
  });
});
