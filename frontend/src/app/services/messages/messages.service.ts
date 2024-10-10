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
  private messageUpdateSubject = new Subject<Message>();
  public messageUpdate$ = this.messageUpdateSubject.asObservable();

  private messagesUpdateSubject = new Subject<Message[]>();
  public messagesUpdate$ = this.messagesUpdateSubject.asObservable;

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private socketService: SocketService
  ) {
    this.socketService.messages$.subscribe((message: any) => {
      if (message.action === 'delete') {
        this.messages = this.messages.filter((m) => m.id !== message.id);
        this.messagesUpdateSubject.next(this.messages);
      } else {
        this.updateMessages(message);
      }
    });

    this.socketService.seenMessage$.subscribe((message: any) => {
      this.messages.forEach((m) => {
        if (m.id === message.id) {
          m.seenBy = message.seenBy;
        }
      });
      this.updateMessages(message);
    });
  }

  fetchMessages(): Promise<Message[]> {
    const roomId = localStorage.getItem('roomId');

    return new Promise((resolve, reject) => {
      this.http
        .get(`${this.baseUrl}/${roomId}`, { withCredentials: true })
        .subscribe({
          next: (res: any) => {
            this.messages = res;
            this.messages.sort((a, b) => +a.updatedAt - +b.updatedAt);
            console.log('Messages:', this.messages);
            resolve(this.messages); // Resolving with the messages after sorting
          },
          error: (err) => {
            console.log(err);
            reject(err); // Reject the promise in case of an error
          },
        });
    });
  }

  updateMessages(updatedMessage: any) {
    const existingIndex = this.messages.findIndex(
      (message) => message.id === updatedMessage.id
    );

    console.log('Updating message:', updatedMessage);
    if (existingIndex !== -1) {
      console.log('Message already exists, updating');
      this.messages.splice(existingIndex, 1, updatedMessage);
      console.log('Messages:', this.messages);
    } else {
      console.log('Message does not exist, adding');
      this.messages.push(updatedMessage);
      this.messages.sort((a, b) => +a.updatedAt - +b.updatedAt);
    }

    this.messagesUpdateSubject.next(this.messages);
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

  markMessageAsSeen(message: Message): void {
    if (this.socketService.socket) {
      this.socketService.socket.emit(
        'markMessageAsSeen',
        message.id,
        (response: any) => {
          if (!response.success) {
            console.error('Failed to mark message as seen');
          }
        }
      );
    }
  }
}
