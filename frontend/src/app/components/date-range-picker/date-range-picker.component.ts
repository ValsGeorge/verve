import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CalendarComponent } from '../calendar/calendar.component';

@Component({
  selector: 'app-date-range-picker',
  templateUrl: './date-range-picker.component.html',
})
export class DateRangePickerComponent extends CalendarComponent {
  @Input() startDate: Date | null = null;
  @Input() endDate: Date | null = null;
  @Output() rangeSelected = new EventEmitter<{ start: Date; end: Date }>();

  selectingStart = true;

  override selectDate(date: Date) {
    if (this.selectingStart) {
      this.startDate = date;
      this.selectingStart = false;
    } else {
      this.endDate = date;
      if (this.startDate && this.endDate) {
        // Ensure start date is before end date
        if (this.startDate > this.endDate) {
          [this.startDate, this.endDate] = [this.endDate, this.startDate];
        }
        this.rangeSelected.emit({
          start: this.startDate,
          end: this.endDate,
        });
      }
    }
  }

  isInRange(date: Date): boolean {
    if (!this.startDate || !this.endDate) return false;
    return date >= this.startDate && date <= this.endDate;
  }
}
