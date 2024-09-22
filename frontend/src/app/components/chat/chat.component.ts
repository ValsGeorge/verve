import { Component, Output } from '@angular/core';
import { AuthService } from 'src/app/services/auth/auth.service';
import { RoomService } from 'src/app/services/room/room.service';
import { SocketService } from 'src/app/services/socket/socket.service';
import { ToastService } from 'src/app/services/toast/toast.service';
import { Room } from 'src/app/models/room.model';
import { User } from 'src/app/models/user.model';
import { OnInit } from '@angular/core';
import { Message } from 'src/app/models/message.model';
import { MessagesService } from 'src/app/services/messages/messages.service';
@Component({
  selector: 'app-chat',
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.css'],
})
export class ChatComponent implements OnInit {
  room: Room = {
    id: '',
    name: '',
    code: '',
    host: '',
    members: [],
    created_at: new Date(),
    updated_at: new Date(),
  };

  user: User = {
    id: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    profilePicture: '',
  };

  isHost: boolean = false;

  messages: Message[] = [];

  msg: string = '';

  chatVisible: boolean = true;

  constructor(
    private roomService: RoomService,
    private socketService: SocketService,
    private toastService: ToastService,
    private authService: AuthService,
    private messagesService: MessagesService
  ) {}

  ngOnInit(): void {
    this.roomService
      .getRoom()
      .pipe()
      .subscribe({
        next: (res) => {
          const roomData = res as Room;
          this.room = res as Room;
          if (this.room.host === roomData.host) {
            this.isHost = true;
          }
        },
        error: (error) => {
          this.toastService.showToast(
            'error-toast',
            'Error',
            error.error.message
          );
        },
      });
    this.roomService.roomUpdated$.subscribe(() => {
      this.roomService.getRoom();
    });

    // Get user data
    this.authService.getUser().subscribe((user) => {
      this.user = user;
    });
    this.authService.user$.subscribe((user) => {
      this.user = user;
    });

    // Listen for timer events
    this.socketService.room$.subscribe((data) => {
      console.log(data);
    });

    this.socketService.messages$.subscribe((data: Message) => {
      console.log('data: ', data);
      this.messages.push(data);
    });
  }

  sendMessage() {
    if (this.msg) {
      console.log('sending message:', this.msg);
      console.log('this.room.id:', this.room.id);
      this.messagesService.sendMessage(this.msg, this.room.id);
    }
  }

  openChat() {
    this.chatVisible = true;
  }

  closeChat() {
    this.chatVisible = false;
  }
}
