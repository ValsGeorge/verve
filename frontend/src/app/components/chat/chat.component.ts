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
import { Subscription } from 'rxjs';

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

  firstUnreadMessageIndex: number | null = null;
  chatWasOpened: boolean = false;

  private subscriptions: Subscription[] = [];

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
    this.subscriptions.push(
      this.authService.user$.subscribe((user) => {
        this.user = user;
      })
    );

    const boardId = this.route.snapshot.params['boardId'];

    // Subscribe to unread counts for this board
    this.subscriptions.push(
      this.messagesService.unreadMessages$.subscribe((counts) => {
        this.unreadMessages = counts[boardId] || 0;
        console.log('Unread messages:', this.unreadMessages);
      })
    );

    // Listen for new messages
    this.subscriptions.push(
      this.socketService.messages$.subscribe((message) => {
        if (message?.board === boardId && !this.chatVisible) {
          console.log('chat.component.ts incrementUnreadCount', message.board);
          this.messagesService.incrementUnreadCount(boardId);
        }
      })
    );

    // Listen for timer events
    this.subscriptions.push(
      this.socketService.board$.subscribe((data) => {
        console.log('Timer event:', data);
      })
    );

    // Subscribe to new messages
    this.subscriptions.push(
      this.messagesService.newMessage$.subscribe((message: Message) => {
        this.messages = [...this.messages, message];
        if (this.chatVisible) {
          const container = this.messageContainer.nativeElement;
          const isAtBottom =
            container.scrollHeight -
              container.scrollTop -
              container.clientHeight <
            200;
          if (isAtBottom) {
            setTimeout(() => this.scrollToBottom(), 10);
          }
        }
      })
    );

    // Subscribe to message updates
    this.subscriptions.push(
      this.messagesService.messageUpdate$.subscribe((message: Message) => {
        const index = this.messages.findIndex((m) => m.id === message.id);
        if (index !== -1) {
          this.messages[index] = message;
          this.messages = [...this.messages];
        }
      })
    );

    // Subscribe to message deletions
    this.subscriptions.push(
      this.messagesService.deleteMessage$.subscribe((messageId: any) => {
        this.messages = this.messages.filter((m) => m.id !== messageId);
      })
    );

    // Subscribe to seen message updates
    this.subscriptions.push(
      this.messagesService.seenMessage$.subscribe((seenMessage: Message) => {
        const messageToUpdate = this.messages.find(
          (m) => m.id === seenMessage.id
        );
        if (messageToUpdate) {
          messageToUpdate.seenBy = seenMessage.seenBy;
          this.messages = [...this.messages];
        }
      })
    );

    // Get messages
    this.messagesService
      .fetchMessages(boardId, this.skip)
      .then((messages) => {
        this.messages = messages;
        if (this.chatVisible) {
          this.scrollToBottom();
          this.messagesService.resetUnreadCount(boardId);
        }
      })
      .catch((err) => {
        console.error('Error fetching messages:', err);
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
    console.log('chat.component.ts ngOnDestroy');
    // Clean up all subscriptions
    this.subscriptions.forEach((sub) => sub.unsubscribe());
    // Clean up intersection observer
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

    // Use socket service directly
    this.socketService.markMessageAsSeen(message.id);

    // Update unread count in messages service
    const boardId = this.route.snapshot.params['boardId'];
    this.messagesService.decrementUnreadCount(boardId);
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
    this.chatWasOpened = true;

    // Get current board ID
    const boardId = this.route.snapshot.params['boardId'];

    // Fetch fresh messages when opening chat
    this.messagesService.fetchMessages(boardId, 0).then((messages) => {
      this.messages = messages;

      // Find and store the first unread message index
      this.firstUnreadMessageIndex = this.messages.findIndex(
        (message, index) => {
          if (index === 0) return false;
          const previousMessage = this.messages[index - 1];

          const currentMessageSeenByUser = message.seenBy.some(
            (user) => user.id === this.user.id
          );
          const previousMessageSeenByUser = previousMessage.seenBy.some(
            (user) => user.id === this.user.id
          );

          return previousMessageSeenByUser && !currentMessageSeenByUser;
        }
      );

      setTimeout(() => {
        if (
          this.firstUnreadMessageIndex !== null &&
          this.firstUnreadMessageIndex !== -1
        ) {
          // Mark all messages from firstUnreadMessageIndex as seen
          for (
            let i = this.firstUnreadMessageIndex;
            i < this.messages.length;
            i++
          ) {
            this.markMessageAsSeen(this.messages[i]);
          }

          const messageElements = this.messageItems.toArray();
          if (messageElements[this.firstUnreadMessageIndex - 1]) {
            messageElements[
              this.firstUnreadMessageIndex - 1
            ].nativeElement.scrollIntoView({
              behavior: 'auto',
              block: 'center',
            });
          }
        } else {
          this.scrollToBottom('instant', 'end', 'end');
        }
      }, 100);
    });
  }

  closeChat() {
    this.chatVisible = false;
    this.chatWasOpened = false;
    this.firstUnreadMessageIndex = null;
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

  getIsFirstUnreadMessage(index: number): boolean {
    if (!this.chatWasOpened) return false;
    return index === this.firstUnreadMessageIndex;
  }

  scrollToNewMessages() {
    if (
      this.firstUnreadMessageIndex !== null &&
      this.firstUnreadMessageIndex !== -1
    ) {
      const messageElements = this.messageItems.toArray();
      if (messageElements[this.firstUnreadMessageIndex]) {
        messageElements[
          this.firstUnreadMessageIndex
        ].nativeElement.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }
    }
  }
}
