import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../auth/auth.service';
import { SocketService } from '../socket/socket.service';
import { Subject } from 'rxjs';
import { Message } from 'src/app/models/message.model';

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

    this.socketService.messages$.subscribe((message) => {
      console.log('Received message:', message);

      this.updateMessages(message);
    });
  }

  fetchMessages() {
    const roomId = localStorage.getItem('roomId');
    console.log('fetching messages for room:', roomId);

    this.http
      .get(`${this.baseUrl}/${roomId}`, { withCredentials: true })
      .subscribe({
        next: (res) => {
          console.log(res);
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
      this.messages.sort((a, b) => +a.updated_at - +b.updated_at);
    }

    this.authService.getUserName(updatedMessage.user).subscribe(
      (response) => {
        updatedMessage.user = response;
        // updatedMessage.username = response.username;
        // updatedMessage.userProfilePicture =
        //   this.authService.getProfilePictureUrl(updatedMessage.user);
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
}
