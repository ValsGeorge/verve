import { Component, Input } from '@angular/core';
import { Message } from 'src/app/models/message.model';
import { Output } from '@angular/core';
import { EventEmitter } from '@angular/core';
import { ChangeDetectionStrategy } from '@angular/core';
@Component({
  selector: 'app-message-options',
  templateUrl: './message-options.component.html',
  styleUrls: ['./message-options.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MessageOptionsComponent {
  constructor() {}

  showOptions = false;

  @Input() message: any | undefined;
  @Output() editClick = new EventEmitter<void>();
  @Output() deleteClick = new EventEmitter<void>();

  editMessage(): void {
    this.editClick.emit();
  }

  deleteMessage(): void {
    this.deleteClick.emit();
  }
}
