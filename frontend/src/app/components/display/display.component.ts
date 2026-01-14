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
    timeSpent: true,
  };
  background: BackgroundSettings = {
    type: 'default',
  };
  backgroundColor: string = '#ffffff';
  backgroundImageUrl: string = '';
  showBackgroundOptions: boolean = false;

  // Predefined colors
  predefinedColors: { name: string; value: string }[] = [
    { name: 'White', value: '#ffffff' },
    { name: 'Light Gray', value: '#f3f4f6' },
    { name: 'Gray', value: '#6b7280' },
    { name: 'Dark Gray', value: '#374151' },
    { name: 'Black', value: '#000000' },
    { name: 'Blue', value: '#3b82f6' },
    { name: 'Light Blue', value: '#93c5fd' },
    { name: 'Dark Blue', value: '#1e40af' },
    { name: 'Green', value: '#10b981' },
    { name: 'Light Green', value: '#6ee7b7' },
    { name: 'Dark Green', value: '#047857' },
    { name: 'Red', value: '#ef4444' },
    { name: 'Light Red', value: '#fca5a5' },
    { name: 'Dark Red', value: '#991b1b' },
    { name: 'Purple', value: '#8b5cf6' },
    { name: 'Light Purple', value: '#c4b5fd' },
    { name: 'Pink', value: '#ec4899' },
    { name: 'Orange', value: '#f97316' },
  ];

  // Predefined Unsplash images (using specific photo IDs for reliability)
  predefinedImages: { name: string; url: string }[] = [
    {
      name: 'Nature',
      url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1920&q=80',
    },
    {
      name: 'Ocean',
      url: 'https://images.unsplash.com/photo-1505142468610-359e7d316be0?w=1920&q=80',
    },
    {
      name: 'Forest',
      url: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=1920&q=80',
    },
    {
      name: 'Sunset',
      url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80',
    },
    {
      name: 'Beach',
      url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1920&q=80',
    },
    {
      name: 'City',
      url: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=1920&q=80',
    },
    {
      name: 'Abstract',
      url: 'https://images.unsplash.com/photo-1557672172-298e090bd0f1?w=1920&q=80',
    },
    {
      name: 'Minimal',
      url: 'https://images.unsplash.com/photo-1557683316-973673baf926?w=1920&q=80',
    },
    {
      name: 'Workspace',
      url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1920&q=80',
    },
  ];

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
          timeSpent: true,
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

  selectPredefinedColor(color: string) {
    this.updateBackgroundColor(color);
    this.setBackgroundType('color');
  }

  selectPredefinedImage(imageUrl: string) {
    this.updateBackgroundImageUrl(imageUrl);
    this.setBackgroundType('image');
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
