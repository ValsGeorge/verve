import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { Timer } from 'src/app/models/timer.model';
import { TimerService } from 'src/app/services/timer/timer.service';

@Component({
  selector: 'app-timer-settings',
  templateUrl: './timer-settings.component.html',
  styleUrls: ['./timer-settings.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimerSettingsComponent {
  constructor(private timerService: TimerService) {}

  @Input() visible: boolean = false;
  activeTab: 'personal' | 'board' = 'personal';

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

  @Input() boardTimer: Timer = {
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

  setActiveTab(tab: 'personal' | 'board') {
    this.activeTab = tab;
  }

  save() {
    if (this.activeTab === 'personal') {
      this.timerService.updatePersonalTimer(this.timer).subscribe(() => {});
    } else {
      this.timerService.updateBoardTimer(this.boardTimer).subscribe(() => {});
    }
    this.closeDialog();
  }

  closeDialog() {
    this.visible = false;
    this.modalClosed.emit();
  }

  formatTwoDigits(value: number): string {
    return value.toString().padStart(2, '0');
  }

  onInputChange(
    value: number,
    property: keyof Pick<
      Timer,
      | 'workHours'
      | 'workMinutes'
      | 'workSeconds'
      | 'breakHours'
      | 'breakMinutes'
      | 'breakSeconds'
    >
  ) {
    const parsedValue = value || 0;
    if (this.activeTab === 'personal') {
      this.timer[property] = parsedValue;
    } else {
      this.boardTimer[property] = parsedValue;
    }
  }
}
