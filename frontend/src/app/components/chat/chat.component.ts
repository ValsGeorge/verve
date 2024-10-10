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

  chatVisible: boolean = false;

  showOptionsForMessage: string | null = null;

  editMessageForm: FormGroup;

  unreadMessages: number = 0;
  lastSeenMessage: Message = {
    id: '',
    content: '',
    user: {
      id: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      profilePicture: '',
    },
    createdAt: new Date(),
    updatedAt: new Date(),
    isEditing: false,
    seenBy: [],
  };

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

    this.authService.user$.subscribe((user) => {
      this.user = user;
    });

    // Listen for timer events
    this.socketService.room$.subscribe((data) => {
      console.log('Timer event:', data);
    });

    // Get messages
    this.messagesService
      .fetchMessages()
      .then((messages) => {
        console.log('Fetched Messages:', messages);
        this.messages = messages;
        if (this.chatVisible) {
          this.scrollToBottom();
        }
        this.lastSeenMessage = this.messages[this.messages.length - 1];
      })
      .catch((err) => {
        console.error('Error fetching messages:', err);
      });

    if (this.chatVisible) {
      this.scrollToBottom();
    }

    // Subscribe to the message service
    this.messagesService.newMessage$.subscribe((message: Message) => {
      console.log('Messages2:', message);

      // Check if the chat is visible, if not, show a notification
      if (!this.chatVisible) {
        this.toastService.showToast(
          'info-toast',
          'New Message',
          'You have a new message'
        );
        this.unreadMessages += 1;
      } else {
        this.scrollToBottom();
        this.lastSeenMessage = message;
      }

      // Check if the chat is visible, if so, scroll to the bottom
      setTimeout(() => {
        if (this.chatVisible) this.scrollToBottom();
      }, 100);
    });

    // Subscribe to the message service
    this.messagesService.messageUpdate$.subscribe((message: Message) => {
      console.log('Message Updated:', message);
      const index = this.messages.findIndex((m) => m.id === message.id);
      if (index !== -1) {
        this.messages[index] = message;
      }
    });

    // Subscribe to the delete message service
    this.messagesService.deleteMessage$().subscribe((message: Message) => {
      console.log('Message Deleted:', message);
      this.messages = this.messages.filter((m) => m.id !== message.id);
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
    // Check if the message is already seen by the user
    if (message.seenBy == undefined) {
      // Manually mark the message as seen on the client side for now?
      // message.seenBy = [this.user];
      this.unreadMessages -= 1;
      this.messagesService.markMessageAsSeen(message);
    }
    if (message.seenBy != undefined) {
      if (!message.seenBy.find((user) => user.id === this.user.id)) {
        // Manually mark the message as seen on the client side for now?
        // message.seenBy.push(this.user);
        this.unreadMessages -= 1;
        this.messagesService.markMessageAsSeen(message);
      }
    }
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
