import { Injectable } from '@angular/core';
import { AuthService } from '../auth/auth.service';
import { io, Socket } from 'socket.io-client';
import { User } from 'src/app/models/user.model';
import { Subject } from 'rxjs';
@Injectable({
  providedIn: 'root',
})
export class SocketService {
  constructor(private authService: AuthService) {}

  socketUrl = 'http://localhost:3000';

  socket: Socket | undefined;
  onlineUsers: User[] = [];

  private connectedSubject = new Subject<boolean>();
  connected$ = this.connectedSubject.asObservable();

  private connectedUser: any = {};

  setupSocketConnection(): void {
    console.log('Setting up socket connection');

    this.socket = io(this.socketUrl, {
      withCredentials: true,
    });

    this.socket.on('connect', () => {
      console.log('Connected to socket.io server');

      if (this.socket) {
        this.connectedUser[this.authService.getUserId()] = this.socket.id;
      }

      this.connectedSubject.next(true);
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from socket.io server');
    });
  }
}
