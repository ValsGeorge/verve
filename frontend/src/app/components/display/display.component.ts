import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  HostListener,
} from '@angular/core';
import {
  DisplayService,
  ViewType,
  SortType,
} from '../../services/display/display.service';

@Component({
  selector: 'app-display',
  templateUrl: './display.component.html',
  styleUrls: ['./display.component.scss'],
})
export class DisplayComponent implements OnInit {
  @Input() set visible(value: boolean) {
    if (this._visible !== value) {
      this._visible = value;
    }
  }
  get visible(): boolean {
    return this._visible;
  }
  private _visible: boolean = false;

  @Input() x: number = 0;
  @Input() y: number = 0;
  @Output() visibleChange = new EventEmitter<boolean>();

  currentView: ViewType = 'board';
  showCompactView: boolean = false;
  currentSort: SortType = 'none';

  sortOptions: { value: SortType; label: string }[] = [
    { value: 'none', label: 'None' },
    { value: 'dueDate', label: 'Due Date' },
    { value: 'labels', label: 'Labels' },
    { value: 'owner', label: 'Owner' },
    { value: 'completed', label: 'Completion Status' },
  ];

  constructor(private displayService: DisplayService) {}

  ngOnInit() {
    this.displayService.viewType$.subscribe((viewType) => {
      this.currentView = viewType;
    });
    this.displayService.compactView$.subscribe((isCompact) => {
      this.showCompactView = isCompact;
    });
    this.displayService.sortType$.subscribe((sortType) => {
      this.currentSort = sortType;
    });
  }

  setView(view: ViewType) {
    this.displayService.setViewType(view);
  }

  toggleCompactView() {
    this.showCompactView = !this.showCompactView;
    this.displayService.setCompactView(this.showCompactView);
  }

  setSort(sort: SortType) {
    this.displayService.setSortType(sort);
  }

  close() {
    this.visible = false;
    this.visibleChange.emit(false);
  }

  @HostListener('document:click', ['$event'])
  handleClickOutside(event: MouseEvent) {
    if (!this._visible) return;

    const clickedElement = event.target as HTMLElement;
    if (
      !clickedElement.closest('.display-container') &&
      !clickedElement.closest('[data-display-trigger]')
    ) {
      this.close();
    }
  }
}
