import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Timer } from 'src/app/models/timer.model';
import { TimerService } from 'src/app/services/timer/timer.service';

@Component({
  selector: 'app-timer-settings',
  templateUrl: './timer-settings.component.html',
  styleUrls: ['./timer-settings.component.css'],
})
export class TimerSettingsComponent {
  constructor(private timerService: TimerService) {}

  @Input() visible: boolean = false;

  @Input() timer: Timer = {
    id: '',
    workHours: 0,
    workMinutes: 0,
    workSeconds: 0,
    breakHours: 0,
    breakMinutes: 0,
    breakSeconds: 0,
    user: '',
    autoRestart: false,
  };

  @Output() modalClosed = new EventEmitter<void>();

  save() {
    this.timerService.updatePersonalTimer(this.timer).subscribe((res) => {});
    this.closeDialog();
  }

  closeDialog() {
    this.visible = false;
    this.modalClosed.emit();
  }
}
