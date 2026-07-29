import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA, Pipe, PipeTransform } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CdkDragDrop } from '@angular/cdk/drag-drop';

import { CategoryCardComponent } from './category-card.component';
import { TaskCardComponent } from '../task-card/task-card.component';
import { Category } from 'src/app/models/category.model';
import { Task } from 'src/app/models/task.model';
import { Label } from 'src/app/models/label.model';
import { TaskPropertiesVisibility } from 'src/app/services/display/display.service';

@Pipe({ name: 'customDate' })
class MockCustomDatePipe implements PipeTransform {
  transform(value: any): string {
    return value ? new Date(value).toLocaleDateString() : '';
  }
}

describe('CategoryCardComponent', () => {
  let component: CategoryCardComponent;
  let fixture: ComponentFixture<CategoryCardComponent>;

  const visibility: TaskPropertiesVisibility = {
    description: true,
    dueDate: true,
    labels: true,
    members: true,
  };

  const makeLabel = (id: string, name: string): Label => ({
    id,
    name,
    color: '#fff',
  });

  const makeTask = (overrides: Partial<Task> = {}): Task => ({
    id: 'task-1',
    title: 'Task',
    description: '',
    createdAt: new Date(),
    updatedAt: new Date(),
    completedAt: null,
    dueDate: null,
    order: 0,
    user: 'user-1',
    completed: false,
    category: { id: 'cat-1', name: 'Cat', tasks: [], order: 0, isEditing: false, isFiltering: false },
    labels: [],
    members: [],
    ...overrides,
  });

  const makeCategory = (overrides: Partial<Category> = {}): Category => ({
    id: 'cat-1',
    name: 'Category 1',
    tasks: [],
    order: 0,
    isEditing: false,
    isFiltering: false,
    ...overrides,
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [FormsModule],
      declarations: [CategoryCardComponent, TaskCardComponent, MockCustomDatePipe],
      schemas: [NO_ERRORS_SCHEMA],
    });

    fixture = TestBed.createComponent(CategoryCardComponent);
    component = fixture.componentInstance;
  });

  function setup(category: Category, unfilteredTasks: Task[] = []) {
    component.category = category;
    component.unfilteredTasks = unfilteredTasks;
    component.taskPropertiesVisibility = visibility;
    component.today = new Date();
    fixture.detectChanges();
  }

  it('should create', () => {
    setup(makeCategory());
    expect(component).toBeTruthy();
  });

  describe('applyLocalFilter', () => {
    it('shows all unfiltered tasks when filterText is empty', () => {
      const tasks = [makeTask({ id: 't1' }), makeTask({ id: 't2' })];
      const category = makeCategory({ tasks: [] });
      setup(category, tasks);

      component.filterText = '';
      component.applyLocalFilter();

      expect(category.tasks).toEqual(tasks);
      expect(category.tasks).not.toBe(tasks);
    });

    it('filters tasks by label name (case-insensitive)', () => {
      const tasks = [
        makeTask({ id: 't1', labels: [makeLabel('l1', 'Urgent')] }),
        makeTask({ id: 't2', labels: [makeLabel('l2', 'Later')] }),
      ];
      const category = makeCategory();
      setup(category, tasks);

      component.filterText = 'urg';
      component.applyLocalFilter();

      expect(category.tasks.map((t) => t.id)).toEqual(['t1']);
    });
  });

  describe('category name editing', () => {
    it('seeds categoryNameDraft and flips isEditing when starting from the card itself', () => {
      const category = makeCategory({ name: 'Original' });
      setup(category);

      component.startEditingCategory();

      expect(component.categoryNameDraft).toBe('Original');
      expect(category.isEditing).toBeTrue();
    });

    it('emits editCategoryName with the category and draft name on confirm', () => {
      const category = makeCategory({ name: 'Original' });
      setup(category);
      const spy = jasmine.createSpy('editCategoryName');
      component.editCategoryName.subscribe(spy);

      component.categoryNameDraft = 'Renamed';
      component.confirmEditCategory();

      expect(spy).toHaveBeenCalledWith({ category, newName: 'Renamed' });
    });
  });

  describe('template-driven outputs', () => {
    it('emits addTask with the category when the Add Task button is clicked', () => {
      const category = makeCategory();
      setup(category);
      const spy = jasmine.createSpy('addTask');
      component.addTask.subscribe(spy);

      const button: HTMLElement = fixture.nativeElement.querySelector('.add-btn');
      button.click();

      expect(spy).toHaveBeenCalledWith(category);
    });

    it('emits categoryContextMenuRequested when the three-dot button is clicked', () => {
      const category = makeCategory();
      setup(category);
      const spy = jasmine.createSpy('categoryContextMenuRequested');
      component.categoryContextMenuRequested.subscribe(spy);

      const button: HTMLElement = fixture.nativeElement.querySelector(
        'h3 + button'
      );
      button.click();

      expect(spy).toHaveBeenCalled();
      expect(spy.calls.mostRecent().args[0].category).toBe(category);
    });
  });

  describe('nested task-card wiring', () => {
    it('bubbles taskCompletionToggled and taskPropertiesOpened from the nested TaskCardComponent', () => {
      const task = makeTask();
      setup(makeCategory({ tasks: [task] }), [task]);

      const completionSpy = jasmine.createSpy('taskCompletionToggled');
      const propertiesSpy = jasmine.createSpy('taskPropertiesOpened');
      component.taskCompletionToggled.subscribe(completionSpy);
      component.taskPropertiesOpened.subscribe(propertiesSpy);

      const taskCardDebugEl = fixture.debugElement.query(
        (de) => de.name === 'app-task-card'
      );
      const taskCardInstance: TaskCardComponent = taskCardDebugEl.componentInstance;
      const fakeEvent = new MouseEvent('click');

      taskCardInstance.completionToggled.emit({ task, event: fakeEvent });
      taskCardInstance.propertiesPopupRequested.emit(fakeEvent);

      expect(completionSpy).toHaveBeenCalledWith({ task, event: fakeEvent });
      expect(propertiesSpy).toHaveBeenCalledWith({ event: fakeEvent, task });
    });

    it('emits taskContextMenuRequested/taskOpened/closeContextMenuRequested from native events on the host tag', () => {
      const task = makeTask();
      setup(makeCategory({ tasks: [task] }), [task]);

      const contextSpy = jasmine.createSpy('taskContextMenuRequested');
      const openedSpy = jasmine.createSpy('taskOpened');
      const closeSpy = jasmine.createSpy('closeContextMenuRequested');
      component.taskContextMenuRequested.subscribe(contextSpy);
      component.taskOpened.subscribe(openedSpy);
      component.closeContextMenuRequested.subscribe(closeSpy);

      const taskCardEl: HTMLElement = fixture.nativeElement.querySelector('app-task-card');
      taskCardEl.dispatchEvent(new MouseEvent('contextmenu'));
      taskCardEl.dispatchEvent(new MouseEvent('click'));

      expect(contextSpy).toHaveBeenCalled();
      expect(contextSpy.calls.mostRecent().args[0].task).toBe(task);
      expect(openedSpy).toHaveBeenCalledWith(task);
      expect(closeSpy).toHaveBeenCalled();
    });
  });

  describe('onTaskDropped', () => {
    it('emits taskDropped with the drop event, called directly like the existing drag-drop test convention', () => {
      setup(makeCategory());
      const emitSpy = spyOn(component.taskDropped, 'emit');
      const mockDropEvent = {
        previousIndex: 0,
        currentIndex: 1,
      } as CdkDragDrop<Task[]>;

      component.onTaskDropped(mockDropEvent);

      expect(emitSpy).toHaveBeenCalledWith(mockDropEvent);
    });
  });
});
