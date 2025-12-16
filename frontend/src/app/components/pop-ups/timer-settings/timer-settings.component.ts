import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import { error } from 'console';
import { Timer } from 'src/app/models/timer.model';
import { TimerService } from 'src/app/services/timer/timer.service';
import { ToastService } from 'src/app/services/toast/toast.service';

@Component({
  selector: 'app-timer-settings',
  templateUrl: './timer-settings.component.html',
  styleUrls: ['./timer-settings.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimerSettingsComponent implements OnChanges {
  constructor(
    private timerService: TimerService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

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

  // Store original values to restore on cancel
  private originalTimer: Timer | null = null;
  private originalBoardTimer: Timer | null = null;

  @Output() modalClosed = new EventEmitter<void>();

  ngOnChanges(changes: SimpleChanges): void {
    // When dialog becomes visible, store the original values
    if (changes['visible'] && changes['visible'].currentValue === true) {
      this.originalTimer = { ...this.timer };
      this.originalBoardTimer = { ...this.boardTimer };
    }
  }

  setActiveTab(tab: 'personal' | 'board') {
    this.activeTab = tab;
  }

  private formatTimerDuration(
    hours: number,
    minutes: number,
    seconds: number
  ): string {
    const parts: string[] = [];

    if (hours > 0) {
      parts.push(`${hours} ${hours === 1 ? 'hour' : 'hours'}`);
    }
    if (minutes > 0) {
      parts.push(`${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`);
    }
    if (seconds > 0) {
      parts.push(`${seconds} ${seconds === 1 ? 'second' : 'seconds'}`);
    }

    if (parts.length === 0) {
      return '0 seconds';
    } else if (parts.length === 1) {
      return parts[0];
    } else if (parts.length === 2) {
      return `${parts[0]} and ${parts[1]}`;
    } else {
      return `${parts[0]}, ${parts[1]} and ${parts[2]}`;
    }
  }

  private getTotalSeconds(
    hours: number,
    minutes: number,
    seconds: number
  ): number {
    return hours * 3600 + minutes * 60 + seconds;
  }

  save() {
    const targetTimer =
      this.activeTab === 'personal' ? this.timer : this.boardTimer;
    const totalSeconds = this.getTotalSeconds(
      targetTimer.workHours,
      targetTimer.workMinutes,
      targetTimer.workSeconds
    );

    // Validate minimum 1 minute (60 seconds)
    if (totalSeconds < 60) {
      this.toastService.showToast(
        'error-toast',
        'Error',
        'Timer must be at least 1 minute'
      );
      return;
    }

    // Update original values so closeDialog doesn't restore old values
    this.originalTimer = { ...this.timer };
    this.originalBoardTimer = { ...this.boardTimer };

    if (this.activeTab === 'personal') {
      this.timerService.updatePersonalTimer(this.timer).subscribe({
        next: (response: any) => {
          const duration = this.formatTimerDuration(
            this.timer.workHours,
            this.timer.workMinutes,
            this.timer.workSeconds
          );
          this.toastService.showToast(
            'success-toast',
            'Success',
            `Timer updated to ${duration}`
          );
          console.log('Personal timer updated to: ', this.timer);
        },
        error: (err: any) => {
          this.toastService.showToast(
            'error-toast',
            'Error',
            'There was an error updating the timer'
          );
        },
      });
    } else {
      this.timerService.updateBoardTimer(this.boardTimer).subscribe({
        next: (response: any) => {
          const duration = this.formatTimerDuration(
            this.boardTimer.workHours,
            this.boardTimer.workMinutes,
            this.boardTimer.workSeconds
          );
          this.toastService.showToast(
            'success-toast',
            'Success',
            `Board timer updated to ${duration}`
          );
          console.log('Board timer updated to: ', this.boardTimer);
        },
        error: (err: any) => {
          this.toastService.showToast(
            'error-toast',
            'Error',
            'There was an error updating the board timer'
          );
        },
      });
    }
    this.closeDialog();
  }

  closeDialog() {
    // Restore original values when closing without saving
    if (this.originalTimer) {
      Object.assign(this.timer, this.originalTimer);
    }
    if (this.originalBoardTimer) {
      Object.assign(this.boardTimer, this.originalBoardTimer);
    }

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
    let parsedValue = value || 0;

    // Clamp values based on property type
    const maxValue = property.includes('Hours') ? 99 : 60;
    parsedValue = Math.min(Math.max(parsedValue, 0), maxValue);

    const targetTimer =
      this.activeTab === 'personal' ? this.timer : this.boardTimer;

    // Only update if the value needs clamping - this forces the input to refresh
    if (value !== parsedValue) {
      // Temporarily set to a different value to force Angular to detect the change
      targetTimer[property] = -1;
      this.cdr.detectChanges();
    }

    targetTimer[property] = parsedValue;
    this.cdr.detectChanges();
  }
}
