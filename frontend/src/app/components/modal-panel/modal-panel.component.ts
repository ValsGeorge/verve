import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnDestroy,
  HostListener,
  ChangeDetectionStrategy,
} from '@angular/core';

export type SlideDirection = 'left' | 'right' | 'top' | 'bottom';
export type PanelContent = 'navbar' | 'timer' | 'custom';

@Component({
  selector: 'app-modal-panel',
  templateUrl: './modal-panel.component.html',
  styleUrls: ['./modal-panel.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModalPanelComponent implements OnInit, OnDestroy {
  @Input() visible: boolean = false;
  @Input() direction: SlideDirection = 'left';
  @Input() content: PanelContent = 'navbar';
  @Input() width: string = 'w-80'; // Default width for left/right panels
  @Input() height: string = 'h-full'; // Default height for top/bottom panels
  @Input() customContent: any = null; // For custom content
  @Input() showOverlay: boolean = true;
  @Input() closeOnOverlayClick: boolean = true;
  @Input() closeOnEscape: boolean = true;

  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() closed = new EventEmitter<void>();

  private subscriptions: any[] = [];

  constructor() {}

  ngOnInit() {
    // Add escape key listener
    if (this.closeOnEscape) {
      this.subscriptions.push(this.handleEscapeKey.bind(this));
    }
  }

  ngOnDestroy() {
    this.subscriptions.forEach((sub) => {
      if (typeof sub === 'function') {
        document.removeEventListener('keydown', sub);
      }
    });
  }

  @HostListener('document:keydown', ['$event'])
  handleEscapeKey(event: KeyboardEvent) {
    if (event.key === 'Escape' && this.visible && this.closeOnEscape) {
      this.close();
    }
  }

  close() {
    this.visible = false;
    this.visibleChange.emit(false);
    this.closed.emit();
  }

  onOverlayClick(event: Event) {
    if (this.closeOnOverlayClick && event.target === event.currentTarget) {
      this.close();
    }
  }

  onPanelClick(event: Event) {
    // Prevent clicks inside the panel from closing it
    event.stopPropagation();
  }

  getPanelClasses(): string {
    const baseClasses =
      'fixed z-50 bg-primary border-neutral shadow-lg transition-all duration-300 ease-in-out';

    switch (this.direction) {
      case 'left':
        return `${baseClasses} top-0 left-0 ${this.height} ${
          this.width
        } border-r transform ${
          this.visible ? 'translate-x-0' : '-translate-x-full'
        }`;
      case 'right':
        return `${baseClasses} top-0 right-0 ${this.height} ${
          this.width
        } border-l transform ${
          this.visible ? 'translate-x-0' : 'translate-x-full'
        }`;
      case 'top':
        return `${baseClasses} top-0 left-0 ${this.width} ${
          this.height
        } border-b transform ${
          this.visible ? 'translate-y-0' : '-translate-y-full'
        }`;
      case 'bottom':
        return `${baseClasses} bottom-0 left-0 ${this.width} ${
          this.height
        } border-t transform ${
          this.visible ? 'translate-y-0' : 'translate-y-full'
        }`;
      default:
        return `${baseClasses} top-0 left-0 ${this.height} ${
          this.width
        } border-r transform ${
          this.visible ? 'translate-x-0' : '-translate-x-full'
        }`;
    }
  }

  getOverlayClasses(): string {
    return `fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity duration-300 ${
      this.visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
    }`;
  }

  getContentClasses(): string {
    const baseClasses = 'h-full w-full overflow-y-auto';

    switch (this.content) {
      case 'navbar':
        return `${baseClasses} flex flex-col`;
      case 'timer':
        return `${baseClasses} flex flex-col justify-between p-4`;
      case 'custom':
        return `${baseClasses} p-4`;
      default:
        return `${baseClasses} flex flex-col`;
    }
  }
}
