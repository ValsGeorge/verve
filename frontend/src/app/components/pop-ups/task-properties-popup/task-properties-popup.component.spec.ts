import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TaskPropertiesPopupComponent } from './task-properties-popup.component';
import { NO_ERRORS_SCHEMA, Pipe, PipeTransform } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DisplayService } from 'src/app/services/display/display.service';
import { BehaviorSubject } from 'rxjs';
import { Task } from 'src/app/models/task.model';
import { Category } from 'src/app/models/category.model';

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

describe('TaskPropertiesPopupComponent', () => {
  let component: TaskPropertiesPopupComponent;
  let fixture: ComponentFixture<TaskPropertiesPopupComponent>;
  let displayService: jasmine.SpyObj<DisplayService>;

  const mockDisplaySettings$ = new BehaviorSubject<any>({});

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

  beforeEach(() => {
    displayService = jasmine.createSpyObj('DisplayService', [], {
      displaySettings$: mockDisplaySettings$,
    });

    TestBed.configureTestingModule({
      imports: [FormsModule, HttpClientTestingModule],
      declarations: [TaskPropertiesPopupComponent, MockCustomDatePipe],
      providers: [{ provide: DisplayService, useValue: displayService }],
      schemas: [NO_ERRORS_SCHEMA],
    });

    fixture = TestBed.createComponent(TaskPropertiesPopupComponent);
    component = fixture.componentInstance;
    component.boardId = 'board-1';
    component.task = mockTask;
    component.visible = true;

    // Set up display settings for the board
    mockDisplaySettings$.next({
      'board-1': {
        viewType: 'board',
        compactView: false,
        taskProperties: {
          description: true,
          dueDate: true,
          labels: true,
          members: true,
        },
      },
    });

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit close event when onClickOutside is called', () => {
    spyOn(component.close, 'emit');

    component.onClickOutside();

    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should calculate task color correctly for completed task', () => {
    const completedTask = { ...mockTask, completed: true };
    expect(component.getTaskColor(completedTask)).toBe('green');
  });

  it('should calculate task color correctly for task with no due date', () => {
    const noDueDateTask = { ...mockTask, dueDate: null };
    expect(component.getTaskColor(noDueDateTask)).toBe('green');
  });

  it('should calculate task color correctly for task with future due date', () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 7);
    const futureDueDateTask = { ...mockTask, dueDate: futureDate };
    expect(component.getTaskColor(futureDueDateTask)).toBe('green');
  });

  it('should calculate task color correctly for task with past due date', () => {
    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 1);
    const pastDueDateTask = { ...mockTask, dueDate: pastDate };
    expect(component.getTaskColor(pastDueDateTask)).toBe('red');
  });

  it('should update taskPropertiesVisibility when display settings change', () => {
    // Update display settings
    mockDisplaySettings$.next({
      'board-1': {
        viewType: 'board',
        compactView: true,
        taskProperties: {
          description: false,
          dueDate: true,
          labels: false,
          members: true,
        },
      },
    });

    expect(component.taskPropertiesVisibility.description).toBeFalse();
    expect(component.taskPropertiesVisibility.dueDate).toBeTrue();
    expect(component.taskPropertiesVisibility.labels).toBeFalse();
    expect(component.taskPropertiesVisibility.members).toBeTrue();
  });

  it('should check if two dates are on the same day', () => {
    const date1 = new Date(2023, 5, 15, 10, 30);
    const date2 = new Date(2023, 5, 15, 14, 45);
    const date3 = new Date(2023, 5, 16, 10, 30);

    // Use private method through any cast to test
    expect((component as any).isSameDay(date1, date2)).toBeTrue();
    expect((component as any).isSameDay(date1, date3)).toBeFalse();
  });
});
