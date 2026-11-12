import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import {
  Component,
  ElementRef,
  ViewChild,
  OnInit,
  OnDestroy,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
} from '@angular/core';
import { Router } from '@angular/router';
import { Board } from 'src/app/models/board.model';
import { BoardService } from 'src/app/services/board.service';
import { ToastService } from 'src/app/services/toast/toast.service';
import { SocketService } from 'src/app/services/socket/socket.service';
import { MessagesService } from 'src/app/services/messages/messages.service';
import { Subscription } from 'rxjs';
import { LightdarkService } from 'src/app/services/lightdark/lightdark.service';
import {
  DisplayService,
  BackgroundSettings,
} from 'src/app/services/display/display.service';

@Component({
  selector: 'app-board',
  templateUrl: './board.component.html',
  styleUrls: ['./board.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BoardComponent implements OnInit, OnDestroy {
  isChatOpen: boolean = false;
  private subscriptions: Subscription[] = [];

  showEditBoard: boolean = false;
  boardToEdit: Board | null = null;

  constructor(
    private boardService: BoardService,
    private router: Router,
    private toastService: ToastService,
    private socketService: SocketService,
    private messagesService: MessagesService,
    private lightdarkService: LightdarkService,
    private displayService: DisplayService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    // Subscribe to boards
    this.subscriptions.push(
      this.boardService.boards$.subscribe((boards) => {
        // The server sends the boards already in this user's order.
        this.boards = boards;
        this.cdr.markForCheck();
      })
    );

    // Update this subscription to use messagesService instead
    this.subscriptions.push(
      this.messagesService.unreadMessages$.subscribe((counts) => {
        this.boards = this.boards.map((board) => ({
          ...board,
          unreadCount: counts[board.id] || 0,
        }));
        this.cdr.markForCheck();
      })
    );

    // Only subscribe to socket messages if we're in the board view
    this.subscriptions.push(
      this.socketService.messages$.subscribe((message) => {
        if (
          message?.board &&
          (!this.isCurrentBoard(message.board) || !this.isChatOpen)
        ) {
          this.messagesService.incrementUnreadCount(message.board);
        }
      })
    );

    // Keep accent-aware text classes updated for OnPush change detection
    this.accentTextClass = this.lightdarkService.getAccentTextClass();
    this.subscriptions.push(
      this.lightdarkService.colorChange$.subscribe(() => {
        this.accentTextClass = this.lightdarkService.getAccentTextClass();
        this.cdr.markForCheck();
      })
    );

    // Subscribe to display settings changes to update board backgrounds
    this.subscriptions.push(
      this.displayService.displaySettings$.subscribe(() => {
        this.cdr.markForCheck();
      })
    );
  }

  ngOnDestroy() {
    // Clean up all subscriptions when leaving the component
    this.subscriptions.forEach((sub) => sub.unsubscribe());
  }

  tabs = [
    {
      name: 'Boards',
      subTabs: [
        {
          name: 'Personal Boards',
          subTabs: [],
        },
        {
          name: 'Team Boards',
          subTabs: [
            {
              name: 'Team Boards',
              subTabs: [],
            },
          ],
        },
      ],
    },
    {
      name: 'Templates',
      subTabs: [],
    },
    {
      name: 'Home',
      subTabs: [],
    },
  ];

  selectedTab = this.tabs[0];
  selectedSubTab = this.selectedTab.subTabs[0];

  boards: Board[] = [];

  accentTextClass = '';

  showBoardOptions: string | null = null;
  showCreateBoard: boolean = false;
  isDragging: boolean = false;

  contextMenuBoard: Board | null = null;
  contextMenuX = 0;
  contextMenuY = 0;

  showDeleteConfirmation: boolean = false;
  boardToDelete: Board | null = null;

  createBoard() {
    this.showCreateBoard = true;
  }

  navigateToBoard(boardId: string) {
    this.router.navigate([`/core/${boardId}`]);
  }

  //* Tab and sub-tab selection
  selectTab(tab: any) {
    this.selectedTab = tab;
    this.selectedSubTab = tab.subTabs[0];
  }

  selectSubTab(subTab: any) {
    this.selectedSubTab = subTab;
  }

  deleteBoard(board: any) {
    this.boardToDelete = board;
    this.showDeleteConfirmation = true;
    this.closeContextMenu();
    this.cdr.markForCheck();
  }

  confirmDelete() {
    if (!this.boardToDelete) return;

    this.boardService.deleteBoard(this.boardToDelete.id).subscribe({
      next: (response) => {
        // Remove the board from local array
        this.boards = this.boards.filter(
          (b) => b.id !== this.boardToDelete!.id
        );
        this.toastService.showToast(
          'success-toast',
          'Success',
          'Board deleted successfully'
        );
        this.showDeleteConfirmation = false;
        this.boardToDelete = null;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.toastService.showToast(
          'error-toast',
          'Error',
          'Failed to delete board'
        );
        this.showDeleteConfirmation = false;
        this.boardToDelete = null;
        this.cdr.markForCheck();
      },
    });
  }

  cancelDelete() {
    this.showDeleteConfirmation = false;
    this.boardToDelete = null;
    this.cdr.markForCheck();
  }

  showOptions(board: any) {
    this.showBoardOptions = board.id;
  }

  hideOptions() {
    this.showBoardOptions = null;
  }

  // * Drag and drop section
  dropBoard(event: CdkDragDrop<any[]>): void {
    moveItemInArray(this.boards, event.previousIndex, event.currentIndex);

    // Save this user's own order: the full list of board ids, top to bottom.
    // If the server rejects it (e.g. the board list changed meanwhile),
    // reload the list so the screen matches what is saved.
    this.boardService.updateBoardOrder(this.boards.map((board) => board.id)).subscribe({
      error: () => this.boardService.loadBoards(),
    });
  }

  dragStarted() {
    this.isDragging = true;
  }

  dragEnded() {
    this.isDragging = false;
  }

  //* Spotlight effect section
  focusedBoardID: string | null = null;

  position = { x: 0, y: 0 };
  opacity = 0;

  handleMouseMove(event: MouseEvent, boardId: string): void {
    const boardElement = (event.target as HTMLElement).closest('.board-card');
    if (boardElement) {
      const rect = boardElement.getBoundingClientRect();
      this.position = {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      };
      this.focusedBoardID = boardId;
    }
  }

  handleFocus(boardID: string): void {
    this.focusedBoardID = boardID;

    this.opacity = 1;
  }

  handleBlur(): void {
    this.focusedBoardID = null;
    this.opacity = 0;
  }

  handleMouseEnter(boardID: string): void {
    this.focusedBoardID = boardID;
    this.opacity = 1;
  }

  handleMouseLeave(): void {
    this.opacity = 0;
  }

  getBoardCode(board: Board) {
    navigator.clipboard.writeText(board.code).then(
      () => {
        this.toastService.showToast(
          'success-toast',
          'Success',
          'Board code copied to clipboard'
        );
      },
      (err) => {
        this.toastService.showToast(
          'error-toast',
          'Error',
          'Error copying board code to clipboard'
        );
      }
    );
  }

  //* Create board section
  closeModal() {
    this.showCreateBoard = false;
  }

  setContextMenuPosition(event: MouseEvent): void {
    this.contextMenuX = event.clientX;
    this.contextMenuY = event.clientY + window.scrollY;
  }

  openContextMenu(event: MouseEvent, board: Board): void {
    event.preventDefault();
    event.stopPropagation();
    this.contextMenuBoard = board;
    this.setContextMenuPosition(event);
  }

  closeContextMenu(): void {
    this.contextMenuBoard = null;
  }

  private isCurrentBoard(boardId: string | undefined): boolean {
    return boardId ? this.router.url.includes(`/core/${boardId}`) : false;
  }

  onBoardCreated(board: Board) {
    // Add to the service's board list (this will update all subscribers)
    this.boardService.addBoard(board);
    this.showCreateBoard = false;
    this.cdr.markForCheck();
  }

  getBoardBackgroundStyle(boardId: string): { [key: string]: string } {
    const backgroundSettings = this.displayService.getBackground(boardId);

    if (backgroundSettings.type === 'color' && backgroundSettings.color) {
      return {
        'background-color': backgroundSettings.color,
      };
    } else if (
      backgroundSettings.type === 'image' &&
      backgroundSettings.imageUrl
    ) {
      return {
        'background-image': `url(${backgroundSettings.imageUrl})`,
        'background-size': 'cover',
        'background-position': 'center',
        'background-repeat': 'no-repeat',
      };
    }
    return {};
  }

  hasImageBackground(boardId: string): boolean {
    const backgroundSettings = this.displayService.getBackground(boardId);
    return backgroundSettings.type === 'image' && !!backgroundSettings.imageUrl;
  }

  hasCustomBackground(boardId: string): boolean {
    const backgroundSettings = this.displayService.getBackground(boardId);
    return (
      (backgroundSettings.type === 'color' && !!backgroundSettings.color) ||
      (backgroundSettings.type === 'image' && !!backgroundSettings.imageUrl)
    );
  }

  hasColorBackground(boardId: string): boolean {
    const backgroundSettings = this.displayService.getBackground(boardId);
    return backgroundSettings.type === 'color' && !!backgroundSettings.color;
  }

  closeEditBoard() {
    this.showEditBoard = false;
    this.boardToEdit = null;
    this.cdr.markForCheck();
  }

  editBoard(board: Board) {
    this.showEditBoard = true;
    this.boardToEdit = board;
    this.cdr.markForCheck();
  }
}
