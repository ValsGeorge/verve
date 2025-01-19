import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Label } from 'src/app/models/label.model';

@Component({
  selector: 'app-create-label',
  templateUrl: './create-label.component.html',
  styleUrls: ['./create-label.component.css'],
})
export class CreateLabelComponent {
  @Input() label!: Label;
  @Input() availableColors: string[] = [];
  @Output() save = new EventEmitter<Label>();
  @Output() cancel = new EventEmitter<void>();
}
