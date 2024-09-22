import { Component } from '@angular/core';
import { Room } from 'src/app/models/room.model';
import { RoomService } from 'src/app/services/room/room.service';
import { ToastService } from 'src/app/services/toast/toast.service';
import { AuthService } from 'src/app/services/auth/auth.service';
import { User } from 'src/app/models/user.model';
@Component({
  selector: 'app-room',
  templateUrl: './room.component.html',
  styleUrls: ['./room.component.css'],
})
export class RoomComponent {
  room: Room = {
    id: '',
    name: '',
    code: '',
    host: '',
    members: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  roomName: string = '';

  constructor(
    private roomService: RoomService,
    private toastService: ToastService,
    private authService: AuthService
  ) {}

  user: User = {
    id: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    profilePicture: '',
  };

  ngOnInit() {
    this.getRoom();
    this.getUser();
    this.authService.user$.subscribe((user) => {
      this.user;
    });
  }

  getUser() {
    this.authService.getUser().subscribe((user) => {
      this.user = user;
    });
  }

  getRoom() {
    this.roomService
      .getRoom()
      .pipe()
      .subscribe({
        next: (res) => {
          console.log('Room: ', res);
          this.room = res as Room;

          // write room id to local storage
          localStorage.setItem('roomId', this.room.id);
        },
        error: (error) => {
          this.toastService.showToast(
            'error-toast',
            'Error',
            error.error.message
          );
        },
      });
  }

  joinRoom() {
    this.roomService.joinRoom(this.room.code).subscribe((res) => {
      console.log('Room joined: ', res);
      this.getRoom();
    });
  }
  createRoom() {
    this.roomService.createRoom(this.roomName).subscribe((res) => {
      console.log('Room created: ', res);
    });
  }
  getRoomCode() {
    console.log(this.room.code);
    // copy to clipboard
    navigator.clipboard.writeText(this.room.code).then(
      () => {
        this.toastService.showToast(
          'success-toast',
          'Success',
          'Room code copied to clipboard'
        );
      },
      (err) => {
        this.toastService.showToast(
          'error-toast',
          'Error',
          'Error copying room code to clipboard'
        );
      }
    );
  }
  leaveRoom() {
    this.roomService.leaveRoom().subscribe((res) => {
      console.log('Room left: ', res);
      // reset this.room
      this.room = {
        id: '',
        name: '',
        code: '',
        host: '',
        members: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    });
  }
}
