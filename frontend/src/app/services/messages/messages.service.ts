import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../auth/auth.service';
import { SocketService } from '../socket/socket.service';
import { Subject } from 'rxjs';
import { Message } from 'src/app/models/message.model';
import { User } from 'src/app/models/user.model';

@Injectable({
  providedIn: 'root',
})
export class MessagesService {
  baseUrl = 'http://localhost:8000/messages';

  private messages: Message[] = [];

  private newMessageSubject = new Subject<Message>();
  public newMessage$ = this.newMessageSubject.asObservable();

  private updateMessageSubject = new Subject<Message>();
  public messageUpdate$ = this.updateMessageSubject.asObservable();

  private messagesUpdateSubject = new Subject<Message[]>();
  public messagesUpdate$ = this.messagesUpdateSubject.asObservable();

  private deleteMessageSubject = new Subject<Message>();
  public deleteMessage$ = this.deleteMessageSubject.asObservable();

  private seenMessageSubject = new Subject<Message>();
  public seenMessage$ = this.seenMessageSubject.asObservable();

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private socketService: SocketService
  ) {
    // Listen for message events from Socket.IO
    this.socketService.messages$.subscribe((message: any) => {
      if (message.action === 'delete') {
        this.messages = this.messages.filter((m) => m.id !== message.id);
        this.deleteMessageSubject.next(message.id);
      } else {
        this.processIncomingMessage(message);
      }
    });

    // Listen for seen message events
    this.socketService.seenMessage$.subscribe((message: any) => {
      const msg = this.messages.find((m) => m.id === message.id);
      if (msg) {
        msg.seenBy = message.seenBy;
        this.seenMessageSubject.next(msg);
      }
    });
  }

  fetchMessages(skip: number): Promise<Message[]> {
    const roomId = localStorage.getItem('roomId')!;

    return this.http
      .get<Message[]>(`${this.baseUrl}/${roomId}/${skip}`, {
        withCredentials: true,
      })
      .toPromise()
      .then((res) => {
        if (res) {
          this.messages = res.sort((a, b) => +a.updatedAt - +b.updatedAt);
          console.log('Messages11:', this.messages);
        }
        return this.messages;
      })
      .catch((err) => {
        console.error(err);
        throw err;
      });
  }

  // Process incoming messages
  private processIncomingMessage(updatedMessage: Message) {
    const existingIndex = this.messages.findIndex(
      (message) => message.id === updatedMessage.id
    );

    if (existingIndex !== -1) {
      this.messages[existingIndex] = updatedMessage;
      this.updateMessageSubject.next(updatedMessage);
    } else {
      this.messages.push(updatedMessage);
      this.newMessageSubject.next(updatedMessage);
    }
  }

  sendMessage(content: string, roomId: string): void {
    if (this.socketService.socket) {
      this.authService.getUser().subscribe(
        (response) => {},
        (error) => {
          console.error('Error getting username:', error);
        }
      );

      this.socketService.socket.emit(
        'sendMessage',
        { content, roomId },
        (response: any) => {
          if (!response.success) {
            console.error('Failed to send message');
          }
        }
      );
    }
  }

  editMessage(message: Message): void {
    if (this.socketService.socket) {
      this.socketService.socket.emit(
        'editMessage',
        message,
        (response: any) => {
          if (!response.success) {
            console.error('Failed to edit message');
          }
        }
      );
    }
  }

  deleteMessage(message: Message): void {
    if (this.socketService.socket) {
      this.socketService.socket.emit(
        'deleteMessage',
        message.id,
        (response: any) => {
          if (!response.success) {
            console.error('Failed to delete message');
          }
        }
      );
    }
  }

  markMessageAsSeen(message: Message): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.socketService.socket) {
        this.socketService.socket.emit(
          'markMessageAsSeen',
          message.id,
          (response: any) => {
            if (response.success) {
              resolve();
            } else {
              console.error('Failed to mark message as seen');
              reject(response.message);
            }
          }
        );
      } else {
        reject('Socket not connected');
      }
    });
  }
}
