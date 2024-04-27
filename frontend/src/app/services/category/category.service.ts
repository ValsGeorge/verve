import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  constructor(private http: HttpClient) {}

  backUrl = 'http://localhost:8000/categories';

  getCategories() {
    const url = `${this.backUrl}/`;

    return this.http.get(url, { withCredentials: true });
  }

  createCategory(name: string) {
    const url = `${this.backUrl}/`;

    const body = {
      name: name,
    };

    return this.http.post(url, body, { withCredentials: true });
  }
}
