import { Component, Input, Output, EventEmitter } from '@angular/core';
import { FilterOption, FilterType } from 'src/app/models/filter.model';
import { Label } from 'src/app/models/label.model';
import { Task } from 'src/app/models/task.model';

@Component({
  selector: 'app-active-filters',
  templateUrl: './active-filters.component.html',
})
export class ActiveFiltersComponent {
  @Input() currentFilters: FilterOption[] | null = null;
  @Input() labels: Label[] = [];
  @Output() filterRemoved = new EventEmitter<FilterType>();
  @Output() filterClicked = new EventEmitter<{
    type: FilterType;
    event: MouseEvent;
  }>();
  @Output() toggleOperator = new EventEmitter<{
    type: FilterType;
    filter: FilterOption;
  }>();
  @Output() clearAll = new EventEmitter<void>();

  getLabelFilters(): FilterOption[] {
    return this.currentFilters?.filter((f) => f.type === 'labels') || [];
  }

  getDueDateFilter(): FilterOption | undefined {
    return this.currentFilters?.find((f) => f.type === 'dueDate');
  }

  getStatusFilter(): FilterOption | undefined {
    return this.currentFilters?.find((f) => f.type === 'status');
  }

  getLabelName(labelId: string): string {
    const label = this.labels.find((l) => l.id === labelId);
    return label?.name || '';
  }
}
