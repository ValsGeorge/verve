import { Component } from '@angular/core';
import { Room } from 'src/app/models/room.model';
import { RoomService } from 'src/app/services/room/room.service';
import { ToastService } from 'src/app/services/toast/toast.service';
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
    created_at: new Date(),
    updated_at: new Date(),
  };

  constructor(
    private roomService: RoomService,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    this.getRoom();
  }

  getRoom() {
    this.roomService
      .getRoom()
      .pipe()
      .subscribe({
        next: (res) => {
          console.log('Room: ', res);
          this.room = res as Room;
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
    this.roomService.createRoom(this.room.name).subscribe((res) => {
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
        created_at: new Date(),
        updated_at: new Date(),
      };
    });
  }
}
