import { TestBed } from '@angular/core/testing';

import { BoardNameService } from './board-name.service';

describe('BoardNameService', () => {
  let service: BoardNameService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BoardNameService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
