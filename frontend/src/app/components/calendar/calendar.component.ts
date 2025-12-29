import {
  Component,
  EventEmitter,
  Input,
  Output,
  OnInit,
  HostListener,
  ChangeDetectionStrategy,
} from '@angular/core';
import { Task } from 'src/app/models/task.model';

@Component({
  selector: 'app-calendar',
  templateUrl: './calendar.component.html',
  styleUrls: ['./calendar.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CalendarComponent implements OnInit {
  @Input()
  set selectedDate(value: Date | string | null) {
    if (typeof value === 'string') {
      this._selectedDate = new Date(value);
    } else {
      this._selectedDate = value;
    }
    this.tempSelectedDate = this._selectedDate;
    if (this._selectedDate) {
      this.selectedHour = this._selectedDate.getHours();
      this.selectedMinute = this._selectedDate.getMinutes();
    } else {
      this.selectedHour = new Date().getHours();
      this.selectedMinute = 0;
    }
    this.formatTimeDisplay();
  }

  @Input() backgroundStyle: string = 'bg-neutral';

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

  selectedHour: number = new Date().getHours();
  selectedMinute: number = 0;

  displayHour: string = '00';
  displayMinute: string = '00';

  mouseX: number = 0;
  mouseY: number = 0;
  popupWidth: number = 300;
  popupHeight: number = 450;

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
      this.tempSelectedDate.setHours(this.selectedHour, this.selectedMinute);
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

  openCalendar(event: MouseEvent) {
    this.mouseX = event.clientX;
    this.mouseY = event.clientY;
    this.showCalendar = true;
  }

  getPopupStyle() {
    let left = this.mouseX;
    let top = this.mouseY;

    // Get viewport dimensions
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    // Adjust horizontal position if popup would overflow right edge
    if (left + this.popupWidth > viewportWidth) {
      left = viewportWidth - this.popupWidth - 10; // 10px margin
    }

    // Adjust horizontal position if popup would overflow left edge
    if (left < 10) {
      left = 10;
    }

    // Adjust vertical position if popup would overflow bottom edge
    if (top + this.popupHeight > viewportHeight) {
      top = viewportHeight - this.popupHeight - 10; // 10px margin
    }

    // Adjust vertical position if popup would overflow top edge
    if (top < 10) {
      top = 10;
    }

    return {
      left: `${left}px`,
      top: `${top}px`,
    };
  }

  validateHour() {
    if (this.selectedHour < 0) this.selectedHour = 0;
    if (this.selectedHour > 23) this.selectedHour = 23;
    this.selectedHour = Math.floor(this.selectedHour);
  }

  validateMinute() {
    if (this.selectedMinute < 0) this.selectedMinute = 0;
    if (this.selectedMinute > 59) this.selectedMinute = 59;
    this.selectedMinute = Math.floor(this.selectedMinute);
  }

  formatTimeDisplay() {
    this.displayHour = this.selectedHour.toString().padStart(2, '0');
    this.displayMinute = this.selectedMinute.toString().padStart(2, '0');
  }

  onHourInput(event: any) {
    const value = parseInt(event.target.value);
    if (!isNaN(value)) {
      this.selectedHour = value;
      this.validateHour();
    }
    this.formatTimeDisplay();
  }

  onMinuteInput(event: any) {
    const value = parseInt(event.target.value);
    if (!isNaN(value)) {
      this.selectedMinute = value;
      this.validateMinute();
    }
    this.formatTimeDisplay();
  }

  @HostListener('keydown', ['$event'])
  handleEnterKey(event: KeyboardEvent) {
    if (this.showCalendar && event.key === 'Enter') {
      event.preventDefault();
      event.stopPropagation();
      this.saveDate();
    }
  }
}
