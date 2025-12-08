import {
  Component,
  Input,
  Output,
  EventEmitter,
  HostListener,
  ElementRef,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';

@Component({
  selector: 'app-dialog',
  templateUrl: './dialog.component.html',
  styleUrls: ['./dialog.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DialogComponent {
  @Input() title: string = '';
  @Input() header: boolean = true; // Show header
  @Input() footer: boolean = true; // Show footer
  @Input() visible: boolean = false;
  @Input() position:
    | 'top-left'
    | 'center'
    | 'bottom-right'
    | 'top-right'
    | 'bottom-left'
    | 'top-center'
    | 'bottom-center' = 'center'; // Positioning
  @Input() modal: boolean = true; // Modal behavior (disable background interaction)
  @Input() closable: boolean = true; // Enable close button
  @Input() resizable: boolean = false; // Enable resizing
  @Input() style: any = {}; // Custom style
  @Input() closeOnClickOutside: boolean = true; // Close dialog on click outside
  @Input() nested: boolean = false; // Add this property

  // Computed property to determine if style is an object or string
  get isStyleObject(): boolean {
    return typeof this.style === 'object' && this.style !== null;
  }

  // Computed property to determine if custom background is provided
  get hasCustomBackground(): boolean {
    if (this.isStyleObject) {
      return (
        this.style &&
        (this.style['background-color'] || this.style['background'])
      );
    } else {
      // Check if the CSS class string contains background-related classes
      const styleString = this.style || '';
      return styleString.includes('bg-') || styleString.includes('background');
    }
  }

  @Output() onClose = new EventEmitter<void>(); // Event emitted when dialog closes

  @ViewChild('dialog', { static: true }) dialog!: ElementRef;
  isResizing = false; // Resizing state
  startX = 0;
  startY = 0;
  startWidth = 0;
  startHeight = 0;

  // Open dialog
  open() {
    this.visible = true;
  }

  // Close dialog
  close() {
    this.visible = false;
    this.onClose.emit();
  }

  // Confirm dialog action
  confirm() {
    this.close();
  }

  // Resizing logic
  onMouseDown(event: MouseEvent) {
    if (!this.resizable) return;
    this.isResizing = true;
    this.startX = event.clientX;
    this.startY = event.clientY;
    this.startWidth = this.dialog.nativeElement.offsetWidth;
    this.startHeight = this.dialog.nativeElement.offsetHeight;
    event.preventDefault();
  }

  @HostListener('document:mousemove', ['$event'])
  onMouseMove(event: MouseEvent) {
    if (this.isResizing) {
      const dx = event.clientX - this.startX;
      const dy = event.clientY - this.startY;
      this.dialog.nativeElement.style.width = `${this.startWidth + dx}px`;
      this.dialog.nativeElement.style.height = `${this.startHeight + dy}px`;
    }
  }

  @HostListener('document:mouseup')
  onMouseUp() {
    this.isResizing = false;
  }

  // Update the positioning classes
  get positionClasses() {
    // Always use fixed positioning for modals to ensure they're positioned relative to viewport
    return 'fixed left-0 right-0 top-0 bottom-0';
  }

  get alignmentClasses() {
    switch (this.position) {
      case 'top-left':
        return 'items-start justify-start';
      case 'top-center':
        return 'items-start justify-center';
      case 'top-right':
        return 'items-start justify-end';
      case 'bottom-left':
        return 'items-end justify-start';
      case 'bottom-center':
        return 'items-end justify-center';
      case 'bottom-right':
        return 'items-end justify-end';
      default: // center
        return 'items-center justify-center';
    }
  }
}
