import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../auth/auth.service';
import { SocketService } from '../socket/socket.service';
import { Subject, BehaviorSubject } from 'rxjs';
import { Message } from 'src/app/models/message.model';
import { User } from 'src/app/models/user.model';
import { Board } from 'src/app/models/board.model';

@Injectable({
  providedIn: 'root',
})
export class MessagesService {
  baseUrl = 'http://localhost:8000/messages';

  private messages: Message[] = [];

  private newMessageSubject = new Subject<Message>();
  public newMessage$ = this.newMessageSubject.asObservable();

  private updateMessageSubject = new Subject<Message>();
  public messageUpdate$ = this.updateMessageSubject.asObservable();

  private messagesUpdateSubject = new Subject<Message[]>();
  public messagesUpdate$ = this.messagesUpdateSubject.asObservable();

  private deleteMessageSubject = new Subject<Message>();
  public deleteMessage$ = this.deleteMessageSubject.asObservable();

  private seenMessageSubject = new Subject<Message>();
  public seenMessage$ = this.seenMessageSubject.asObservable();

  private messageCache: { [boardId: string]: Message[] } = {};

  private unreadMessagesCount: { [boardId: string]: number } = {};
  private unreadMessagesSubject = new BehaviorSubject<{
    [boardId: string]: number;
  }>({});
  public unreadMessages$ = this.unreadMessagesSubject.asObservable();

  // Add a Set to track processed message IDs
  private processedMessageIds = new Set<string>();

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private socketService: SocketService
  ) {
    // Modify the socket message subscription
    this.socketService.messages$.subscribe((message: any) => {
      if (message.action === 'delete') {
        this.messages = this.messages.filter((m) => m.id !== message.id);
        this.deleteMessageSubject.next(message.id);
      } else if (!this.processedMessageIds.has(message.id)) {
        // Only process the message if we haven't seen it before
        this.processedMessageIds.add(message.id);
        this.processIncomingMessage(message);
      }
    });

    // Clean up processed IDs periodically (optional)
    setInterval(() => {
      this.processedMessageIds.clear();
    }, 1000 * 60 * 60); // Clear every hour

    // Listen for seen message events
    this.socketService.seenMessage$.subscribe((message: any) => {
      const msg = this.messages.find((m) => m.id === message.id);
      if (msg) {
        msg.seenBy = message.seenBy;
        this.seenMessageSubject.next(msg);
      }
    });
  }

  async fetchMessages(boardId: string, skip: number): Promise<Message[]> {
    // Return cached messages if available and not requesting more (skip === 0)
    if (skip === 0 && this.messageCache[boardId]) {
      return this.messageCache[boardId];
    }

    return this.http
      .get<Message[]>(`${this.baseUrl}/${boardId}/${skip}`, {
        withCredentials: true,
      })
      .toPromise()
      .then((res) => {
        if (res) {
          const sortedMessages = res.sort(
            (a, b) => +a.updatedAt - +b.updatedAt
          );
          if (skip === 0) {
            // Only cache initial message load
            this.messageCache[boardId] = sortedMessages;
          }
          console.log('sortedMessages', sortedMessages);
          return sortedMessages;
        }
        return [];
      });
  }

  // Process incoming messages
  private processIncomingMessage(updatedMessage: Message) {
    // Clear cache for the affected board
    this.clearMessageCache(updatedMessage.board);
    const existingIndex = this.messages.findIndex(
      (message) => message.id === updatedMessage.id
    );

    if (existingIndex !== -1) {
      this.messages[existingIndex] = updatedMessage;
      this.updateMessageSubject.next(updatedMessage);
    } else {
      this.messages.push(updatedMessage);
      this.newMessageSubject.next(updatedMessage);
    }
  }

  sendMessage(content: string, boardId: string): void {
    console.log('sendMessage', content, boardId);
    if (this.socketService.socket) {
      console.log('socketService.socket', this.socketService.socket);
      this.socketService.socket.emit(
        'sendMessage',
        { content, boardId },
        (response: any) => {
          if (!response.success) {
            console.error('Failed to send message');
          }
        }
      );
    } else {
      console.error('Socket not connected');
    }
  }

  editMessage(message: Message): void {
    if (this.socketService.socket) {
      this.socketService.socket.emit(
        'editMessage',
        message,
        (response: any) => {
          if (!response.success) {
            console.error('Failed to edit message');
          }
        }
      );
    }
  }

  deleteMessage(message: Message): void {
    if (this.socketService.socket) {
      this.socketService.socket.emit(
        'deleteMessage',
        message.id,
        (response: any) => {
          if (!response.success) {
            console.error('Failed to delete message');
          }
        }
      );
    }
  }

  markMessageAsSeen(message: Message): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.socketService.socket) {
        this.socketService.socket.emit(
          'markMessageAsSeen',
          { messageId: message.id, userId: this.authService.getUserId() },
          (response: any) => {
            if (response.success) {
              resolve();
            } else {
              console.error('Failed to mark message as seen');
              reject(response.message);
            }
          }
        );
      } else {
        reject('Socket not connected');
      }
    });
  }

  async getUnreadMessagesCount(
    boardId: string,
    userId: string
  ): Promise<number> {
    try {
      const messages = await this.fetchMessages(boardId, 0);
      if (!messages.length) return 0;

      // Count messages from newest to oldest until we find one that's been read
      for (let i = messages.length - 1; i >= 0; i--) {
        if (messages[i].seenBy.some((user) => user.id === userId)) {
          return messages.length - 1 - i;
        }
      }
      return messages.length; // All messages unread
    } catch (error) {
      console.error('Error getting unread count:', error);
      return 0;
    }
  }

  async initializeUnreadCounts(boards: Board[], userId: string) {
    const counts: { [boardId: string]: number } = {};

    for (const board of boards) {
      counts[board.id] = await this.getUnreadMessagesCount(board.id, userId);
    }

    this.unreadMessagesCount = counts;
    this.unreadMessagesSubject.next(counts);
    return counts;
  }

  // Clear cache when needed
  clearMessageCache(boardId?: string) {
    if (boardId) {
      delete this.messageCache[boardId];
    } else {
      this.messageCache = {};
    }
  }

  incrementUnreadCount(boardId: string) {
    console.log('incrementUnreadCount', boardId);
    this.unreadMessagesCount[boardId] =
      (this.unreadMessagesCount[boardId] || 0) + 1;
    console.log('unreadMessagesCount', this.unreadMessagesCount);
    this.unreadMessagesSubject.next({ ...this.unreadMessagesCount });
  }

  resetUnreadCount(boardId: string) {
    if (this.unreadMessagesCount[boardId]) {
      this.unreadMessagesCount[boardId] = 0;
      this.unreadMessagesSubject.next({ ...this.unreadMessagesCount });
    }
  }

  getUnreadCount(boardId: string): number {
    return this.unreadMessagesCount[boardId] || 0;
  }

  decrementUnreadCount(boardId: string) {
    if (this.unreadMessagesCount[boardId]) {
      this.unreadMessagesCount[boardId] = Math.max(
        this.unreadMessagesCount[boardId] - 1,
        0
      );
      this.unreadMessagesSubject.next({ ...this.unreadMessagesCount });
    }
  }
}
