import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BoardTitleNameComponent } from './board-title-name.component';

describe('BoardTitleNameComponent', () => {
  let component: BoardTitleNameComponent;
  let fixture: ComponentFixture<BoardTitleNameComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [BoardTitleNameComponent]
    });
    fixture = TestBed.createComponent(BoardTitleNameComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
