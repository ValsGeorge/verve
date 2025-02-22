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
    console.log(
      'DateRangePicker Init - fromActiveFilters:',
      this.fromActiveFilters
    );
    console.log('Initial dates:', { start: this.startDate, end: this.endDate });
    console.log('Selected range:', this.selectedCustomRange);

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
    console.log('Selecting date:', date);
    if (this.selectingStart) {
      this.startDate = date;
      this.selectingStart = false;
    } else {
      this.endDate = date;
      if (this.startDate && this.endDate && this.startDate > this.endDate) {
        [this.startDate, this.endDate] = [this.endDate, this.startDate];
      }
    }
    console.log('Current range:', { start: this.startDate, end: this.endDate });
  }

  cancel() {
    this.startDate = null;
    this.endDate = null;
    this.selectingStart = true;
    this.rangeSelected.emit({ start: null, end: null });
  }

  isInRange(date: Date): boolean {
    if (!this.startDate || !this.endDate) return false;
    return date >= this.startDate && date <= this.endDate;
  }

  isRangeStart(date: Date): boolean {
    return this.startDate?.toDateString() === date.toDateString();
  }

  isRangeEnd(date: Date): boolean {
    return this.endDate?.toDateString() === date.toDateString();
  }
}
