import { Component, EventEmitter, Input, Output, OnInit } from '@angular/core';

@Component({
  selector: 'app-calendar',
  templateUrl: './calendar.component.html',
  styleUrls: ['./calendar.component.css'],
})
export class CalendarComponent implements OnInit {
  @Input()
  set selectedDate(value: Date | string | null) {
    if (typeof value === 'string') {
      this._selectedDate = new Date(value);
    } else {
      this._selectedDate = value;
    }
  }
  get selectedDate(): Date | null {
    return this._selectedDate;
  }
  private _selectedDate: Date | null = new Date();
  @Output() selectedDateChange = new EventEmitter<Date>();
  @Output() dateChange = new EventEmitter<Date>();

  currentDate = new Date();
  currentMonth: number = this.currentDate.getMonth();
  currentYear: number = this.currentDate.getFullYear();
  weeks: Date[][] = [];

  weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  months = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  showCalendar: boolean = false;

  ngOnInit() {
    this.generateCalendar();
  }

  generateCalendar() {
    const firstDay = new Date(this.currentYear, this.currentMonth, 1);
    const lastDay = new Date(this.currentYear, this.currentMonth + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());

    this.weeks = Array(6)
      .fill(null)
      .map(() => {
        return Array(7)
          .fill(null)
          .map(() => {
            const date = new Date(startDate);
            startDate.setDate(startDate.getDate() + 1);
            return date;
          });
      });
  }

  prevMonth() {
    if (this.currentMonth === 0) {
      this.currentMonth = 11;
      this.currentYear--;
    } else {
      this.currentMonth--;
    }
    this.generateCalendar();
  }

  nextMonth() {
    if (this.currentMonth === 11) {
      this.currentMonth = 0;
      this.currentYear++;
    } else {
      this.currentMonth++;
    }
    this.generateCalendar();
  }

  selectDate(date: Date) {
    this.selectedDate = date;
    this.selectedDateChange.emit(date);
    this.dateChange.emit(date);
    this.showCalendar = false;
  }

  isSelected(date: Date): boolean {
    if (!this.selectedDate || !(this.selectedDate instanceof Date))
      return false;
    return this.selectedDate.toDateString() === date.toDateString();
  }

  isToday(date: Date): boolean {
    return date.toDateString() === new Date().toDateString();
  }

  isSameMonth(date: Date): boolean {
    return date.getMonth() === this.currentMonth;
  }

  shouldShowDate(date: Date, week: Date[]): boolean {
    // Always show dates from current month
    if (this.isSameMonth(date)) {
      return true;
    }

    // Show dates from other months only if the week contains current month dates
    return week.some((d) => this.isSameMonth(d));
  }
}
