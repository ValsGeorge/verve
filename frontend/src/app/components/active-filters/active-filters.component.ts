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
  @Input() set currentFilters(value: FilterOption[] | null) {
    this._currentFilters = value;
    this.filterGroups = this.calculateFilterGroups();
  }
  get currentFilters(): FilterOption[] | null {
    return this._currentFilters;
  }
  private _currentFilters: FilterOption[] | null = null;

  filterGroups: { [groupId: string]: FilterOption[] } = {};

  @Input() labels: Label[] = [];
  @Output() filterRemoved = new EventEmitter<string>();
  @Output() filterClicked = new EventEmitter<{
    type: FilterType;
    groupId: string;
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

  private calculateFilterGroups(): { [groupId: string]: FilterOption[] } {
    if (!this._currentFilters) return {};

    return this._currentFilters.reduce(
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
    console.log('Opening operator popup');
    console.log('event', event);
    console.log('filter', filter);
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

  handleFilterClick(type: FilterType, groupId: string, event: MouseEvent) {
    console.log('handleFilterClick', type, groupId, event);
    event.preventDefault();
    event.stopPropagation();
    this.filterClicked.emit({ type, groupId, event });
  }
}
