import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';

import { CategoryService } from './category.service';
import { SocketService } from '../socket/socket.service';
import { Category } from 'src/app/models/category.model';
import { environment } from 'src/environments/environment';

describe('CategoryService', () => {
  let service: CategoryService;
  let httpMock: HttpTestingController;
  let socketService: jasmine.SpyObj<SocketService>;

  const backUrl = `${environment.baseUrl}/categories`;

  const makeCategory = (overrides: Partial<Category> = {}): Category => ({
    id: 'cat-1',
    name: 'Category',
    tasks: [],
    order: 0,
    isEditing: false,
    isFiltering: false,
    ...overrides,
  });

  beforeEach(() => {
    socketService = jasmine.createSpyObj('SocketService', [
      'emitCategoryUpdate',
      'emitCategoryReorder',
    ]);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: SocketService, useValue: socketService }],
    });

    service = TestBed.inject(CategoryService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getCategories fetches categories for a board', () => {
    const categories = [makeCategory()];

    service.getCategories('board-1').subscribe((result) => {
      expect(result).toEqual(categories);
    });

    const req = httpMock.expectOne(`${backUrl}/board-1`);
    expect(req.request.method).toBe('GET');
    req.flush(categories);
  });

  it('createCategory posts the name/board and emits a socket update', () => {
    const created = { id: 'cat-2', name: 'New Category' };

    service.createCategory('New Category', 'board-1').subscribe((res: any) => {
      expect(res).toEqual(created);
    });

    const req = httpMock.expectOne(`${backUrl}/`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ name: 'New Category', board: 'board-1' });
    req.flush(created);

    expect(socketService.emitCategoryUpdate).toHaveBeenCalledWith({
      action: 'create',
      category: created,
      board: 'board-1',
    });
  });

  it('createCategory throws for an empty name without making a request', () => {
    expect(() => service.createCategory('', 'board-1')).toThrowError(
      'Category name cannot be empty'
    );
    httpMock.expectNone(`${backUrl}/`);
  });

  it('updateCategory puts the new name and emits a socket update', () => {
    const category = makeCategory({ name: 'Renamed' });

    service.updateCategory(category, 'board-1').subscribe();

    const req = httpMock.expectOne(`${backUrl}/${category.id}/`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ name: 'Renamed' });
    req.flush({});

    expect(socketService.emitCategoryUpdate).toHaveBeenCalledWith({
      action: 'update',
      category: { id: category.id, name: 'Renamed' },
      board: 'board-1',
    });
  });

  it('deleteCategory deletes and emits a socket update', () => {
    const category = makeCategory();

    service.deleteCategory(category, 'board-1').subscribe();

    const req = httpMock.expectOne(`${backUrl}/${category.id}/`);
    expect(req.request.method).toBe('DELETE');
    req.flush({});

    expect(socketService.emitCategoryUpdate).toHaveBeenCalledWith({
      action: 'delete',
      category,
      board: 'board-1',
    });
  });

  describe('reorderAndSave', () => {
    it('re-indexes category order before posting', () => {
      const categories = [
        makeCategory({ id: 'cat-a', order: 5 }),
        makeCategory({ id: 'cat-b', order: 9 }),
      ];

      service.reorderAndSave(categories, 'board-1').subscribe();

      const req = httpMock.expectOne(`${backUrl}/update-order`);
      expect(req.request.method).toBe('POST');
      expect(categories[0].order).toBe(0);
      expect(categories[1].order).toBe(1);
      expect(req.request.body).toBe(categories);
      req.flush({});
    });

    it('emits the reorder event with just id/order pairs', () => {
      const categories = [
        makeCategory({ id: 'cat-a', order: 3 }),
        makeCategory({ id: 'cat-b', order: 1 }),
      ];

      service.reorderAndSave(categories, 'board-1').subscribe();

      const req = httpMock.expectOne(`${backUrl}/update-order`);
      req.flush({});

      expect(socketService.emitCategoryReorder).toHaveBeenCalledWith({
        boardId: 'board-1',
        categories: [
          { id: 'cat-a', order: 0 },
          { id: 'cat-b', order: 1 },
        ],
      });
    });
  });
});
