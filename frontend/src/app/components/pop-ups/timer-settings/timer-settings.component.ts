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

  @Output() modalClosed = new EventEmitter<void>();

  timer: Timer = {
    id: '',
    work_hours: 0,
    work_minutes: 0,
    work_seconds: 0,
    break_hours: 0,
    break_minutes: 0,
    break_seconds: 0,
    user: '',
  };

  showDialog() {
    this.visible = true;
  }

  save() {
    // this.timerService.updateTimer(this.timer).subscribe((res) => {});
    this.timerService.updateTimer(this.timer).subscribe((res) => {});

    this.closeDialog();
  }

  closeDialog() {
    this.visible = false;
    this.modalClosed.emit();
  }
}
