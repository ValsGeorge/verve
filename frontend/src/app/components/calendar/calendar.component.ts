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
    // Initialize tempSelectedDate when selectedDate changes
    this.tempSelectedDate = this._selectedDate;
  }
  get selectedDate(): Date | null {
    return this._selectedDate;
  }
  private _selectedDate: Date | null = new Date();
  private tempSelectedDate: Date | null = new Date(); // Initialize with default date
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

    const totalDays =
      Math.ceil((firstDay.getDay() + lastDay.getDate()) / 7) * 7;

    this.weeks = Array(Math.ceil(totalDays / 7))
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
    this.tempSelectedDate = date;
  }

  saveDate() {
    if (this.tempSelectedDate) {
      this.selectedDate = this.tempSelectedDate;
      this.selectedDateChange.emit(this.tempSelectedDate);
      this.dateChange.emit(this.tempSelectedDate);
    }
    this.showCalendar = false;
  }

  cancelDate() {
    this.tempSelectedDate = this.selectedDate;
    this.showCalendar = false;
  }

  isSelected(date: Date): boolean {
    if (!this.tempSelectedDate || !(this.tempSelectedDate instanceof Date))
      return false;
    return this.tempSelectedDate.toDateString() === date.toDateString();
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

  removeDueDate() {
    this.selectedDate = null;
    this.tempSelectedDate = null;
    this.selectedDateChange.emit(null as any);
    this.dateChange.emit(null as any);
    this.showCalendar = false;
  }
}
