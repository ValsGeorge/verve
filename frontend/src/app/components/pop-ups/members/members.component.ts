import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  HostListener,
  ChangeDetectionStrategy,
} from '@angular/core';
import { Board } from 'src/app/models/board.model';
import { Task } from 'src/app/models/task.model';
import { User } from 'src/app/models/user.model';

@Component({
  selector: 'app-members',
  templateUrl: './members.component.html',
  styleUrls: ['./members.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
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

  @Input() task: Task = {
    id: '',
    title: '',
    description: '',
    createdAt: new Date(),
    updatedAt: new Date(),
    completedAt: null,
    dueDate: null,
    order: 0,
    user: '',
    completed: false,
    category: {
      id: '',
      name: '',
      tasks: [],
      order: 0,
      isEditing: false,
      isFiltering: false,
    },
    labels: [],
    members: [],
    time_spent: 0,
  };
  @Output() close = new EventEmitter<void>();
  @Output() memberAdded = new EventEmitter<User>();
  @Output() memberRemoved = new EventEmitter<User>();

  members: User[] = [];
  existingMembers: User[] = [];

  constructor() {}

  closePopup() {
    this.close.emit();
  }

  ngOnInit(): void {
    this.members = this.board.members;
    this.existingMembers = this.task.members ? [...this.task.members] : [];
  }

  toggleMember(member: User) {
    if (this.isMemberExisting(member)) {
      this.removeMember(member);
    } else {
      this.addMember(member);
    }
  }

  addMember(member: User) {
    this.existingMembers.push(member);
    this.memberAdded.emit(member);
  }

  removeMember(member: User) {
    this.existingMembers = this.existingMembers.filter(
      (m) => m.id !== member.id
    );
    this.memberRemoved.emit(member);
  }

  isMemberExisting(member: User): boolean {
    return this.existingMembers.some((existing) => existing.id === member.id);
  }

  getAvailableMembers(): User[] {
    return this.members.filter((member) => !this.isMemberExisting(member));
  }

  @HostListener('document:mousedown', ['$event'])
  handleClickOutside(event: Event) {
    if (!this.visible) return;

    const target = event.target as HTMLElement;
    const membersPopup = target.closest('.members-popup');
    const membersTrigger = target.closest('.members-trigger');

    // Close if click is outside members popup and not on the trigger
    if (!membersPopup && !membersTrigger) {
      event.stopPropagation();
      this.closePopup();
    }
  }
}
