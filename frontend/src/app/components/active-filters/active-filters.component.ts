import {
  Component,
  Input,
  Output,
  EventEmitter,
  HostListener,
  OnInit,
  ChangeDetectionStrategy,
} from '@angular/core';
import {
  FilterOperator,
  FilterOption,
  FilterType,
  FilterGroup,
  FILTER_GROUPS,
} from 'src/app/models/filter.model';
import { Label } from 'src/app/models/label.model';
import { Task } from 'src/app/models/task.model';
import { FilterService } from 'src/app/services/filter/filter.service';

@Component({
  selector: 'app-active-filters',
  templateUrl: './active-filters.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActiveFiltersComponent implements OnInit {
  @Input() boardId: string = '';
  @Input() set currentFilterGroups(value: FilterGroup[] | null) {
    this._currentFilterGroups = value;
  }
  get currentFilterGroups(): FilterGroup[] | null {
    return this._currentFilterGroups;
  }
  private _currentFilterGroups: FilterGroup[] | null = null;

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

  constructor(private filterService: FilterService) {}

  ngOnInit() {
    // Load saved filters from storage
    const savedFilters = this.filterService.loadFiltersFromStorage(
      this.boardId
    );
    if (savedFilters !== null) {
      this.currentFilterGroups = savedFilters;
    }
  }

  getLabelFilters(): FilterOption[] {
    return (
      this.currentFilterGroups
        ?.flatMap((g) => g.activeOptions || [])
        .filter((f) => f.type === 'labels') || []
    );
  }

  getDueDateFilter(): FilterOption | undefined {
    return this.currentFilterGroups
      ?.flatMap((g) => g.activeOptions || [])
      .find((f) => f.type === 'dueDate');
  }

  getStatusFilter(): FilterOption | undefined {
    return this.currentFilterGroups
      ?.flatMap((g) => g.activeOptions || [])
      .find((f) => f.type === 'status');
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
      const filter = this.currentFilterGroups
        ?.find((g) => g.id === groupId)
        ?.activeOptions?.find((f) => f.type === type);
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
