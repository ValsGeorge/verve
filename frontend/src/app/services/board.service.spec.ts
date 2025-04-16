import { TestBed, fakeAsync, flush, tick } from '@angular/core/testing';
import { BoardService } from './board.service';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { MessagesService } from './messages/messages.service';
import { AuthService } from './auth/auth.service';
import { Observable, of } from 'rxjs';
import { Board } from '../models/board.model';
import { environment } from 'src/environments/environment';
import { HttpClient } from '@angular/common/http';

describe('BoardService', () => {
  let service: BoardService;
  let httpMock: HttpTestingController;
  let messagesService: jasmine.SpyObj<MessagesService>;
  let authService: jasmine.SpyObj<AuthService>;
  let httpClient: jasmine.SpyObj<HttpClient>;

  const mockUserId = 'user-123';
  const mockBoards: Board[] = [
    {
      id: 'board-1',
      name: 'Test Board 1',
      description: 'Test Description 1',
      code: 'test-code-1',
      order: 0,
      owner: {
        id: mockUserId,
        username: 'testuser',
        email: 'test@example.com',
        password: '',
        confirmPassword: '',
        profilePicture: '',
      },
      members: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 'board-2',
      name: 'Test Board 2',
      description: 'Test Description 2',
      code: 'test-code-2',
      order: 1,
      owner: {
        id: mockUserId,
        username: 'testuser',
        email: 'test@example.com',
        password: '',
        confirmPassword: '',
        profilePicture: '',
      },
      members: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  // Create a fresh instance of the service with proper mock setup
  function createService(): BoardService {
    // Create fresh mock dependencies
    const messagesSpy = jasmine.createSpyObj('MessagesService', [
      'initializeUnreadCounts',
    ]);
    messagesSpy.initializeUnreadCounts.and.returnValue(Promise.resolve());

    const authSpy = jasmine.createSpyObj('AuthService', ['getUserId']);
    authSpy.getUserId.and.returnValue(mockUserId);

    // Create HttpClient spy with predefined responses
    const httpSpy = jasmine.createSpyObj('HttpClient', [
      'get',
      'post',
      'put',
      'delete',
    ]);
    httpSpy.get.and.callFake((url: string) => {
      if (url === `${environment.baseUrl}/boards/`) {
        return of([...mockBoards]);
      }
      return of(null);
    });

    TestBed.configureTestingModule({
      providers: [
        { provide: MessagesService, useValue: messagesSpy },
        { provide: AuthService, useValue: authSpy },
        { provide: HttpClient, useValue: httpSpy },
        BoardService,
      ],
    });

    messagesService = TestBed.inject(
      MessagesService
    ) as jasmine.SpyObj<MessagesService>;
    authService = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;
    httpClient = TestBed.inject(HttpClient) as jasmine.SpyObj<HttpClient>;

    return TestBed.inject(BoardService);
  }

  beforeEach(() => {
    // Spy on console.error to prevent error messages during tests
    spyOn(console, 'error');
  });

  it('should be created', () => {
    service = createService();
    expect(service).toBeTruthy();
  });

  it('should load boards on initialization', fakeAsync(() => {
    // Create service which triggers the constructor with loadBoards
    service = createService();

    // Allow any promises or timeouts to complete
    tick();

    // Verify the HTTP call was made
    expect(httpClient.get).toHaveBeenCalledWith(
      `${environment.baseUrl}/boards/`,
      jasmine.objectContaining({ withCredentials: true })
    );

    // Verify boards are loaded into the subject
    let loadedBoards: Board[] | undefined;
    service.boards$.subscribe((boards) => {
      loadedBoards = boards;
    });

    expect(loadedBoards?.length).toBe(2);
    expect(loadedBoards).toEqual(mockBoards);

    // Verify initializeUnreadCounts was called
    expect(messagesService.initializeUnreadCounts).toHaveBeenCalledWith(
      jasmine.arrayContaining([
        jasmine.objectContaining({ id: 'board-1' }),
        jasmine.objectContaining({ id: 'board-2' }),
      ]),
      mockUserId
    );

    // Clear any pending async tasks
    flush();
  }));

  it('should get boards', () => {
    service = createService();
    httpClient.get.calls.reset();

    // Call the method
    let result: Board[] | undefined;
    service.getBoards().subscribe((boards) => {
      result = boards;
    });

    // Verify the request was made correctly
    expect(httpClient.get).toHaveBeenCalledWith(
      `${environment.baseUrl}/boards/`,
      jasmine.objectContaining({ withCredentials: true })
    );

    expect(result).toEqual(mockBoards);
  });

  it('should get a single board', () => {
    const boardId = 'board-1';
    const mockBoard = mockBoards[0];

    service = createService();
    httpClient.get.and.returnValue(of(mockBoard));

    // Call the method
    let result: Board | undefined;
    service.getBoard(boardId).subscribe((board) => {
      result = board;
    });

    // Verify the request was made correctly
    expect(httpClient.get).toHaveBeenCalledWith(
      `${environment.baseUrl}/boards/${boardId}`,
      jasmine.objectContaining({ withCredentials: true })
    );

    expect(result).toEqual(mockBoard);
  });

  it('should create a board', () => {
    const newBoard = {
      name: 'New Board',
      description: 'New Description',
    };

    const responseBoard = {
      id: 'new-board-id',
      ...newBoard,
      code: 'new-code',
      order: 2,
      owner: mockBoards[0].owner,
      members: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    service = createService();
    httpClient.post.and.returnValue(of(responseBoard));

    // Call the method
    let result: any;
    service.createBoard(newBoard).subscribe((board) => {
      result = board;
    });

    // Verify the request was made correctly
    expect(httpClient.post).toHaveBeenCalledWith(
      `${environment.baseUrl}/boards/`,
      { name: newBoard.name, description: newBoard.description },
      jasmine.objectContaining({ withCredentials: true })
    );

    expect(result).toEqual(responseBoard);
  });

  it('should update board orders', () => {
    const updatedBoard = {
      ...mockBoards[0],
      order: 3,
    };

    const responseData = { success: true };

    service = createService();
    httpClient.put.and.returnValue(of(responseData));

    // Call the method
    let result: any;
    service.updateBoardOrders(updatedBoard).subscribe((response) => {
      result = response;
    });

    // Verify the request was made correctly
    expect(httpClient.put).toHaveBeenCalledWith(
      `${environment.baseUrl}/boards/update-order`,
      updatedBoard,
      jasmine.objectContaining({ withCredentials: true })
    );

    expect(result).toEqual(responseData);
  });

  it('should delete a board', () => {
    const boardId = 'board-1';
    const responseData = { success: true };

    service = createService();
    httpClient.delete.and.returnValue(of(responseData));

    // Call the method
    let result: any;
    service.deleteBoard(boardId).subscribe((response) => {
      result = response;
    });

    // Verify the request was made correctly
    expect(httpClient.delete).toHaveBeenCalledWith(
      `${environment.baseUrl}/boards/${boardId}`,
      jasmine.objectContaining({ withCredentials: true })
    );

    expect(result).toEqual(responseData);
  });

  it('should join a board', () => {
    const code = 'join-code';
    const mockBoard = mockBoards[0];

    service = createService();
    httpClient.post.and.returnValue(of(mockBoard));

    // Call the method
    let result: Board | undefined;
    service.joinBoard(code).subscribe((board) => {
      result = board;
    });

    // Verify the request was made correctly
    expect(httpClient.post).toHaveBeenCalledWith(
      `${environment.baseUrl}/boards/join`,
      { code },
      jasmine.objectContaining({ withCredentials: true })
    );

    expect(result).toEqual(mockBoard);
  });

  it('should get a board by code', () => {
    const code = 'test-code-1';
    const mockBoard = mockBoards[0];

    service = createService();
    httpClient.get.and.returnValue(of(mockBoard));

    // Call the method
    let result: Board | undefined;
    service.getBoardByCode(code).subscribe((board) => {
      result = board;
    });

    // Verify the request was made correctly
    expect(httpClient.get).toHaveBeenCalledWith(
      `${environment.baseUrl}/boards/code/${code}`,
      jasmine.objectContaining({ withCredentials: true })
    );

    expect(result).toEqual(mockBoard);
  });

  it('should handle errors when loading boards', fakeAsync(() => {
    // Create HttpClient spy that returns an error for get
    const httpErrorSpy = jasmine.createSpyObj('HttpClient', ['get']);
    httpErrorSpy.get.and.returnValue(
      new Observable((subscriber) => {
        subscriber.error('Test error');
        return { unsubscribe() {} };
      })
    );

    // Create test service with failing HTTP
    const testService = new BoardService(
      httpErrorSpy,
      messagesService,
      authService
    );

    // Allow any promises to resolve
    tick();

    // Check that console.error was called
    expect(console.error).toHaveBeenCalled();

    // Clear any pending async tasks
    flush();
  }));
});
