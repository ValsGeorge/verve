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
  BackgroundSettings,
  BackgroundType,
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
  background: BackgroundSettings = {
    type: 'default',
  };
  backgroundColor: string = '#ffffff';
  backgroundImageUrl: string = '';
  showBackgroundOptions: boolean = false;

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
        background: {
          type: 'default',
        },
      };
      this.currentView = boardSettings.viewType;
      this.showCompactView = boardSettings.compactView;
      this.taskProperties = boardSettings.taskProperties;
      this.background = boardSettings.background || { type: 'default' };
      this.backgroundColor = this.background.color || '#ffffff';
      this.backgroundImageUrl = this.background.imageUrl || '';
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

  setBackgroundType(type: BackgroundType) {
    this.background.type = type;
    // Preserve existing values when switching types
    if (type === 'color' && !this.background.color) {
      this.background.color = this.backgroundColor;
    } else if (type === 'image' && !this.background.imageUrl) {
      this.background.imageUrl = this.backgroundImageUrl;
    }
    this.updateBackground();
  }

  updateBackgroundColor(color: string) {
    this.backgroundColor = color;
    this.background.color = color;
    this.updateBackground();
  }

  updateBackgroundImageUrl(url: string) {
    this.backgroundImageUrl = url;
    this.background.imageUrl = url;
    this.updateBackground();
  }

  handleFileUpload(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('Image size must be less than 5MB');
        return;
      }

      // Convert to base64 or create object URL
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        this.backgroundImageUrl = result;
        this.background.imageUrl = result;
        this.background.type = 'image';
        this.updateBackground();
      };
      reader.readAsDataURL(file);
    }
  }

  private updateBackground() {
    this.displayService.setBackground(this.background, this.boardId);
  }

  toggleBackgroundOptions() {
    this.showBackgroundOptions = !this.showBackgroundOptions;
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
