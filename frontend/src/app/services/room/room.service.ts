import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AuthService } from '../auth/auth.service';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class RoomService {
  constructor(private http: HttpClient, private authService: AuthService) {}

  roomUpdatedSubject = new Subject<void>();
  roomUpdated$ = this.roomUpdatedSubject.asObservable();

  url = 'http://localhost:8000/rooms';

  getRooms() {
    const url = `${this.url}/`;

    return this.http.get(url, { withCredentials: true });
  }

  getRoom() {
    const id = this.authService.getUserId();
    console.log('id', id);
    const url = `${this.url}/user/${id}`;

    // write the room id to web storage
    localStorage.setItem('roomId', id);

    return this.http.get(url, { withCredentials: true });
  }

  createRoom(name: string) {
    const url = `${this.url}/`;

    const body = {
      name: name,
    };

    return this.http.post(url, body, { withCredentials: true });
  }

  joinRoom(code: string) {
    const url = `${this.url}/join`;

    const body = {
      code: code,
    };

    return this.http.post(url, body, { withCredentials: true });
  }

  getRoomCode(id: string) {
    const url = `${this.url}/${id}`;

    return this.http.get(url, { withCredentials: true });
  }

  leaveRoom() {
    const url = `${this.url}/leave`;

    return this.http.post(url, {}, { withCredentials: true });
  }
}
