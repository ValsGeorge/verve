import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA, Pipe, PipeTransform } from '@angular/core';

import { TaskCardComponent } from './task-card.component';
import { Task } from 'src/app/models/task.model';
import { TaskPropertiesVisibility } from 'src/app/services/display/display.service';

@Pipe({ name: 'customDate' })
class MockCustomDatePipe implements PipeTransform {
  transform(value: any): string {
    return value ? new Date(value).toLocaleDateString() : '';
  }
}

describe('TaskCardComponent', () => {
  let component: TaskCardComponent;
  let fixture: ComponentFixture<TaskCardComponent>;

  const visibility: TaskPropertiesVisibility = {
    description: true,
    dueDate: true,
    labels: true,
    members: true,
  };

  const makeTask = (overrides: Partial<Task> = {}): Task => ({
    id: 'task-1',
    title: 'Test Task',
    description: 'desc',
    createdAt: new Date(),
    updatedAt: new Date(),
    completedAt: null,
    dueDate: new Date(),
    order: 0,
    user: 'user-1',
    completed: false,
    category: { id: 'cat-1', name: 'Cat', tasks: [], order: 0, isEditing: false, isFiltering: false },
    labels: [],
    members: [],
    ...overrides,
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TaskCardComponent, MockCustomDatePipe],
      schemas: [NO_ERRORS_SCHEMA],
    });

    fixture = TestBed.createComponent(TaskCardComponent);
    component = fixture.componentInstance;
  });

  function setup(task: Task, today: Date, showCompactView = false) {
    component.task = task;
    component.today = today;
    component.showCompactView = showCompactView;
    component.taskPropertiesVisibility = visibility;
    fixture.detectChanges();
  }

  it('should create', () => {
    setup(makeTask(), new Date());
    expect(component).toBeTruthy();
  });

  describe('getTaskColor', () => {
    const today = new Date(2024, 5, 15, 12, 0, 0);

    it('returns green for a completed task', () => {
      setup(makeTask({ completed: true }), today);
      expect(component.getTaskColor()).toBe('green');
    });

    it('returns green when there is no due date', () => {
      setup(makeTask({ dueDate: null }), today);
      expect(component.getTaskColor()).toBe('green');
    });

    it('returns red when due today at a time that has already passed', () => {
      const dueDate = new Date(2024, 5, 15, 8, 0, 0);
      setup(makeTask({ dueDate }), today);
      expect(component.getTaskColor()).toBe('red');
    });

    it('returns orange when due today at a time still to come', () => {
      const dueDate = new Date(2024, 5, 15, 18, 0, 0);
      setup(makeTask({ dueDate }), today);
      expect(component.getTaskColor()).toBe('orange');
    });

    it('returns green for a future due date', () => {
      const dueDate = new Date(2024, 5, 22);
      setup(makeTask({ dueDate }), today);
      expect(component.getTaskColor()).toBe('green');
    });

    it('returns red for a past due date', () => {
      const dueDate = new Date(2024, 5, 10);
      setup(makeTask({ dueDate }), today);
      expect(component.getTaskColor()).toBe('red');
    });
  });

  describe('output emissions', () => {
    it('emits completionToggled with the task and event when the completion checkbox changes', () => {
      setup(makeTask(), new Date());
      const spy = jasmine.createSpy('completionToggled');
      component.completionToggled.subscribe(spy);

      const checkbox: HTMLInputElement = fixture.nativeElement.querySelector(
        'input[type="checkbox"]'
      );
      expect(checkbox).toBeTruthy();
      checkbox.dispatchEvent(new Event('change'));

      expect(spy).toHaveBeenCalledWith(
        jasmine.objectContaining({ task: component.task })
      );
    });

    it('emits propertiesPopupRequested when the compact-view expand icon is clicked', () => {
      const task = makeTask({ description: 'has a description' });
      setup(task, new Date(), true);
      const spy = jasmine.createSpy('propertiesPopupRequested');
      component.propertiesPopupRequested.subscribe(spy);

      // The expand button's icon is the first app-svg in document order
      // (it's part of the "Main task info" row, rendered before the
      // compact/full metadata sections further down the template).
      const expandIcon: HTMLElement =
        fixture.nativeElement.querySelectorAll('app-svg')[0];
      expect(expandIcon).toBeTruthy();
      expandIcon.dispatchEvent(new MouseEvent('click'));

      expect(spy).toHaveBeenCalled();
    });
  });
});
