import {
  Component,
  Input,
  Output,
  EventEmitter,
  HostListener,
  ElementRef,
  ViewChild,
} from '@angular/core';

@Component({
  selector: 'app-dialog',
  templateUrl: './dialog.component.html',
  styleUrls: ['./dialog.component.css'],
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
    console.log('Confirmed');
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
}
