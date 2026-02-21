import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TaskToTimerComponent } from './task-to-timer.component';

describe('TaskToTimerComponent', () => {
  let component: TaskToTimerComponent;
  let fixture: ComponentFixture<TaskToTimerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TaskToTimerComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(TaskToTimerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
