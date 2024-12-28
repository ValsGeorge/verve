import { Injectable } from '@angular/core';
import { AuthService } from '../auth/auth.service';
import { io, Socket } from 'socket.io-client';
import { User } from 'src/app/models/user.model';
import { filter, Subject, Subscription } from 'rxjs';
import { Message } from 'src/app/models/message.model';
import { OnDestroy } from '@angular/core';
@Injectable({
  providedIn: 'root',
})
export class SocketService implements OnDestroy {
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

  private seenMessageSubject = new Subject<Message>();
  seenMessage$ = this.seenMessageSubject.asObservable();

  private boardSubject = new Subject<any>();
  board$ = this.boardSubject.asObservable();

  private socketConnectionSubject = new Subject<boolean>();
  socketConnection$ = this.socketConnectionSubject.asObservable();

  private connectedUser: any = {};

  private authSubscription: Subscription | undefined;

  setupSocketConnection(): void {
    // Subscribe to accessToken$ and wait until a valid token is emitted
    this.authSubscription = this.authService.accessToken$
      .pipe(filter((token) => !!token)) // Only proceed if token is not null
      .subscribe((token) => {
        this.connectSocket(token!);
      });
  }

  connectSocket(token: string): void {
    this.socket = io(this.socketUrl, {
      withCredentials: true,
      auth: {
        token: token, // Pass the access token here
      },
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
      this.boardSubject.next(data);
    });

    this.socket.on('startTimer', (data: any) => {
      console.log('startTimer', data);
      this.boardSubject.next(data);
    });

    this.socket.on('pauseTimer', (data: any) => {
      console.log('pauseTimer', data);
      this.boardSubject.next(data);
    });
    this.socket.on('resetTimer', (data: any) => {
      console.log('resetTimer', data);
      this.boardSubject.next(data);
    });
    this.socket.on('receiveMessage', (data: any) => {
      console.log('receiveMessage', data);
      this.messagesSubject.next(data);
    });
    this.socket.on('markMessageAsSeen', (data: any) => {
      console.log('markMessageAsSeen', data);
      this.seenMessageSubject.next(data);
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from socket.io server');
    });
  }

  disconnectSocket(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = undefined;
      console.log('Socket disconnected');
    }
  }

  ngOnDestroy(): void {
    if (this.authSubscription) {
      this.authSubscription.unsubscribe();
    }
    this.disconnectSocket();
  }
}
