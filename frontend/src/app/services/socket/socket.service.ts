import { Injectable } from '@angular/core';
import { AuthService } from '../auth/auth.service';
import { io, Socket } from 'socket.io-client';
import { User } from 'src/app/models/user.model';
import { filter, Subject, Subscription, take } from 'rxjs';
import { Message } from 'src/app/models/message.model';
import { OnDestroy } from '@angular/core';
import { environment } from 'src/environments/environment';

// Add type for task reorder data
interface TaskReorderData {
  boardId: string;
  sourceCategory: string;
  targetCategory: string;
  sourceTasks: { id: string; order: number }[];
  targetTasks: { id: string; order: number }[];
}

@Injectable({
  providedIn: 'root',
})
export class SocketService implements OnDestroy {
  constructor(private authService: AuthService) {
    console.log(
      'Socket Service - Environment:',
      environment.production ? 'Production' : 'Development'
    );
    console.log('Socket Service - Connecting to:', environment.socketUrl);
    this.socket = io(environment.socketUrl, {
      withCredentials: true,
    });
  }

  socketUrl = environment.baseUrl;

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

  private taskUpdateSubject = new Subject<any>();
  taskUpdate$ = this.taskUpdateSubject.asObservable();

  private categoryUpdateSubject = new Subject<any>();
  categoryUpdate$ = this.categoryUpdateSubject.asObservable();

  private taskReorderSubject = new Subject<TaskReorderData>();
  taskReorder$ = this.taskReorderSubject.asObservable();

  private categoryReorderSubject = new Subject<any>();
  categoryReorder$ = this.categoryReorderSubject.asObservable();

  setupSocketConnection(): void {
    console.log(
      'Setting up socket connection with URL:',
      environment.socketUrl
    );
    // Unsubscribe from any existing subscription
    if (this.authSubscription) {
      this.authSubscription.unsubscribe();
    }

    // Disconnect existing socket if any
    if (this.socket) {
      console.log('Disconnecting existing socket');
      this.disconnectSocket();
    }

    // Subscribe to accessToken$ and wait until a valid token is emitted
    this.authSubscription = this.authService.accessToken$
      .pipe(
        filter((token) => !!token),
        // Take only the first emission to prevent multiple connections
        take(1)
      )
      .subscribe((token) => {
        console.log('token received, connecting socket');
        this.connectSocket(token!);
      });
  }

  connectSocket(token: string): void {
    try {
      if (this.socket?.connected) {
        console.log('Socket already connected');
        return;
      }

      this.socket = io(environment.socketUrl, {
        withCredentials: true,
        auth: {
          token: token,
        },
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
      });

      this.socket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
        this.socketConnectionSubject.next(false);
      });

      this.socket.on('connect', () => {
        try {
          console.log('Connected to socket.io server');
          if (this.socket) {
            this.connectedUser[this.authService.getUserId()] = this.socket.id;
          }
          this.connectedSubject.next(true);
          this.socketConnectionSubject.next(true);
        } catch (error) {
          console.error('Error in connect handler:', error);
        }
      });

      // Add error handling to other event listeners
      this.socket.on('error', (error) => {
        console.error('Socket error:', error);
      });

      this.socket.on('disconnect', (reason) => {
        console.log('Disconnected from socket.io server:', reason);
        this.socketConnectionSubject.next(false);
      });

      this.socket.on('receiveMessage', (data: any) => {
        console.log('receiveMessage', data);
        this.messagesSubject.next(data);
      });
      this.socket.on('updateSeenMessage', (data: any) => {
        console.log('updateSeenMessage received:', data);
        this.seenMessageSubject.next({
          id: data.messageId,
          content: '',
          createdAt: new Date(),
          updatedAt: new Date(),
          isEditing: false,
          seenBy: data.seenBy,
          user: data.userId,
          board: data.board,
        });
      });
      this.socket.on('updateBoardTimer', (data: any) => {
        console.log('updateBoardTimer received:', data);
        this.boardSubject.next(data);
      });
      this.socket.on('board', (data: any) => {
        console.log('Board event received:', data);
        this.boardSubject.next(data);
      });

      this.socket.on('taskUpdate', (data: any) => {
        console.log('taskUpdate received:', data);
        this.taskUpdateSubject.next(data);
      });

      this.socket.on('categoryUpdate', (data: any) => {
        console.log('categoryUpdate received:', data);
        this.categoryUpdateSubject.next(data);
      });

      this.socket.on('taskReorder', (data: TaskReorderData) => {
        console.log('Socket: Task reorder received:', data);
        if (data && data.sourceTasks && data.targetTasks) {
          this.taskReorderSubject.next(data);
        } else {
          console.error('Invalid task reorder data received:', data);
        }
      });

      this.socket.on('categoryReorder', (data: any) => {
        console.log('categoryReorder received:', data);
        this.categoryReorderSubject.next(data);
      });
    } catch (error) {
      console.error('Error setting up socket connection:', error);
      this.socketConnectionSubject.next(false);
    }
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

  markMessageAsSeen(messageId: string): void {
    if (this.socket?.connected) {
      console.log('Emitting markMessageAsSeen:', messageId);
      this.socket.emit('markMessageAsSeen', { messageId });
    }
  }

  emitTaskUpdate(data: any) {
    if (this.socket) {
      console.log('emitTaskUpdate:', data);
      this.socket.emit('taskUpdate', data);
    }
  }

  emitCategoryUpdate(data: any) {
    if (this.socket) {
      this.socket.emit('categoryUpdate', data);
    }
  }

  emitTaskReorder(data: TaskReorderData) {
    if (this.socket) {
      console.log('Socket: Emitting task reorder:', data);
      this.socket.emit('taskReorder', data);
    }
  }

  emitCategoryReorder(data: any) {
    if (this.socket) {
      console.log('emitCategoryReorder:', data);
      this.socket.emit('categoryReorder', data);
    }
  }
}
