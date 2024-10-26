import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class BoardService {
  constructor(private http: HttpClient) {}

  url = `${environment.baseUrl}/boards`;

  getBoards() {
    const url = `${this.url}/`;

    return this.http.get(url, { withCredentials: true });
  }

  createBoard(data: any) {
    const url = `${this.url}/`;

    const body = {
      name: data.name,
      description: data.description,
    };

    return this.http.post(url, body, { withCredentials: true });
  }
}
