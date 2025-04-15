import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TaskComponent } from './task.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of, BehaviorSubject } from 'rxjs';
import { TaskService } from 'src/app/services/task/task.service';
import { CategoryService } from 'src/app/services/category/category.service';
import { SocketService } from 'src/app/services/socket/socket.service';
import { FilterService } from 'src/app/services/filter/filter.service';
import { DisplayService } from 'src/app/services/display/display.service';
import { BoardService } from 'src/app/services/board.service';
import { Task } from 'src/app/models/task.model';
import { Category } from 'src/app/models/category.model';
import { Board } from 'src/app/models/board.model';
import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { FormsModule } from '@angular/forms';
import { NO_ERRORS_SCHEMA, Pipe, PipeTransform } from '@angular/core';

// Mock CustomDatePipe to fix NG0302 error
@Pipe({ name: 'customDate' })
class MockCustomDatePipe implements PipeTransform {
  transform(value: any, format?: string): string {
    if (!value) return '';

    const date = new Date(value);

    if (format === 'onlyDate') {
      return date.toLocaleDateString();
    }

    return date.toLocaleString();
  }
}

describe('TaskComponent', () => {
  let component: TaskComponent;
  let fixture: ComponentFixture<TaskComponent>;
  let taskService: jasmine.SpyObj<TaskService>;
  let categoryService: jasmine.SpyObj<CategoryService>;
  let socketService: jasmine.SpyObj<SocketService>;
  let filterService: jasmine.SpyObj<FilterService>;
  let displayService: jasmine.SpyObj<DisplayService>;
  let boardService: jasmine.SpyObj<BoardService>;

  const mockTaskUpdated$ = new BehaviorSubject<any>({ action: '', task: {} });
  const mockSocketTaskUpdate$ = new BehaviorSubject<any>({
    action: '',
    task: {},
  });
  const mockSocketCategoryUpdate$ = new BehaviorSubject<any>({
    action: '',
    category: {},
  });
  const mockSocketTaskReorder$ = new BehaviorSubject<any>({});
  const mockSocketCategoryReorder$ = new BehaviorSubject<any>({});
  const mockSocketTaskAttachment$ = new BehaviorSubject<any>({});
  const mockFilter$ = new BehaviorSubject<any>([]);
  const mockDisplaySettings$ = new BehaviorSubject<any>({});

  const mockBoard: Board = {
    id: 'board-1',
    name: 'Test Board',
    description: 'Test Description',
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
    category: {
      id: 'cat-1',
      name: 'Test Category',
      tasks: [],
      order: 0,
      isEditing: false,
      isFiltering: false,
    },
    labels: [],
    members: [],
  };

  beforeEach(() => {
    taskService = jasmine.createSpyObj(
      'TaskService',
      [
        'getTasks',
        'createTask',
        'updateTask',
        'deleteTask',
        'updateTaskOrder',
        'updateTaskCompletion',
      ],
      { taskUpdated$: mockTaskUpdated$ }
    );

    categoryService = jasmine.createSpyObj('CategoryService', [
      'getCategories',
      'createCategory',
      'updateCategory',
      'updateCategoryOrders',
      'deleteCategory',
    ]);

    socketService = jasmine.createSpyObj(
      'SocketService',
      [
        'emitTaskUpdate',
        'emitCategoryUpdate',
        'emitTaskReorder',
        'emitCategoryReorder',
        'emitTaskAttachmentUpdate',
      ],
      {
        taskUpdate$: mockSocketTaskUpdate$,
        categoryUpdate$: mockSocketCategoryUpdate$,
        taskReorder$: mockSocketTaskReorder$,
        categoryReorder$: mockSocketCategoryReorder$,
        taskAttachment$: mockSocketTaskAttachment$,
      }
    );

    filterService = jasmine.createSpyObj(
      'FilterService',
      [
        'saveFiltersToStorage',
        'loadFiltersFromStorage',
        'clearFilters',
        'clearStoredFilters',
        'removeFilter',
        'toggleFilterOperator',
      ],
      { filter$: mockFilter$ }
    );

    displayService = jasmine.createSpyObj(
      'DisplayService',
      [
        'getViewType',
        'setViewType',
        'setCompactView',
        'setTaskPropertyVisibility',
      ],
      { displaySettings$: mockDisplaySettings$ }
    );

    boardService = jasmine.createSpyObj('BoardService', ['getBoard']);

    boardService.getBoard.and.returnValue(of(mockBoard));
    categoryService.getCategories.and.returnValue(of([mockCategory]));
    taskService.getTasks.and.returnValue(of([mockTask]));

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, FormsModule],
      declarations: [
        TaskComponent,
        MockCustomDatePipe, // Add mock pipe to declarations
      ],
      providers: [
        { provide: TaskService, useValue: taskService },
        { provide: CategoryService, useValue: categoryService },
        { provide: SocketService, useValue: socketService },
        { provide: FilterService, useValue: filterService },
        { provide: DisplayService, useValue: displayService },
        { provide: BoardService, useValue: boardService },
        {
          provide: ActivatedRoute,
          useValue: {
            params: of({ boardId: 'board-1' }),
          },
        },
      ],
      schemas: [NO_ERRORS_SCHEMA], // Ignore unknown elements and attributes
    });

    fixture = TestBed.createComponent(TaskComponent);
    component = fixture.componentInstance;
    filterService.loadFiltersFromStorage.and.returnValue(null);
    displayService.getViewType.and.returnValue('board');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with board data and fetch categories', () => {
    expect(boardService.getBoard).toHaveBeenCalledWith('board-1');
    expect(categoryService.getCategories).toHaveBeenCalledWith('board-1');
    expect(taskService.getTasks).toHaveBeenCalledWith('board-1');
    expect(component.boardId).toBe('board-1');
    expect(component.categories.length).toBe(1);
    expect(component.categories[0].id).toBe('cat-1');
  });

  it('should create a new task', () => {
    component.createTask(mockCategory);
    expect(component.showTaskPopUp).toBe('cat-1');
  });

  it('should create a new category', () => {
    component.newCategoryName = 'New Category';
    categoryService.createCategory.and.returnValue(
      of({ id: 'cat-2', name: 'New Category' })
    );

    component.createCategory();

    expect(categoryService.createCategory).toHaveBeenCalledWith(
      'New Category',
      'board-1'
    );
    expect(component.newCategoryName).toBe('');
  });

  it('should toggle task completion', () => {
    const mockEvent = new Event('click');
    spyOn(mockEvent, 'stopPropagation');

    taskService.updateTaskCompletion.and.returnValue(
      of({
        ...mockTask,
        completed: true,
      })
    );

    component.toggleTaskCompletion(mockTask, mockEvent);

    expect(mockEvent.stopPropagation).toHaveBeenCalled();
    expect(taskService.updateTaskCompletion).toHaveBeenCalledWith(mockTask);
    expect(mockTask.completed).toBeTrue();
  });

  it('should handle drop event for tasks within the same category', () => {
    const category = {
      ...mockCategory,
      tasks: [mockTask, { ...mockTask, id: 'task-2' }],
    };
    component.categories = [category];

    const mockDropEvent = {
      previousContainer: { data: category.tasks },
      container: { data: category.tasks },
      previousIndex: 0,
      currentIndex: 1,
    } as CdkDragDrop<Task[]>;

    taskService.updateTaskOrder.and.returnValue(of({}));

    component.drop(mockDropEvent);

    expect(taskService.updateTaskOrder).toHaveBeenCalled();
    expect(category.tasks[0].order).toBe(0);
    expect(category.tasks[1].order).toBe(1);
  });

  it('should handle view type changes', () => {
    const mockSettings = {
      'board-1': {
        viewType: 'list',
        compactView: true,
        taskProperties: {
          description: false,
          dueDate: true,
          labels: true,
          members: true,
        },
      },
    };

    mockDisplaySettings$.next(mockSettings);
    fixture.detectChanges();

    expect(component.currentView).toBe('list');
    expect(component.showCompactView).toBeTrue();
    expect(component.taskPropertiesVisibility.description).toBeFalse();
  });

  it('should clear all filters', () => {
    // Setup initial state with filters
    component.currentFilterGroups = [
      {
        id: 'filter-1',
        type: 'labels',
        label: 'Label Filter',
        multiSelect: true,
        options: [],
        activeOptions: [],
        createFilterOption: jasmine.createSpy(),
      },
    ];

    // Mock original tasks
    component.originalTasks = { 'cat-1': [mockTask] };
    component.categories = [{ ...mockCategory, tasks: [] }];

    component.clearAllFilters();

    expect(filterService.clearFilters).toHaveBeenCalled();
    expect(filterService.clearStoredFilters).toHaveBeenCalledWith('board-1');
    expect(component.currentFilterGroups).toBeNull();
    expect(component.categories[0].tasks.length).toBe(1);
  });

  it('should open the edit dialog for a task', () => {
    component.openEditDialog(mockTask);
    expect(component.taskBeingEdited).toBe(mockTask);
  });

  it('should close the edit dialog', () => {
    component.taskBeingEdited = mockTask;
    component.closeEditDialog();
    expect(component.taskBeingEdited).toBeNull();
  });

  it('should delete a task', () => {
    taskService.deleteTask.and.returnValue(of({}));
    component.deleteTask(mockTask);
    expect(taskService.deleteTask).toHaveBeenCalledWith(mockTask, 'board-1');
  });

  it('should calculate the correct color for a task based on due date', () => {
    // Task that's completed
    const completedTask = { ...mockTask, completed: true };
    expect(component.getTaskColor(completedTask)).toBe('green');

    // Task with no due date
    const noDateTask = { ...mockTask, dueDate: null };
    expect(component.getTaskColor(noDateTask)).toBe('green');

    // Task with future due date (1 week ahead)
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 7);
    const futureTask = { ...mockTask, dueDate: futureDate };
    expect(component.getTaskColor(futureTask)).toBe('green');

    // Task with past due date
    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 1);
    const pastTask = { ...mockTask, dueDate: pastDate };
    expect(component.getTaskColor(pastTask)).toBe('red');
  });
});
