import { formatDate } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, Subject, map } from 'rxjs';
import { Category } from 'src/app/models/category.model';
import { Task } from 'src/app/models/task.model';
import { SocketService } from '../socket/socket.service';

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  constructor(private http: HttpClient, private socketService: SocketService) {}

  backUrl = 'http://localhost:8000/tasks';

  private taskUpdatedSubject = new Subject<void>();
  taskUpdated$ = this.taskUpdatedSubject.asObservable();

  getTasks(boardId: string) {
    const url = `${this.backUrl}/${boardId}`;

    return this.http.get(url, { withCredentials: true }).pipe(
      map((res: any) => {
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
        this.taskUpdatedSubject.next();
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
    };

    console.log('updateTask:', body);

    return this.http.put(url, body, { withCredentials: true }).pipe(
      map((res: any) => {
        this.taskUpdatedSubject.next();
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
        this.taskUpdatedSubject.next();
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

    console.log(
      'updateTaskOrder:',
      task,
      boardId,
      sourceCategory,
      targetCategory
    );

    const body = {
      id: task.id,
      title: task.title,
      description: task.description,
      dueDate: task.dueDate,
      category: task.category,
      order: task.order,
      user: task.user,
    };

    return this.http.put(url, body, { withCredentials: true }).pipe(
      map((res: any) => {
        // this.socketService.emitTaskReorder({
        //   boardId: boardId,
        //   sourceCategory: sourceCategory,
        //   targetCategory: targetCategory,
        //   tasks: res,
        // });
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
}
