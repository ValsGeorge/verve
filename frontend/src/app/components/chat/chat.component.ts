import {
  AfterViewChecked,
  Component,
  ElementRef,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import { AuthService } from 'src/app/services/auth/auth.service';
import { RoomService } from 'src/app/services/room/room.service';
import { SocketService } from 'src/app/services/socket/socket.service';
import { ToastService } from 'src/app/services/toast/toast.service';
import { Room } from 'src/app/models/room.model';
import { User } from 'src/app/models/user.model';
import { OnInit } from '@angular/core';
import { Message } from 'src/app/models/message.model';
import { MessagesService } from 'src/app/services/messages/messages.service';
import { FormBuilder, FormGroup } from '@angular/forms';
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
    createdAt: new Date(),
    updatedAt: new Date(),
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

  showOptionsForMessage: string | null = null;

  editMessageForm: FormGroup;

  @ViewChild('messageContainer') messageContainer!: ElementRef;

  constructor(
    private roomService: RoomService,
    private socketService: SocketService,
    private toastService: ToastService,
    private authService: AuthService,
    private messagesService: MessagesService,
    private formBuilder: FormBuilder
  ) {
    this.editMessageForm = this.formBuilder.group({
      editedContent: [''], // Add a form control for edited content
    });
  }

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
      console.log('User:', user);
    });
    this.authService.user$.subscribe((user) => {
      this.user = user;
      console.log('User2:', user);
    });

    // Listen for timer events
    this.socketService.room$.subscribe((data) => {
      console.log('Timer event:', data);
    });

    this.messagesService.messageUpdate$.subscribe((messages) => {
      this.messages = messages;
      setTimeout(() => {
        this.scrollToBottom();
      }, 100);
    });
  }
  @ViewChildren('messageItem')
  messageItems!: QueryList<ElementRef>;

  ngAfterViewInit() {
    this.messageItems.changes.subscribe((items) => {
      items.forEach((item: ElementRef, index: number) => {
        this.observeMessage(item, this.messages[index]); // Pass the actual message object
      });
    });
  }

  observeMessage(item: ElementRef, message: Message) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          this.markMessageAsSeen(message); // Pass the actual message object
        }
      });
    });
    observer.observe(item.nativeElement);
  }

  markMessageAsSeen(message: Message) {
    // Check if the message has a seenBy property
    // if (!message.seenBy) {
    //   message.seenBy = [];
    // }
    // // Check if the user has already seen the message
    // const userAlreadySeen = message.seenBy.some(
    //   (user) => user.id === this.user.id
    // );
    // if (!userAlreadySeen) {
    //   message.seenBy.push(this.user);
    // }
    this.messagesService.markMessageAsSeen(message);
  }

  shouldScroll = true;
  scrollEnabled = true;

  scrollToBottom(): void {
    try {
      // check if the scrool top is at the bottom, if not, don't scroll
      if (
        this.messageContainer.nativeElement.scrollHeight -
          this.messageContainer.nativeElement.scrollTop ===
        this.messageContainer.nativeElement.clientHeight
      ) {
        this.scrollEnabled = true;
      } else {
        this.scrollEnabled = false;
      }
      if (this.scrollEnabled || this.shouldScroll) {
        this.messageContainer.nativeElement.scrollTop =
          this.messageContainer.nativeElement.scrollHeight;
        this.shouldScroll = false;
      }
    } catch (err) {
      console.error('Failed to scroll', err);
    }
  }

  sendMessage() {
    if (this.msg) {
      this.messagesService.sendMessage(this.msg, this.room.id);
      this.msg = '';
    }
  }

  openChat() {
    this.chatVisible = true;
  }

  closeChat() {
    this.chatVisible = false;
  }

  showOptions(message: Message): void {
    const userId = this.authService.getUserId();
    if (message.user.id === userId) this.showOptionsForMessage = message.id;
  }

  hideOptions(): void {
    this.showOptionsForMessage = null;
  }

  handleEditClick(message: Message): void {
    this.startEditing(message);
  }

  startEditing(message: Message): void {
    message.isEditing = true;
    this.editMessageForm.setValue({
      editedContent: message.content,
    });
  }

  cancelEditing(message: Message): void {
    message.isEditing = false;
  }

  saveEditedMessage(message: Message): void {
    const editedContent = this.editMessageForm.value.editedContent;
    message.content = editedContent;
    this.messagesService.editMessage(message);
    message.isEditing = false;
  }

  deleteMessage(message: Message): void {
    this.messagesService.deleteMessage(message);
  }
}
