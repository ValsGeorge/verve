import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContextDialogComponent } from './context-dialog.component';

describe('ContextDialogComponent', () => {
  let component: ContextDialogComponent;
  let fixture: ComponentFixture<ContextDialogComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ContextDialogComponent]
    });
    fixture = TestBed.createComponent(ContextDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
