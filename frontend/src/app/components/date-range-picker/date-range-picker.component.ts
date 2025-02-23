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
    super.ngOnInit();

    // Use either the direct inputs or the selectedCustomRange
    if (this.fromActiveFilters) {
      this.startDate = this.startDate || this.selectedCustomRange.start;
      this.endDate = this.endDate || this.selectedCustomRange.end;
      this.selectingStart = false;
    } else {
      this.startDate = null;
      this.endDate = null;
      this.selectingStart = true;
    }
  }

  override selectDate(date: Date) {
    // If we have both dates and click a date before start, make it new start
    if (this.startDate && this.endDate && date < this.startDate) {
      this.startDate = date;
      return;
    }

    // If we have both dates and click a date after end, make it new end
    if (this.startDate && this.endDate && date > this.endDate) {
      this.endDate = date;
      return;
    }

    if (this.selectingStart) {
      this.startDate = date;
      this.endDate = null;
      this.selectingStart = false;
    } else {
      this.endDate = date;
      if (this.startDate && this.endDate && this.startDate > this.endDate) {
        [this.startDate, this.endDate] = [this.endDate, this.startDate];
      }
      this.selectingStart = true;
    }
  }

  cancel() {
    this.startDate = null;
    this.endDate = null;
    this.selectingStart = true;
    this.rangeSelected.emit({ start: null, end: null });
  }

  isInRange(date: Date): boolean {
    if (!this.startDate || !this.endDate) return false;
    return (
      date >= this.startDate &&
      date <= this.endDate &&
      !this.isRangeStart(date) &&
      !this.isRangeEnd(date)
    );
  }

  isRangeStart(date: Date): boolean {
    if (!this.startDate || !this.endDate) return false;
    return this.startDate.toDateString() === date.toDateString();
  }

  isRangeEnd(date: Date): boolean {
    if (!this.startDate || !this.endDate) return false;
    return this.endDate.toDateString() === date.toDateString();
  }
}
