import { formatDate } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject, map } from 'rxjs';
import { startWith, switchMap } from 'rxjs/operators';
import { Category } from 'src/app/models/category.model';
import { Task } from 'src/app/models/task.model';
import { SocketService } from '../socket/socket.service';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  constructor(
    private http: HttpClient,
    private socketService: SocketService,
  ) {}

  backUrl = `${environment.baseUrl}/tasks`;

  taskUpdatedSubject = new Subject<{
    task: Task;
    action: 'update' | 'create' | 'delete';
  }>();
  taskUpdated$ = this.taskUpdatedSubject.asObservable();

  tasksCache = new BehaviorSubject<{ [boardId: string]: Task[] }>({});
  tasksCache$ = this.tasksCache.asObservable();

  /**
   * Returns tasks for a board: from cache if available, otherwise fetches and then streams cache updates.
   */
  getTasksForBoard$(boardId: string): Observable<Task[]> {
    const cacheUpdates$ = this.tasksCache$.pipe(
      map((cache) => cache[boardId] || []),
    );
    const cached = this.tasksCache.value[boardId];
    if (cached !== undefined) {
      return cacheUpdates$.pipe(startWith(cached));
    }
    return this.getTasks(boardId).pipe(
      switchMap((tasks) => {
        const list = Array.isArray(tasks) ? tasks : [];
        return cacheUpdates$.pipe(startWith(list));
      }),
    );
  }

  getTasks(boardId: string) {
    const url = `${this.backUrl}/${boardId}`;

    return this.http.get(url, { withCredentials: true }).pipe(
      map((res: any) => {
        const tasks = Array.isArray(res)
          ? res.map((task: any) => ({
              ...task,
              labels: task.labels || [],
              members: task.members || [],
            }))
          : res;
        this.tasksCache.next({
          ...this.tasksCache.value,
          [boardId]: Array.isArray(tasks) ? tasks : [],
        });
        return tasks;
      }),
    );
  }

  createTask(task: Task, category: Category, boardId: string): Observable<any> {
    const url = `${this.backUrl}/`;

    const body = {
      title: task.title,
      description: task.description || null,
      dueDate: task.dueDate,
      categoryID: category.id,
    };

    return this.http.post(url, body, { withCredentials: true }).pipe(
      map((res: any) => {
        this.taskUpdatedSubject.next({ task: res, action: 'create' });
        this.socketService.emitTaskUpdate({
          action: 'create',
          task: res,
          board: boardId,
        });
        this.tasksCache.next({
          ...this.tasksCache.value,
          [boardId]: [...(this.tasksCache.value[boardId] || []), res],
        });
        return res;
      }),
    );
  }

  updateTask(task: Task, boardId: string): Observable<any> {
    const url = `${this.backUrl}/${task.id}`;

    const body = {
      title: task.title,
      description: task.description,
      dueDate: task.dueDate,
      completed: task.completed,
      labels: task.labels.map((label) => label.id),
      members: task.members?.map((member) => member.id) || [],
    };

    return this.http.put(url, body, { withCredentials: true }).pipe(
      map((res: any) => {
        this.taskUpdatedSubject.next({ task: res, action: 'update' });
        this.socketService.emitTaskUpdate({
          action: 'update',
          task: res,
          board: boardId,
        });
        const current = this.tasksCache.value[boardId] || [];
        this.tasksCache.next({
          ...this.tasksCache.value,
          [boardId]: current.map((task) => (task.id === res.id ? res : task)),
        });
        return res;
      }),
    );
  }

  deleteTask(task: Task, boardId: string): Observable<any> {
    const url = `${this.backUrl}/${task.id}`;

    return this.http.delete(url, { withCredentials: true }).pipe(
      map((res: any) => {
        this.taskUpdatedSubject.next({ task: task, action: 'delete' });
        this.socketService.emitTaskUpdate({
          action: 'delete',
          task: task,
          board: boardId,
        });
        this.tasksCache.next({
          ...this.tasksCache.value,
          [boardId]: (this.tasksCache.value[boardId] || []).filter(
            (t) => t.id !== task.id,
          ),
        });
        return res;
      }),
    );
  }

  updateTaskOrder(
    task: Task,
    boardId: string,
    sourceCategory: string,
    targetCategory: string,
  ): Observable<any> {
    const url = `${this.backUrl}/update-order`;

    const body = {
      taskId: task.id,
      order: task.order,
      sourceCategory: sourceCategory,
      targetCategory: targetCategory,
      boardId: boardId,
    };

    return this.http.put(url, body, { withCredentials: true }).pipe(
      map((res: any) => {
        this.socketService.emitTaskReorder({
          boardId: boardId,
          sourceCategory: sourceCategory,
          targetCategory: targetCategory,
          sourceTasks: res.sourceTasks,
          targetTasks: res.targetTasks,
        });
        // API returns minimal task data (id, order); invalidate cache so next getTasks refetches full data
        const { [boardId]: _, ...rest } = this.tasksCache.value;
        this.tasksCache.next(rest);
        return res;
      }),
    );
  }

  updateTaskCompletion(task: Task): Observable<any> {
    const url = `${this.backUrl}/${task.id}`;

    const body = {
      title: task.title,
      description: task.description,
      dueDate: task.dueDate,
      completed: task.completed,
    };

    return this.http.put(url, body, { withCredentials: true }).pipe(
      map(
        (res: any) => {
          return res;
        },
        (err: any) => {
          console.error('err: ', err);
        },
      ),
    );
  }

  uploadAttachment(taskId: string, formData: FormData): Observable<any> {
    const url = `${this.backUrl}/${taskId}/attachment`;
    return this.http.post<any>(url, formData, {
      withCredentials: true,
      reportProgress: true,
      observe: 'events',
    });
  }

  deleteAttachment(taskId: string, publicId: string): Observable<any> {
    const url = `${this.backUrl}/${taskId}/attachment/${encodeURIComponent(
      publicId,
    )}`;
    return this.http.delete<any>(url, { withCredentials: true });
  }

  emitTaskAttachmentUpdate(data: any): void {
    this.socketService.emitTaskAttachmentUpdate(data);
  }
}
