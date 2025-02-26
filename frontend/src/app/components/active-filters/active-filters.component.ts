import {
  Component,
  Input,
  Output,
  EventEmitter,
  HostListener,
} from '@angular/core';
import {
  FilterOperator,
  FilterOption,
  FilterType,
  FILTER_GROUPS,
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
    customRange?: { start: Date | null; end: Date | null };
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

  @HostListener('document:click', ['$event'])
  handleClickOutside(event: MouseEvent) {
    // Only handle clicks if the popup is visible
    if (!this.showOperatorPopup) return;

    const clickedElement = event.target as HTMLElement;
    const operatorButton = clickedElement.closest('[data-operator-button]');
    const operatorPopup = clickedElement.closest('[data-operator-popup]');

    if (!operatorButton && !operatorPopup) {
      this.closeOperatorPopup();
    }
  }

  openOperatorPopup(event: MouseEvent, filter: FilterOption) {
    event.preventDefault();
    event.stopPropagation();

    // Close any existing popup first
    this.closeOperatorPopup();

    // Set the selected filter and show popup
    this.selectedFilter = filter;
    this.showOperatorPopup = true;
    // Position the popup
    const buttonRect = (event.target as HTMLElement).getBoundingClientRect();
    this.operatorPopupX = buttonRect.left;
    this.operatorPopupY = buttonRect.bottom + 5;
  }

  closeOperatorPopup() {
    this.showOperatorPopup = false;
    this.selectedFilter = null;
  }

  selectOperator(operator: string) {
    if (this.selectedFilter) {
      // Prevent event propagation
      event?.stopPropagation();

      // Update the operator locally first
      this.selectedFilter.operator = operator as FilterOperator;

      // Emit the change
      this.toggleOperator.emit({
        type: this.selectedFilter.type,
        filter: {
          ...this.selectedFilter,
          operator: operator as FilterOperator,
        },
      });

      // Close the popup
      this.closeOperatorPopup();
    }
  }

  handleFilterClick(type: FilterType, groupId: string, event: MouseEvent) {
    if (['dueDate', 'createdAt', 'updatedAt'].includes(type)) {
      const filter = this.currentFilters?.find((f) => f.groupId === groupId);
      if (filter?.id === 'customRange' && filter.customRange) {
        this.filterClicked.emit({
          type,
          groupId,
          event,
          customRange: filter.customRange,
        });
        return;
      }
    }
    this.filterClicked.emit({ type, groupId, event });
  }

  getAvailableOperators(
    filter: FilterOption
  ): { value: string; label: string }[] {
    // If the filter has defined operators, use those
    if (filter.operators) {
      return filter.operators.map((operator) => ({
        value: operator,
        label: this.formatOperatorLabel(operator),
      }));
    }

    // Fallback to default 'is' operator
    return [{ value: 'is', label: 'Is' }];
  }

  private formatOperatorLabel(operator: string): string {
    // Convert operator to a more readable format
    switch (operator) {
      case 'is not':
        return 'is not';
      case 'is any of':
        return 'is any of';
      case 'does not contain':
        return 'does not contain';
      default:
        return operator;
    }
  }

  // Add a new method to handle operator selection
  onOperatorClick(event: MouseEvent, operator: string) {
    event.preventDefault();
    event.stopPropagation();

    if (this.selectedFilter) {
      // Update the operator locally first
      this.selectedFilter.operator = operator as FilterOperator;

      // Emit the change
      this.toggleOperator.emit({
        type: this.selectedFilter.type,
        filter: {
          ...this.selectedFilter,
          operator: operator as FilterOperator,
        },
      });

      // Close the popup
      this.closeOperatorPopup();
    }
  }
}
