import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  ChangeDetectionStrategy,
} from '@angular/core';
import { Label } from 'src/app/models/label.model';

@Component({
  selector: 'app-edit-label',
  templateUrl: './edit-label.component.html',
  styleUrls: ['./edit-label.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditLabelComponent implements OnInit {
  @Input() label!: Label;
  @Input() availableColors: string[] = [];
  @Output() save = new EventEmitter<Label>();
  @Output() cancel = new EventEmitter<void>();
  @Output() delete = new EventEmitter<void>();

  ngOnInit() {
    console.log('Initial label color:', this.label.color);
  }

  isColorSelected(color: string): boolean {
    const result = color.toLowerCase() === this.label.color.toLowerCase();
    console.log(`Comparing ${color} with ${this.label.color}: ${result}`);
    return result;
  }
}
