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
  TaskAddonVisibility,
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
  taskAddons: TaskAddonVisibility = {
    description: true,
    dueDate: true,
    labels: true,
  };

  constructor(private displayService: DisplayService) {}

  ngOnInit() {
    this.displayService.viewType$.subscribe((viewType) => {
      this.currentView = viewType;
    });
    this.displayService.compactView$.subscribe((isCompact) => {
      this.showCompactView = isCompact;
    });
    this.displayService.taskAddons$.subscribe((addons) => {
      this.taskAddons = addons;
    });
  }

  setView(view: ViewType) {
    this.displayService.setViewType(view);
  }

  toggleCompactView() {
    this.showCompactView = !this.showCompactView;
    this.displayService.setCompactView(this.showCompactView);
  }

  toggleTaskAddon(addon: keyof TaskAddonVisibility) {
    const updatedAddons = {
      ...this.taskAddons,
      [addon]: !this.taskAddons[addon],
    };
    this.displayService.setTaskAddonVisibility(updatedAddons);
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
