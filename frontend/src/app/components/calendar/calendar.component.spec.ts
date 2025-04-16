import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CalendarComponent } from './calendar.component';
import { PipeTransform } from '@angular/core';
import { Pipe } from '@angular/core';

// Mock CustomDatePipe to fix NG0302 error
@Pipe({ name: 'customDate' })
class MockCustomDatePipe implements PipeTransform {
  transform(value: any, format?: string): string {
    if (!value) return '';

    const date = new Date(value);

    if (format === 'onlyDate') {
      return date.toLocaleDateString();
    }

    return date.toLocaleString();
  }
}
describe('CalendarComponent', () => {
  let component: CalendarComponent;
  let fixture: ComponentFixture<CalendarComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CalendarComponent, MockCustomDatePipe],
    });
    fixture = TestBed.createComponent(CalendarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
