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
  private messageUpdateSubject = new Subject<Message[]>();
  public messageUpdate$ = this.messageUpdateSubject.asObservable();

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private socketService: SocketService
  ) {
    this.socketService.connected$.subscribe((connected) => {
      if (connected) {
        this.fetchMessages();
      }
    });

    this.socketService.messages$.subscribe((message: any) => {
      if (message.action === 'delete') {
        this.messages = this.messages.filter((m) => m.id !== message.id);
        this.messageUpdateSubject.next([...this.messages]);
      } else {
        this.updateMessages(message);
      }
    });

    this.socketService.seenMessages$.subscribe((message: any) => {
      this.messages.forEach((m) => {
        if (m.id === message.id) {
          m.seenBy = message.seenBy;
        }
        console.log('Seen by: ', m.seenBy);
      });
      this.messageUpdateSubject.next([...this.messages]);
    });
  }

  fetchMessages() {
    const roomId = localStorage.getItem('roomId');

    this.http
      .get(`${this.baseUrl}/${roomId}`, { withCredentials: true })
      .subscribe({
        next: (res: any) => {
          this.messages = res;
          this.messages.sort((a, b) => +a.updatedAt - +b.updatedAt);
          this.messages.forEach((message) => {
            message.user.profilePicture = this.authService.getProfilePictureUrl(
              message.user.id
            );
          });
          console.log('Messages: ', this.messages);
          this.messageUpdateSubject.next([...this.messages]);
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  updateMessages(updatedMessage: any) {
    const existingIndex = this.messages.findIndex(
      (message) => message.id === updatedMessage.id
    );

    if (existingIndex !== -1) {
      this.messages.splice(existingIndex, 1, updatedMessage);
    } else {
      this.messages.push(updatedMessage);
      this.messages.sort((a, b) => +a.updatedAt - +b.updatedAt);
    }

    this.authService.getUserById(updatedMessage.user).subscribe(
      (response) => {
        updatedMessage.user = response;
      },
      (error) => {
        console.error('Error getting username:', error);
      }
    );
    this.messageUpdateSubject.next([...this.messages]);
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
