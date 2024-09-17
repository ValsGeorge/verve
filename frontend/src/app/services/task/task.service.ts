import { formatDate } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, Subject, map } from 'rxjs';
import { Category } from 'src/app/models/category.model';
import { Task } from 'src/app/models/task.model';

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  constructor(private http: HttpClient) {}

  backUrl = 'http://localhost:8000/tasks';

  private taskUpdatedSubject = new Subject<void>();
  taskUpdated$ = this.taskUpdatedSubject.asObservable();

  getTasks() {
    const url = `${this.backUrl}/`;

    return this.http.get(url, { withCredentials: true }).pipe(
      map((res: any) => {
        console.log('res: ', res);
        return res;
      })
    );
  }

  createTask(task: Task, category: Category): Observable<any> {
    const url = `${this.backUrl}/`;

    const body = {
      title: task.title,
      description: task.description,
      due_date: task.due_date,
      categoryID: category.id,
    };

    return this.http.post(url, body, { withCredentials: true }).pipe(
      map((res: any) => {
        console.log('res: ', res);
        this.taskUpdatedSubject.next();
        return res;
      })
    );
  }

  updateTask(task: Task): Observable<any> {
    const url = `${this.backUrl}/${task.id}`;

    const body = {
      title: task.title,
      description: task.description,
      due_date: task.due_date,
    };
    console.log('body: ', body);

    return this.http.put(url, body, { withCredentials: true }).pipe(
      map(
        (res: any) => {
          console.log('res: ', res);
          this.taskUpdatedSubject.next();
          return res;
        },
        (err: any) => {
          console.error('err: ', err);
        }
      )
    );
  }

  deleteTask(task: Task): Observable<any> {
    const url = `${this.backUrl}/${task.id}`;

    return this.http.delete(url, { withCredentials: true }).pipe(
      map((res: any) => {
        console.log('res: ', res);
        this.taskUpdatedSubject.next();
        return res;
      })
    );
  }

  updateTaskOrder(task: Task): Observable<any> {
    const url = `${this.backUrl}/update-order`;

    const body = {
      id: task.id,
      title: task.title,
      description: task.description,
      created_at: task.created_at,
      updated_at: task.updated_at,
      due_date: task.due_date,
      category: task.category,
      order: task.order,
      user: task.user,
    };

    return this.http.put(url, body, { withCredentials: true }).pipe(
      map((res: any) => {
        console.log('res: ', res);
        // this.taskUpdatedSubject.next();
        return res;
      })
    );
  }
}
