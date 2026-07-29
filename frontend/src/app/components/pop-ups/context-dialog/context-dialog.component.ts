import {
  Component,
  Input,
  Output,
  EventEmitter,
  ChangeDetectionStrategy,
} from '@angular/core';

export interface ContextOption {
  label: string;
  action: () => void;
  icon?: string;
}

@Component({
  selector: 'app-context-dialog',
  templateUrl: './context-dialog.component.html',
  styleUrls: ['./context-dialog.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContextDialogComponent {
  @Input() options: ContextOption[] = [];
  @Input() x: number = 0;
  @Input() y: number = 0;
  @Input() visible: boolean = false;
  @Output() visibleChange = new EventEmitter<boolean>();

  closeDialog(): void {
    this.visible = false;
    this.visibleChange.emit(false);
  }
}
