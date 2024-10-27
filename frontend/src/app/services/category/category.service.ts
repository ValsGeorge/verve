import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Category } from 'src/app/models/category.model';

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  constructor(private http: HttpClient) {}

  backUrl = 'http://localhost:8000/categories';

  getCategories(boardId: string) {
    const url = `${this.backUrl}/${boardId}`;

    return this.http.get(url, { withCredentials: true });
  }

  createCategory(name: string, boardId: string) {
    const url = `${this.backUrl}/`;

    const body = {
      name: name,
      board: boardId,
    };

    return this.http.post(url, body, { withCredentials: true });
  }

  updateCategory(category: Category) {
    const url = `${this.backUrl}/${category.id}/`;

    const body = {
      name: category.name,
    };

    return this.http.put(url, body, { withCredentials: true });
  }

  updateCategoryOrders(categories: Category[]) {
    const url = `${this.backUrl}/update-order`;

    const body = categories;

    return this.http.post(url, body, { withCredentials: true });
  }

  deleteCategory(category: Category) {
    const url = `${this.backUrl}/${category.id}/`;

    return this.http.delete(url, { withCredentials: true });
  }
}
