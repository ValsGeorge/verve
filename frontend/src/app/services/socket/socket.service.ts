import { Injectable } from '@angular/core';
import { AuthService } from '../auth/auth.service';
import { io, Socket } from 'socket.io-client';
import { User } from 'src/app/models/user.model';
import { Subject } from 'rxjs';
import { Message } from 'src/app/models/message.model';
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

  private onlineUsersSubject = new Subject<User[]>();
  onlineUsers$ = this.onlineUsersSubject.asObservable();

  private messagesSubject = new Subject<Message>();
  messages$ = this.messagesSubject.asObservable();

  private seenMessagesSubject = new Subject<Message>();
  seenMessages$ = this.seenMessagesSubject.asObservable();

  private roomSubject = new Subject<any>();
  room$ = this.roomSubject.asObservable();

  private socketConnectionSubject = new Subject<boolean>();
  socketConnection$ = this.socketConnectionSubject.asObservable();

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
      this.socketConnectionSubject.next(true);
    });

    this.socket.on('getTimer', (data: any) => {
      console.log('socket getTimer', data);
      this.roomSubject.next(data);
    });

    this.socket.on('startTimer', (data: any) => {
      console.log('startTimer', data);
      this.roomSubject.next(data);
    });

    this.socket.on('pauseTimer', (data: any) => {
      console.log('pauseTimer', data);
      this.roomSubject.next(data);
    });
    this.socket.on('resetTimer', (data: any) => {
      console.log('resetTimer', data);
      this.roomSubject.next(data);
    });
    this.socket.on('receiveMessage', (data: any) => {
      console.log('receiveMessage', data);
      this.messagesSubject.next(data);
    });
    this.socket.on('markMessageAsSeen', (data: any) => {
      console.log('markMessageAsSeen', data);
      this.seenMessagesSubject.next(data);
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from socket.io server');
    });
  }
}
