import { Component, Input, Output, EventEmitter } from '@angular/core';
import {
  FilterOperator,
  FilterOption,
  FilterType,
} from 'src/app/models/filter.model';
import { Label } from 'src/app/models/label.model';
import { Task } from 'src/app/models/task.model';

@Component({
  selector: 'app-active-filters',
  templateUrl: './active-filters.component.html',
})
export class ActiveFiltersComponent {
  @Input() currentFilters: FilterOption[] | null = null;
  @Input() labels: Label[] = [];
  @Output() filterRemoved = new EventEmitter<string>();
  @Output() filterClicked = new EventEmitter<{
    type: FilterType;
    event: MouseEvent;
  }>();
  @Output() toggleOperator = new EventEmitter<{
    type: FilterType;
    filter: FilterOption;
  }>();
  @Output() clearAll = new EventEmitter<void>();

  showOperatorPopup = false;
  operatorPopupX = 0;
  operatorPopupY = 0;
  selectedFilter: FilterOption | null = null;

  getFilterGroups(): { [groupId: string]: FilterOption[] } {
    if (!this.currentFilters) return {};

    return this.currentFilters.reduce(
      (groups: { [groupId: string]: FilterOption[] }, filter) => {
        if (filter.groupId) {
          if (!groups[filter.groupId]) {
            groups[filter.groupId] = [];
          }
          groups[filter.groupId].push(filter);
        }
        return groups;
      },
      {}
    );
  }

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

  openOperatorPopup(event: MouseEvent, filter: FilterOption) {
    event.preventDefault();
    event.stopPropagation();

    this.selectedFilter = filter;
    this.showOperatorPopup = true;
    this.operatorPopupX = event.clientX;
    this.operatorPopupY = event.clientY;
  }

  closeOperatorPopup() {
    this.showOperatorPopup = false;
    this.selectedFilter = null;
  }

  selectOperator(operator: string) {
    if (this.selectedFilter) {
      this.toggleOperator.emit({
        type: this.selectedFilter.type,
        filter: {
          ...this.selectedFilter,
          operator: operator as FilterOperator,
        },
      });
    }
    this.closeOperatorPopup();
  }

  handleFilterClick(type: FilterType, event: MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.filterClicked.emit({ type, event });
  }
}
