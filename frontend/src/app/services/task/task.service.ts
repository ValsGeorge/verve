import { formatDate } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, Subject, map } from 'rxjs';
import { Category } from 'src/app/models/category.model';
import { Task } from 'src/app/models/task.model';
import { SocketService } from '../socket/socket.service';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  constructor(private http: HttpClient, private socketService: SocketService) {}

  backUrl = `${environment.baseUrl}/tasks`;

  taskUpdatedSubject = new Subject<{
    task: Task;
    action: 'update' | 'create' | 'delete';
  }>();
  taskUpdated$ = this.taskUpdatedSubject.asObservable();

  getTasks(boardId: string) {
    const url = `${this.backUrl}/${boardId}`;

    return this.http.get(url, { withCredentials: true }).pipe(
      map((res: any) => {
        if (Array.isArray(res)) {
          return res.map((task) => ({
            ...task,
            labels: task.labels || [],
            members: task.members || [],
          }));
        }
        return res;
      })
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
        return res;
      })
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
        return res;
      })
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
        return res;
      })
    );
  }

  updateTaskOrder(
    task: Task,
    boardId: string,
    sourceCategory: string,
    targetCategory: string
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
        return res;
      })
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
        }
      )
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
      publicId
    )}`;
    return this.http.delete<any>(url, { withCredentials: true });
  }

  emitTaskAttachmentUpdate(data: any): void {
    this.socketService.emitTaskAttachmentUpdate(data);
  }
}
