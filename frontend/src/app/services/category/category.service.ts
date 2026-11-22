import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Category } from 'src/app/models/category.model';
import { SocketService } from '../socket/socket.service';
import { map } from 'rxjs/operators';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  constructor(
    private http: HttpClient,
    private socketService: SocketService,
  ) {}

  backUrl = `${environment.baseUrl}/categories`;

  getCategories(boardId: string) {
    const url = `${this.backUrl}/${boardId}`;

    return this.http.get<Category[]>(url, { withCredentials: true });
  }

  createCategory(name: string, boardId: string) {
    const url = `${this.backUrl}/`;

    const body = {
      name: name,
      board: boardId,
    };

    if (name.length === 0) {
      throw new Error('Category name cannot be empty');
    }

    return this.http.post(url, body, { withCredentials: true }).pipe(
      map((res: any) => {
        this.socketService.emitCategoryUpdate({
          action: 'create',
          category: res,
          board: boardId,
        });
        return res;
      }),
    );
  }

  updateCategory(category: Category, boardId: string) {
    const url = `${this.backUrl}/${category.id}/`;

    const body = {
      name: category.name,
    };

    return this.http.put(url, body, { withCredentials: true }).pipe(
      map((res: any) => {
        this.socketService.emitCategoryUpdate({
          action: 'update',
          category: {
            id: category.id,
            name: category.name,
          },
          board: boardId,
        });
        return res;
      }),
    );
  }

  /**
   * Re-indexes category order locally, then persists and broadcasts it.
   */
  reorderAndSave(categories: Category[], boardId: string) {
    categories.forEach((category, index) => (category.order = index));

    const url = `${this.backUrl}/update-order`;

    return this.http.post(url, categories, { withCredentials: true }).pipe(
      map((res: any) => {
        // data should contain the boardId and the categories, which contains the id and the order
        const data = {
          boardId: boardId,
          categories: categories.map((category) => ({
            id: category.id,
            order: category.order,
          })),
        };
        this.socketService.emitCategoryReorder(data);
        return res;
      }),
    );
  }

  deleteCategory(category: Category, boardId: string) {
    const url = `${this.backUrl}/${category.id}/`;

    return this.http.delete(url, { withCredentials: true }).pipe(
      map((res: any) => {
        this.socketService.emitCategoryUpdate({
          action: 'delete',
          category: category,
          board: boardId,
        });
        return res;
      }),
    );
  }
}
