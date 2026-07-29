import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { Subject } from 'rxjs';

import { LabelService } from './label.service';
import { TaskService } from '../task/task.service';
import { Label } from 'src/app/models/label.model';
import { environment } from 'src/environments/environment';

describe('LabelService', () => {
  let service: LabelService;
  let httpMock: HttpTestingController;
  let taskUpdatedSubject: Subject<any>;

  const baseUrl = `${environment.baseUrl}/labels`;

  beforeEach(() => {
    taskUpdatedSubject = new Subject<any>();
    const taskServiceSpy = { taskUpdatedSubject };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: TaskService, useValue: taskServiceSpy }],
    });

    service = TestBed.inject(LabelService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('getLabelsByUserId fetches labels for a user', () => {
    const labels: Label[] = [{ id: 'l1', color: '#fff', name: 'A' }];

    service.getLabelsByUserId('user-1').subscribe((result) => {
      expect(result).toEqual(labels);
    });

    const req = httpMock.expectOne(`${baseUrl}/user/user-1`);
    expect(req.request.method).toBe('GET');
    req.flush(labels);
  });

  it('getLabelsByBoardId fetches labels for a board', () => {
    const labels: Label[] = [{ id: 'l1', color: '#fff', name: 'A' }];

    service.getLabelsByBoardId('board-1').subscribe((result) => {
      expect(result).toEqual(labels);
    });

    const req = httpMock.expectOne(`${baseUrl}/board/board-1`);
    expect(req.request.method).toBe('GET');
    req.flush(labels);
  });

  it('createLabel posts the label with the board id attached', () => {
    const label: Label = { color: '#fff', name: 'A' };

    service.createLabel(label, 'board-1').subscribe();

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ ...label, board: 'board-1' });
    req.flush({ id: 'l1', ...label });
  });

  it('updateLabel puts the full label', () => {
    const label: Label = { id: 'l1', color: '#fff', name: 'A' };

    service.updateLabel(label).subscribe();

    const req = httpMock.expectOne(`${baseUrl}/l1`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(label);
    req.flush(label);
  });

  it('deleteLabel deletes and emits a task-updated event', () => {
    let emitted: any = null;
    taskUpdatedSubject.subscribe((event) => (emitted = event));

    service.deleteLabel('l1').subscribe();

    const req = httpMock.expectOne(`${baseUrl}/l1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    expect(emitted).toEqual({ task: {}, action: 'update' });
  });

  describe('toggleLabelInList', () => {
    const label: Label = { id: 'l1', color: '#fff', name: 'A' };

    it('adds the label when absent', () => {
      const result = service.toggleLabelInList([], label);
      expect(result).toEqual([label]);
    });

    it('removes the label when present', () => {
      const other: Label = { id: 'l2', color: '#000', name: 'B' };
      const result = service.toggleLabelInList([label, other], label);
      expect(result).toEqual([other]);
    });

    it('does not mutate the input array', () => {
      const input = [label];
      const result = service.toggleLabelInList(input, label);
      expect(result).not.toBe(input);
      expect(input).toEqual([label]);
    });
  });
});
