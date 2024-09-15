import { Component, Output } from '@angular/core';
import { AuthService } from 'src/app/services/auth/auth.service';
import { RoomService } from 'src/app/services/room/room.service';
import { SocketService } from 'src/app/services/socket/socket.service';
import { ToastService } from 'src/app/services/toast/toast.service';
import { Room } from 'src/app/models/room.model';
import { User } from 'src/app/models/user.model';
import { OnInit } from '@angular/core';
import { Message } from 'src/app/models/message.model';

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

  chatVisible: boolean = true;

  constructor(
    private roomService: RoomService,
    private socketService: SocketService,
    private toastService: ToastService,
    private authService: AuthService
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
    this.getMessages();
  }

  getMessages() {
    // dummy data
    this.messages = [
      {
        id: '1',
        user: 'user1',
        content: 'Hello',
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: '2',
        user: 'user2',
        content: 'Hi',
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: '3',
        user: 'user3',
        content: 'Hey',
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: '4',
        user: 'user4',
        content: 'Hola',
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: '1',
        user: 'user1',
        content: 'Hello',
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: '2',
        user: 'user2',
        content: 'Hi',
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: '3',
        user: 'user3',
        content: 'Hey',
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: '4',
        user: 'user4',
        content: 'Hola',
        created_at: new Date(),
        updated_at: new Date(),
      },
    ];
  }

  openChat() {
    this.chatVisible = true;
  }

  closeChat() {
    this.chatVisible = false;
  }
}
