import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Board } from 'src/app/models/board.model';
import { User } from 'src/app/models/user.model';

@Component({
  selector: 'app-members',
  templateUrl: './members.component.html',
  styleUrls: ['./members.component.scss'],
})
export class MembersComponent implements OnInit {
  @Input() visible: boolean = false;
  @Input() position: { x: number; y: number } = { x: 0, y: 0 };
  @Input() board: Board = {
    id: '',
    name: '',
    description: '',
    code: '',
    order: 0,
    members: [],
    createdAt: new Date(),
    updatedAt: new Date(),
    owner: {
      id: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      profilePicture: '',
    },
  };
  @Output() close = new EventEmitter<void>();
  @Output() memberAdded = new EventEmitter<User>();

  members: User[] = [];

  constructor() {}

  closePopup() {
    this.close.emit();
  }

  ngOnInit(): void {
    this.members = this.board.members;
    console.log('members:', this.members);
  }

  addMember(member: User) {
    this.memberAdded.emit(member);
    this.closePopup();
  }
}
