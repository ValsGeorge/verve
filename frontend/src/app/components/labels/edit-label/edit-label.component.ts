import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Label } from 'src/app/models/label.model';

@Component({
  selector: 'app-edit-label',
  templateUrl: './edit-label.component.html',
  styleUrls: ['./edit-label.component.css'],
})
export class EditLabelComponent {
  @Input() label!: Label;
  @Input() availableColors: string[] = [];
  @Output() save = new EventEmitter<Label>();
  @Output() cancel = new EventEmitter<void>();
}
