import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CalendarComponent } from './calendar.component';
import { PipeTransform } from '@angular/core';
import { Pipe } from '@angular/core';
import { By } from '@angular/platform-browser';
import { NO_ERRORS_SCHEMA } from '@angular/core';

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

  it('should initialize with the current date', () => {
    const today = new Date();
    expect(component.currentMonth).toBe(today.getMonth());
    expect(component.currentYear).toBe(today.getFullYear());
    expect(component.weeks.length).toBeGreaterThan(0);
  });

  it('should navigate to previous month', () => {
    const initialMonth = component.currentMonth;
    const initialYear = component.currentYear;

    component.prevMonth();

    if (initialMonth === 0) {
      expect(component.currentMonth).toBe(11);
      expect(component.currentYear).toBe(initialYear - 1);
    } else {
      expect(component.currentMonth).toBe(initialMonth - 1);
      expect(component.currentYear).toBe(initialYear);
    }
  });

  it('should navigate to next month', () => {
    const initialMonth = component.currentMonth;
    const initialYear = component.currentYear;

    component.nextMonth();

    if (initialMonth === 11) {
      expect(component.currentMonth).toBe(0);
      expect(component.currentYear).toBe(initialYear + 1);
    } else {
      expect(component.currentMonth).toBe(initialMonth + 1);
      expect(component.currentYear).toBe(initialYear);
    }
  });

  it('should select a date', () => {
    const testDate = new Date();
    component.selectDate(testDate);
    expect(component['tempSelectedDate']).toEqual(testDate);
  });

  it('should save selected date and emit event', () => {
    const testDate = new Date();
    spyOn(component.selectedDateChange, 'emit');
    spyOn(component.dateChange, 'emit');

    component.selectDate(testDate);
    component.selectedHour = 14;
    component.selectedMinute = 30;
    component.saveDate();

    expect(component.selectedDate?.getHours()).toBe(14);
    expect(component.selectedDate?.getMinutes()).toBe(30);
    expect(component.selectedDateChange.emit).toHaveBeenCalled();
    expect(component.dateChange.emit).toHaveBeenCalled();
    expect(component.showCalendar).toBeFalse();
  });

  it('should validate hour input', () => {
    component.selectedHour = 25;
    component.validateHour();
    expect(component.selectedHour).toBe(23);

    component.selectedHour = -5;
    component.validateHour();
    expect(component.selectedHour).toBe(0);

    component.selectedHour = 10.7;
    component.validateHour();
    expect(component.selectedHour).toBe(10);
  });

  it('should validate minute input', () => {
    component.selectedMinute = 65;
    component.validateMinute();
    expect(component.selectedMinute).toBe(59);

    component.selectedMinute = -10;
    component.validateMinute();
    expect(component.selectedMinute).toBe(0);

    component.selectedMinute = 30.8;
    component.validateMinute();
    expect(component.selectedMinute).toBe(30);
  });

  it('should format time display correctly', () => {
    component.selectedHour = 9;
    component.selectedMinute = 5;
    component.formatTimeDisplay();

    expect(component['displayHour']).toBe('09');
    expect(component['displayMinute']).toBe('05');
  });

  it('should remove the due date', () => {
    spyOn(component.selectedDateChange, 'emit');
    spyOn(component.dateChange, 'emit');

    component.selectedDate = new Date();
    component.removeDueDate();

    expect(component.selectedDate).toBeNull();
    expect(component['tempSelectedDate']).toBeNull();
    expect(component.selectedDateChange.emit).toHaveBeenCalled();
    expect(component.dateChange.emit).toHaveBeenCalled();
    expect(component.showCalendar).toBeFalse();
  });

  it('should correctly determine if a date is selected', () => {
    const testDate = new Date();
    component.selectDate(testDate);

    expect(component.isSelected(testDate)).toBeTrue();

    const differentDate = new Date();
    differentDate.setDate(differentDate.getDate() + 1);
    expect(component.isSelected(differentDate)).toBeFalse();
  });

  it('should correctly determine if a date is today', () => {
    const today = new Date();
    expect(component.isToday(today)).toBeTrue();

    const notToday = new Date();
    notToday.setDate(notToday.getDate() + 1);
    expect(component.isToday(notToday)).toBeFalse();
  });

  it('should correctly determine if a date is in the current month', () => {
    const currentMonthDate = new Date(
      component.currentYear,
      component.currentMonth,
      15
    );
    expect(component.isSameMonth(currentMonthDate)).toBeTrue();

    const differentMonthDate = new Date(
      component.currentYear,
      (component.currentMonth + 1) % 12,
      15
    );
    expect(component.isSameMonth(differentMonthDate)).toBeFalse();
  });

  it('should handle input events for hour and minute', () => {
    const hourEvent = { target: { value: '14' } };
    component.onHourInput(hourEvent);
    expect(component.selectedHour).toBe(14);

    const minuteEvent = { target: { value: '45' } };
    component.onMinuteInput(minuteEvent);
    expect(component.selectedMinute).toBe(45);
  });
});
