import {
  Component,
  OnInit,
  Input,
  Output,
  EventEmitter,
  HostListener,
  ChangeDetectionStrategy,
} from '@angular/core';
import {
  DisplayService,
  ViewType,
  TaskPropertiesVisibility,
} from '../../services/display/display.service';

@Component({
  selector: 'app-display',
  templateUrl: './display.component.html',
  styleUrls: ['./display.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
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

  @Input() boardId: string = '';

  currentView: ViewType = 'board';
  showCompactView: boolean = false;
  taskProperties: TaskPropertiesVisibility = {
    description: true,
    dueDate: true,
    labels: true,
    members: true,
  };

  constructor(private displayService: DisplayService) {}

  ngOnInit() {
    this.displayService.displaySettings$.subscribe((settings) => {
      const boardSettings = settings[this.boardId] || {
        viewType: 'board',
        compactView: false,
        taskProperties: {
          description: true,
          dueDate: true,
          labels: true,
          members: true,
        },
      };
      this.currentView = boardSettings.viewType;
      this.showCompactView = boardSettings.compactView;
      this.taskProperties = boardSettings.taskProperties;
    });
  }

  setView(view: ViewType) {
    this.displayService.setViewType(view, this.boardId);
  }

  toggleCompactView() {
    this.showCompactView = !this.showCompactView;
    this.displayService.setCompactView(this.showCompactView, this.boardId);
  }

  toggleTaskProperty(property: keyof TaskPropertiesVisibility) {
    const updatedProperties = {
      ...this.taskProperties,
      [property]: !this.taskProperties[property],
    };
    this.displayService.setTaskPropertyVisibility(
      updatedProperties,
      this.boardId
    );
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
