import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BoardComponent } from './board.component';
import { Router } from '@angular/router';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of, BehaviorSubject, throwError } from 'rxjs';
import { BoardService } from 'src/app/services/board.service';
import { ToastService } from 'src/app/services/toast/toast.service';
import { SocketService } from 'src/app/services/socket/socket.service';
import { MessagesService } from 'src/app/services/messages/messages.service';
import { Board } from 'src/app/models/board.model';
import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('BoardComponent', () => {
  let component: BoardComponent;
  let fixture: ComponentFixture<BoardComponent>;
  let routerSpy: jasmine.SpyObj<Router>;
  let boardService: jasmine.SpyObj<BoardService>;
  let toastService: jasmine.SpyObj<ToastService>;
  let socketService: jasmine.SpyObj<SocketService>;
  let messagesService: jasmine.SpyObj<MessagesService>;

  const mockBoards$ = new BehaviorSubject<Board[]>([]);
  const mockUnreadMessages$ = new BehaviorSubject<{ [key: string]: number }>(
    {}
  );
  const mockMessages$ = new BehaviorSubject<any>({});

  const mockBoard: Board = {
    id: 'board-1',
    name: 'Test Board',
    description: 'Test Description',
    owner: {
      id: 'user-1',
      username: 'testuser',
      email: 'test@example.com',
      password: '',
      confirmPassword: '',
      profilePicture: '',
    },
    code: 'test-code',
    members: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);
    boardService = jasmine.createSpyObj(
      'BoardService',
      ['deleteBoard', 'updateBoardOrder', 'loadBoards'],
      { boards$: mockBoards$ }
    );
    toastService = jasmine.createSpyObj('ToastService', ['showToast']);
    socketService = jasmine.createSpyObj('SocketService', [], {
      messages$: mockMessages$,
    });
    messagesService = jasmine.createSpyObj(
      'MessagesService',
      ['incrementUnreadCount'],
      { unreadMessages$: mockUnreadMessages$ }
    );

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      declarations: [BoardComponent],
      providers: [
        { provide: Router, useValue: routerSpy },
        { provide: BoardService, useValue: boardService },
        { provide: ToastService, useValue: toastService },
        { provide: SocketService, useValue: socketService },
        { provide: MessagesService, useValue: messagesService },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    });

    fixture = TestBed.createComponent(BoardComponent);
    component = fixture.componentInstance;

    // Initialize with mock boards
    mockBoards$.next([mockBoard]);

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize boards from the service', () => {
    expect(component.boards.length).toBe(1);
    expect(component.boards[0].id).toBe('board-1');
  });

  it('should navigate to board when navigateToBoard is called', () => {
    component.navigateToBoard('board-1');
    expect(routerSpy.navigate).toHaveBeenCalledWith(['/core/board-1']);
  });

  it('should show create board modal when createBoard is called', () => {
    component.createBoard();
    expect(component.showCreateBoard).toBeTrue();
  });

  it('should delete a board and update the UI', () => {
    boardService.deleteBoard.and.returnValue(of({}));

    component.deleteBoard(mockBoard);

    expect(boardService.deleteBoard).toHaveBeenCalledWith(mockBoard.id);
    expect(toastService.showToast).toHaveBeenCalledWith(
      'success-toast',
      'Success',
      'Board deleted successfully'
    );
  });

  it('should save the new board order after a drop', () => {
    const board1 = { ...mockBoard, id: 'board-1' };
    const board2 = { ...mockBoard, id: 'board-2' };
    component.boards = [board1, board2];

    const mockDropEvent = {
      previousIndex: 0,
      currentIndex: 1,
    } as CdkDragDrop<any[]>;

    boardService.updateBoardOrder.and.returnValue(of({}));

    component.dropBoard(mockDropEvent);

    expect(component.boards.map((b) => b.id)).toEqual(['board-2', 'board-1']);
    expect(boardService.updateBoardOrder).toHaveBeenCalledWith([
      'board-2',
      'board-1',
    ]);
    expect(boardService.loadBoards).not.toHaveBeenCalled();
  });

  it('should reload the boards when saving the order fails', () => {
    component.boards = [
      { ...mockBoard, id: 'board-1' },
      { ...mockBoard, id: 'board-2' },
    ];
    boardService.updateBoardOrder.and.returnValue(
      throwError(() => ({ status: 409 }))
    );

    component.dropBoard({
      previousIndex: 0,
      currentIndex: 1,
    } as CdkDragDrop<any[]>);

    expect(boardService.loadBoards).toHaveBeenCalled();
  });

  it('should handle mouse events for spotlight effect', () => {
    const mockEvent = new MouseEvent('mousemove');
    Object.defineProperty(mockEvent, 'target', {
      value: document.createElement('div'),
    });
    spyOn(mockEvent.target as HTMLElement, 'closest').and.returnValue(
      document.createElement('div')
    );

    component.handleMouseMove(mockEvent, 'board-1');

    expect(component.focusedBoardID).toBe('board-1');
    expect(component.opacity).toBe(1); // This might be internal state
  });

  it('should open context menu', () => {
    const mockEvent = new MouseEvent('contextmenu');
    spyOn(mockEvent, 'preventDefault');
    spyOn(mockEvent, 'stopPropagation');

    component.openContextMenu(mockEvent, mockBoard);

    expect(mockEvent.preventDefault).toHaveBeenCalled();
    expect(mockEvent.stopPropagation).toHaveBeenCalled();
    expect(component.contextMenuBoard).toBe(mockBoard);
  });

  it('should close context menu', () => {
    component.contextMenuBoard = mockBoard;
    component.closeContextMenu();
    expect(component.contextMenuBoard).toBeNull();
  });

  it('should copy board code to clipboard when getBoardCode is called', async () => {
    // Mock clipboard API
    spyOn(navigator.clipboard, 'writeText').and.returnValue(Promise.resolve());

    component.getBoardCode(mockBoard);

    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(mockBoard.code);
    await fixture.whenStable();
    expect(toastService.showToast).toHaveBeenCalledWith(
      'success-toast',
      'Success',
      'Board code copied to clipboard'
    );
  });

  it('should show board options when showOptions is called', () => {
    component.showOptions(mockBoard);
    expect(component.showBoardOptions).toBe(mockBoard.id);
  });

  it('should hide board options when hideOptions is called', () => {
    component.showBoardOptions = mockBoard.id;
    component.hideOptions();
    expect(component.showBoardOptions).toBeNull();
  });

  it('should handle tab selection', () => {
    const tab = component.tabs[1]; // 'Templates' tab
    component.selectTab(tab);
    expect(component.selectedTab).toBe(tab);
    expect(component.selectedSubTab).toBe(tab.subTabs[0]);
  });

  it('should handle subtab selection', () => {
    const subTab = component.tabs[0].subTabs[1]; // 'Team Boards' subtab
    component.selectSubTab(subTab);
    expect(component.selectedSubTab).toBe(subTab);
  });
});
