import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  QueryList,
  ViewChild,
  ViewChildren,
  Output,
  EventEmitter,
  Input,
} from '@angular/core';
import { AuthService } from 'src/app/services/auth/auth.service';
import { SocketService } from 'src/app/services/socket/socket.service';
import { ToastService } from 'src/app/services/toast/toast.service';
import { Board } from 'src/app/models/board.model';
import { User } from 'src/app/models/user.model';
import { OnInit } from '@angular/core';
import { Message } from 'src/app/models/message.model';
import { MessagesService } from 'src/app/services/messages/messages.service';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { BoardService } from 'src/app/services/board.service';

@Component({
  selector: 'app-chat',
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.css'],
})
export class ChatComponent implements OnInit, AfterViewInit, OnDestroy {
  board: Board = {
    id: '',
    name: '',
    description: '',
    owner: {
      id: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      profilePicture: '',
    },
    code: '',
    order: 0,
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
    board: '',
  };

  private skip: number = 0;
  private noMoreMessages: boolean = false;

  private intersectionObserver!: IntersectionObserver;
  private seenMessages: Set<string> = new Set<string>();

  @ViewChild('messageContainer') messageContainer!: ElementRef;

  @Output() chatClosed = new EventEmitter<void>();
  @Input() boardId: string = '';

  constructor(
    private socketService: SocketService,
    private toastService: ToastService,
    private authService: AuthService,
    private messagesService: MessagesService,
    private formBuilder: FormBuilder,
    private route: ActivatedRoute,
    private boardService: BoardService
  ) {
    this.editMessageForm = this.formBuilder.group({
      editedContent: [''],
    });
  }

  ngOnInit(): void {
    // Get user data
    this.authService.user$.subscribe((user) => {
      this.user = user;
    });

    // Get current board ID
    const boardId = this.route.snapshot.params['boardId'];

    // Subscribe to unread counts for this board
    this.boardService.unreadMessages$.subscribe((counts) => {
      this.unreadMessages = counts[boardId] || 0;
    });

    // Get messages
    this.messagesService
      .fetchMessages(boardId, this.skip)
      .then((messages) => {
        this.messages = messages;
        if (this.chatVisible) {
          this.scrollToBottom();
          // Reset unread count when chat is opened
          this.boardService.resetUnreadCount(boardId);
        }
      })
      .catch((err) => {
        console.error('Error fetching messages:', err);
      });

    // Listen for new messages
    this.socketService.messages$.subscribe((message) => {
      if (message?.board === boardId && !this.chatVisible) {
        this.boardService.incrementUnreadCount(boardId);
      }
    });

    // Listen for timer events
    this.socketService.board$.subscribe((data) => {
      console.log('Timer event:', data);
    });

    // Subscribe to the message service
    this.messagesService.newMessage$.subscribe((message: Message) => {
      // Check if the chat is visible, if not, show a notification
      if (!this.chatVisible) {
        this.unreadMessages += 1;
      } else {
        // Check if user is at the bottom of the chat, if so, scroll to the new message
        const container = this.messageContainer.nativeElement;
        const isAtBottom =
          container.scrollHeight -
            container.scrollTop -
            container.clientHeight <
          200; // If the user is within 200px of the bottom, consider it as "at the bottom"
        // 200px is about the height of 2 messages
        if (isAtBottom) {
          setTimeout(() => {
            this.scrollToBottom();
          }, 10);
          this.lastSeenMessage = message;
        } else {
          this.unreadMessages += 1;
        }
      }
    });

    // Subscribe to the message service
    this.messagesService.messageUpdate$.subscribe((message: Message) => {
      const index = this.messages.findIndex((m) => m.id === message.id);
      if (index !== -1) {
        this.messages[index] = message;
      }
    });

    // Subscribe to the delete message service
    this.messagesService.deleteMessage$.subscribe((message: Message) => {
      this.messages = this.messages.filter((m) => m.id !== message.id);
    });
    this.intersectionObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const messageId = entry.target.getAttribute('data-message-id');
            const message = this.messages.find((m) => m.id === messageId);
            if (message) {
              this.markMessageAsSeen(message);
              observer.unobserve(entry.target); // Stop observing after marking as seen
            }
          }
        });
      },
      {
        threshold: 0.5, // Adjust based on when you consider a message as "seen"
      }
    );

    // Subscribe to seen message updates
    this.socketService.seenMessage$.subscribe((data: any) => {
      const messageToUpdate = this.messages.find(
        (m) => m.id === data.messageId
      );
      if (messageToUpdate) {
        messageToUpdate.seenBy = data.seenBy;
      }
    });
  }
  @ViewChildren('messageItem')
  messageItems!: QueryList<ElementRef>;

  ngAfterViewInit() {
    this.messageItems.forEach((item: ElementRef) => {
      this.intersectionObserver.observe(item.nativeElement);
    });

    // Observe new messages as they are added
    this.messageItems.changes.subscribe((items) => {
      items.forEach((item: ElementRef) => {
        this.intersectionObserver.observe(item.nativeElement);
      });
    });
  }
  ngOnDestroy(): void {
    if (this.intersectionObserver) {
      this.intersectionObserver.disconnect();
    }
  }

  onScroll(): void {
    const scrollTop = this.messageContainer.nativeElement.scrollTop;
    if (scrollTop === 0 && !this.noMoreMessages) {
      this.messagesService
        .fetchMessages(this.route.snapshot.params['boardId'], this.skip + 50)
        .then((messages) => {
          if (messages.length > 0) {
            this.skip += 50;
            this.messages = messages.concat(this.messages);

            // Calculate the new scroll position
            const currentScrollHeight =
              this.messageContainer.nativeElement.scrollHeight;
            setTimeout(() => {
              const newScrollHeight =
                this.messageContainer.nativeElement.scrollHeight;
              const scrollDifference = newScrollHeight - currentScrollHeight;
              this.messageContainer.nativeElement.scrollTop = scrollDifference;
            }, 0);

            // Check if there are no more messages
            if (messages.length < 50) {
              this.noMoreMessages = true;
            }
          }
        });
    }
  }

  observeMessage(item: ElementRef, message: Message) {
    const observer = new IntersectionObserver(
      (entries, observerInstance) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            this.markMessageAsSeen(message);
            observerInstance.unobserve(entry.target); // Stop observing this message
          }
        });
      },
      {
        threshold: 0.5, // Adjust threshold as needed
      }
    );
    observer.observe(item.nativeElement);
  }

  markMessageAsSeen(message: Message) {
    // Check if message already marked as seen
    if (
      this.seenMessages.has(message.id) ||
      message.seenBy?.some((user) => user.id === this.user.id)
    ) {
      return;
    }

    this.seenMessages.add(message.id);
    this.unreadMessages = Math.max(this.unreadMessages - 1, 0);

    // Use socket service directly
    this.socketService.markMessageAsSeen(message.id);
  }

  shouldScroll = true;
  scrollEnabled = true;
  @ViewChild('scrollAnchor') private scrollAnchor!: ElementRef;

  scrollToBottom(
    behavior: string = 'instant',
    block: string = 'end',
    inline: string = 'end'
  ): void {
    try {
      // Scroll using an anchor element
      this.scrollAnchor.nativeElement.scrollIntoView({
        behavior: behavior,
        block: block,
        inline: inline,
      });
    } catch (err) {
      console.error('Failed to scroll', err);
    }
  }

  sendMessage() {
    if (this.msg) {
      this.messagesService.sendMessage(
        this.msg,
        this.route.snapshot.params['boardId']
      );
      this.msg = '';
    }
  }

  openChat() {
    this.chatVisible = true;
    const boardId = this.route.snapshot.params['boardId'];
    this.boardService.resetUnreadCount(boardId);
    setTimeout(() => {
      this.scrollToBottom('instant', 'end', 'end');
    }, 100);
  }

  closeChat() {
    this.chatVisible = false;
    this.chatClosed.emit();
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
