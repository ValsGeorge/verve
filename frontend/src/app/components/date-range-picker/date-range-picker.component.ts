import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CalendarComponent } from '../calendar/calendar.component';

@Component({
  selector: 'app-date-range-picker',
  templateUrl: './date-range-picker.component.html',
})
export class DateRangePickerComponent extends CalendarComponent {
  @Input() startDate: Date | null = null;
  @Input() endDate: Date | null = null;
  @Output() rangeSelected = new EventEmitter<{
    start: Date | null;
    end: Date | null;
  }>();
  @Input() x: number = 0;
  @Input() y: number = 0;
  @Input() fromActiveFilters: boolean = false;

  @Input() selectedCustomRange: { start: Date | null; end: Date | null } = {
    start: null,
    end: null,
  };

  selectingStart = true;

  override ngOnInit() {
    console.log(
      'DateRangePicker Init - fromActiveFilters:',
      this.fromActiveFilters
    );

    // Initialize the calendar
    super.ngOnInit();

    // Use either the direct inputs or the selectedCustomRange
    if (this.fromActiveFilters && this.selectedCustomRange) {
      console.log('Initial dates:', this.selectedCustomRange);
      if (this.selectedCustomRange.start) {
        this.startDate = new Date(this.selectedCustomRange.start);
        this.startDate.setHours(0, 0, 0, 0);
      }
      if (this.selectedCustomRange.end) {
        this.endDate = new Date(this.selectedCustomRange.end);
        this.endDate.setHours(0, 0, 0, 0);
      }
      console.log('Selected range:', {
        start: this.startDate,
        end: this.endDate,
      });
      this.selectingStart = false;
    } else {
      this.startDate = null;
      this.endDate = null;
      this.selectingStart = true;
    }

    // If we have a start date, set the current month to that date
    if (this.startDate) {
      this.currentMonth = this.startDate.getMonth();
      this.currentYear = this.startDate.getFullYear();
      this.generateCalendar();
    }
  }

  override selectDate(date: Date) {
    console.log('Selecting date:', date);
    const selectedDate = new Date(date);
    selectedDate.setHours(0, 0, 0, 0);

    // If we have both dates
    if (this.startDate && this.endDate) {
      // If selected date is before start date, update start date
      if (selectedDate < this.startDate) {
        this.startDate = selectedDate;
        return;
      }
      // If selected date is after end date, update end date
      if (selectedDate > this.endDate) {
        this.endDate = selectedDate;
        return;
      }
      // If selected date is between start and end, start new selection
      this.startDate = selectedDate;
      this.endDate = null;
      this.selectingStart = false;
      return;
    }

    // If we only have start date
    if (this.startDate && !this.endDate) {
      // If selected date is before start date, update start date
      if (selectedDate < this.startDate) {
        this.startDate = selectedDate;
        return;
      }
      // Otherwise, set it as end date
      this.endDate = selectedDate;
      this.selectingStart = true;
      return;
    }

    // If we have no dates or only end date, set as start date
    this.startDate = selectedDate;
    this.endDate = null;
    this.selectingStart = false;

    console.log('Current range:', { start: this.startDate, end: this.endDate });
  }

  override isSelected(date: Date): boolean {
    if (!date) return false;
    const dateStr = date.toDateString();
    const startMatch = this.startDate
      ? this.startDate.toDateString() === dateStr
      : false;
    const endMatch = this.endDate
      ? this.endDate.toDateString() === dateStr
      : false;
    return startMatch || endMatch;
  }

  isInRange(date: Date): boolean {
    if (!this.startDate || !this.endDate || !date) return false;
    const dateTime = date.getTime();
    const startTime = new Date(this.startDate.setHours(0, 0, 0, 0)).getTime();
    const endTime = new Date(this.endDate.setHours(0, 0, 0, 0)).getTime();
    return dateTime > startTime && dateTime < endTime;
  }

  isRangeStart(date: Date): boolean {
    if (!this.startDate || !date) return false;
    const dateStr = date.toDateString();
    const startStr = new Date(
      this.startDate.setHours(0, 0, 0, 0)
    ).toDateString();
    return dateStr === startStr;
  }

  isRangeEnd(date: Date): boolean {
    if (!this.endDate || !date) return false;
    const dateStr = date.toDateString();
    const endStr = new Date(this.endDate.setHours(0, 0, 0, 0)).toDateString();
    return dateStr === endStr;
  }

  private isSameDay(date1: Date, date2: Date): boolean {
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    );
  }

  cancel() {
    this.startDate = null;
    this.endDate = null;
    this.selectingStart = true;
    this.rangeSelected.emit({ start: null, end: null });
  }
}
