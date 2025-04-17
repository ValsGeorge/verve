import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { TaskService } from './task.service';
import { SocketService } from '../socket/socket.service';
import { Task } from 'src/app/models/task.model';
import { Category } from 'src/app/models/category.model';
import { environment } from 'src/environments/environment';
import { HttpEventType } from '@angular/common/http';
import { of } from 'rxjs';

describe('TaskService', () => {
  let service: TaskService;
  let httpMock: HttpTestingController;
  let socketService: jasmine.SpyObj<SocketService>;

  // Test data
  const mockBoardId = 'board-123';
  const mockCategoryId = 'category-123';
  const mockTaskId = 'task-123';

  const mockTask: Task = {
    id: mockTaskId,
    title: 'Test Task',
    description: 'Test Description',
    completed: false,
    dueDate: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
    completedAt: null,
    order: 1,
    category: {
      id: mockCategoryId,
      name: 'Test Category',
      order: 1,
      tasks: [],
      isEditing: false,
      isFiltering: false,
    },
    user: 'user-123',
    labels: [],
    members: [],
  };

  const mockCategory: Category = {
    id: mockCategoryId,
    name: 'Test Category',
    order: 1,
    tasks: [],
    isEditing: false,
    isFiltering: false,
  };

  beforeEach(() => {
    // Create spy for SocketService
    const socketSpy = jasmine.createSpyObj('SocketService', [
      'emitTaskUpdate',
      'emitTaskReorder',
      'emitTaskAttachmentUpdate',
    ]);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [TaskService, { provide: SocketService, useValue: socketSpy }],
    });

    service = TestBed.inject(TaskService);
    httpMock = TestBed.inject(HttpTestingController);
    socketService = TestBed.inject(
      SocketService
    ) as jasmine.SpyObj<SocketService>;
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should get tasks for a board', () => {
    const mockTasks = [mockTask];

    service.getTasks(mockBoardId).subscribe((tasks) => {
      expect(tasks).toEqual(mockTasks);
    });

    const req = httpMock.expectOne(
      `${environment.baseUrl}/tasks/${mockBoardId}`
    );
    expect(req.request.method).toBe('GET');
    expect(req.request.withCredentials).toBeTrue();
    req.flush(mockTasks);
  });

  it('should handle empty labels and members when getting tasks', () => {
    const mockTaskWithoutLabels = {
      id: 'task-456',
      title: 'Task without labels',
      // No labels or members properties
    };

    service.getTasks(mockBoardId).subscribe((tasks) => {
      expect(tasks[0].labels).toEqual([]);
      expect(tasks[0].members).toEqual([]);
    });

    const req = httpMock.expectOne(
      `${environment.baseUrl}/tasks/${mockBoardId}`
    );
    req.flush([mockTaskWithoutLabels]);
  });

  it('should create a task', () => {
    const newTask: Task = {
      ...mockTask,
      id: undefined as any, // New task has no ID yet
    };

    const responseTask = { ...mockTask };

    service.createTask(newTask, mockCategory, mockBoardId).subscribe((task) => {
      expect(task).toEqual(responseTask);
    });

    // Spy on taskUpdatedSubject
    spyOn(service.taskUpdatedSubject, 'next');

    const req = httpMock.expectOne(`${environment.baseUrl}/tasks/`);
    expect(req.request.method).toBe('POST');
    expect(req.request.withCredentials).toBeTrue();
    expect(req.request.body).toEqual({
      title: newTask.title,
      description: newTask.description,
      dueDate: newTask.dueDate,
      categoryID: mockCategory.id,
    });

    req.flush(responseTask);

    // Verify subject emission
    expect(service.taskUpdatedSubject.next).toHaveBeenCalledWith({
      task: responseTask,
      action: 'create',
    });

    // Verify socket emission
    expect(socketService.emitTaskUpdate).toHaveBeenCalledWith({
      action: 'create',
      task: responseTask,
      board: mockBoardId,
    });
  });

  it('should update a task', () => {
    const updatedTask = { ...mockTask, title: 'Updated Title' };

    service.updateTask(updatedTask, mockBoardId).subscribe((task) => {
      expect(task).toEqual(updatedTask);
    });

    // Spy on taskUpdatedSubject
    spyOn(service.taskUpdatedSubject, 'next');

    const req = httpMock.expectOne(
      `${environment.baseUrl}/tasks/${mockTaskId}`
    );
    expect(req.request.method).toBe('PUT');
    expect(req.request.withCredentials).toBeTrue();
    expect(req.request.body).toEqual({
      title: updatedTask.title,
      description: updatedTask.description,
      dueDate: updatedTask.dueDate,
      completed: updatedTask.completed,
      labels: [],
      members: [],
    });

    req.flush(updatedTask);

    // Verify subject emission
    expect(service.taskUpdatedSubject.next).toHaveBeenCalledWith({
      task: updatedTask,
      action: 'update',
    });

    // Verify socket emission
    expect(socketService.emitTaskUpdate).toHaveBeenCalledWith({
      action: 'update',
      task: updatedTask,
      board: mockBoardId,
    });
  });

  it('should delete a task', () => {
    const deleteResponse = { success: true };

    service.deleteTask(mockTask, mockBoardId).subscribe((response) => {
      expect(response).toEqual(deleteResponse);
    });

    // Spy on taskUpdatedSubject
    spyOn(service.taskUpdatedSubject, 'next');

    const req = httpMock.expectOne(
      `${environment.baseUrl}/tasks/${mockTaskId}`
    );
    expect(req.request.method).toBe('DELETE');
    expect(req.request.withCredentials).toBeTrue();

    req.flush(deleteResponse);

    // Verify subject emission
    expect(service.taskUpdatedSubject.next).toHaveBeenCalledWith({
      task: mockTask,
      action: 'delete',
    });

    // Verify socket emission
    expect(socketService.emitTaskUpdate).toHaveBeenCalledWith({
      action: 'delete',
      task: mockTask,
      board: mockBoardId,
    });
  });

  it('should update task order', () => {
    const sourceCategory = 'category-123';
    const targetCategory = 'category-456';

    const orderResponse = {
      sourceTasks: [{ id: 'task-1', order: 0 }],
      targetTasks: [
        { id: 'task-2', order: 0 },
        { id: mockTaskId, order: 1 },
      ],
    };

    service
      .updateTaskOrder(mockTask, mockBoardId, sourceCategory, targetCategory)
      .subscribe((response) => {
        expect(response).toEqual(orderResponse);
      });

    const req = httpMock.expectOne(`${environment.baseUrl}/tasks/update-order`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.withCredentials).toBeTrue();
    expect(req.request.body).toEqual({
      taskId: mockTaskId,
      order: mockTask.order,
      sourceCategory: sourceCategory,
      targetCategory: targetCategory,
      boardId: mockBoardId,
    });

    req.flush(orderResponse);

    // Verify socket emission
    expect(socketService.emitTaskReorder).toHaveBeenCalledWith({
      boardId: mockBoardId,
      sourceCategory: sourceCategory,
      targetCategory: targetCategory,
      sourceTasks: orderResponse.sourceTasks,
      targetTasks: orderResponse.targetTasks,
    });
  });

  it('should update task completion status', () => {
    const completedTask = { ...mockTask, completed: true };

    service.updateTaskCompletion(completedTask).subscribe((task) => {
      expect(task).toEqual(completedTask);
    });

    const req = httpMock.expectOne(
      `${environment.baseUrl}/tasks/${mockTaskId}`
    );
    expect(req.request.method).toBe('PUT');
    expect(req.request.withCredentials).toBeTrue();
    expect(req.request.body).toEqual({
      title: completedTask.title,
      description: completedTask.description,
      dueDate: completedTask.dueDate,
      completed: completedTask.completed,
    });

    req.flush(completedTask);
  });

  it('should upload task attachment', () => {
    const mockFormData = new FormData();
    const mockResponse = {
      publicId: 'attachment-123',
      url: 'https://example.com/file.pdf',
    };

    service.uploadAttachment(mockTaskId, mockFormData).subscribe((event) => {
      if (event.type === HttpEventType.Response) {
        expect(event.body).toEqual(mockResponse);
      }
    });

    const req = httpMock.expectOne(
      `${environment.baseUrl}/tasks/${mockTaskId}/attachment`
    );
    expect(req.request.method).toBe('POST');
    expect(req.request.withCredentials).toBeTrue();

    req.flush(mockResponse, {
      headers: { 'content-type': 'application/json' },
      status: 200,
      statusText: 'OK',
    });
  });

  it('should delete task attachment', () => {
    const publicId = 'attachment-123';
    const deleteResponse = { success: true };

    service.deleteAttachment(mockTaskId, publicId).subscribe((response) => {
      expect(response).toEqual(deleteResponse);
    });

    const encodedPublicId = encodeURIComponent(publicId);
    const req = httpMock.expectOne(
      `${environment.baseUrl}/tasks/${mockTaskId}/attachment/${encodedPublicId}`
    );
    expect(req.request.method).toBe('DELETE');
    expect(req.request.withCredentials).toBeTrue();

    req.flush(deleteResponse);
  });

  it('should emit task attachment update', () => {
    const attachmentData = {
      taskId: mockTaskId,
      action: 'add',
      attachment: { publicId: 'attachment-123' },
    };

    service.emitTaskAttachmentUpdate(attachmentData);

    expect(socketService.emitTaskAttachmentUpdate).toHaveBeenCalledWith(
      attachmentData
    );
  });
});
