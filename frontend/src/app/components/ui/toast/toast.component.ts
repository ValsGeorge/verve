import {
  Component,
  OnInit,
  OnDestroy,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
} from '@angular/core';
import {
  animate,
  state,
  style,
  transition,
  trigger,
} from '@angular/animations';
import { Toast } from 'src/app/models/toast.model';
import { ToastService } from 'src/app/services/toast/toast.service';
import { timer, Subscription } from 'rxjs';
import { takeWhile, tap } from 'rxjs/operators';

@Component({
  selector: 'app-toast',
  templateUrl: './toast.component.html',
  styleUrls: ['./toast.component.css'],
  animations: [
    trigger('toastTrigger', [
      state('open', style({ transform: 'translateY(0%)' })),
      state(
        'close',
        style({
          transform: 'translateY(-200%)',
          opacity: 0,
          height: '0px',
          minHeight: '0',
          padding: '0px',
        })
      ),
      transition('open <=> close', [animate('300ms ease-in-out')]),
    ]),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastComponent implements OnInit, OnDestroy {
  intervalSubscriptions: { [key: string]: Subscription } = {};

  constructor(
    public toastService: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.toastService.toasts$.subscribe((toasts) => {
      toasts.forEach((toast) => {
        if (!toast.paused && !this.intervalSubscriptions[toast.id]) {
          toast.remainingTime = toast.timeout;
          this.startProgress(toast);
        }
      });
    });
  }

  ngOnDestroy(): void {
    Object.keys(this.intervalSubscriptions).forEach((key) => {
      if (this.intervalSubscriptions[key]) {
        this.intervalSubscriptions[key].unsubscribe();
      }
    });
  }

  startProgress(toast: Toast): void {
    let startTime = Date.now();
    const originalTimeout = toast.timeout;

    const interval$ = timer(0, 100).pipe(
      takeWhile(() => toast.remainingTime > 0),
      tap(() => {
        if (!toast.paused) {
          const elapsed = Date.now() - startTime;
          toast.remainingTime = originalTimeout - elapsed;
          toast.progress = this.calculateProgress(toast, originalTimeout);
          this.cdr.markForCheck();
          if (toast.remainingTime <= 0) {
            this.dismiss(toast);
          }
        }
        if (toast.paused) {
          startTime = Date.now() - (originalTimeout - toast.remainingTime);
        }
      })
    );

    this.intervalSubscriptions[toast.id] = interval$.subscribe();
  }

  calculateProgress(toast: Toast, originalTimeout: number): number {
    if (!toast.remainingTime) return 0;
    return (toast.remainingTime / originalTimeout) * 100;
  }

  dismiss(toast: Toast): void {
    this.toastService.dismissToast(toast);
    if (this.intervalSubscriptions[toast.id]) {
      this.intervalSubscriptions[toast.id].unsubscribe();
      delete this.intervalSubscriptions[toast.id];
    }
  }

  pauseTimer(toast: Toast): void {
    toast.paused = true;
  }

  resumeTimer(toast: Toast): void {
    toast.paused = false;
  }

  getIconName(state: string): string {
    switch (state) {
      case 'success-toast':
        return 'success';
      case 'warning-toast':
        return 'warning';
      case 'error-toast':
        return 'error';
      case 'info-toast':
        return 'info';
      default:
        return 'info';
    }
  }
}
