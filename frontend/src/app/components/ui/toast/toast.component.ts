import { Component, OnInit } from '@angular/core';
import {
  animate,
  state,
  style,
  transition,
  trigger,
} from '@angular/animations';
import { Toast } from 'src/app/models/toast.model';
import { ToastService } from 'src/app/services/toast/toast.service';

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
})
export class ToastComponent implements OnInit {
  isHovered = false; // Flag to track if any toast is hovered over

  constructor(public toastService: ToastService) {}

  ngOnInit(): void {
    this.toastService.toasts$.subscribe(() => {
      for (const toast of this.toastService.toasts) {
        this.startProgress(toast);
      }
    });
  }

  startProgress(toast: Toast): void {
    const intervalId = setInterval(() => {
      toast.timeout -= 100;
      if (toast.timeout <= 100) {
        clearInterval(intervalId);
        toast.timeout = 0;
        this.dismiss(toast);
      }
    }, 100);
  }

  calculateProgress(toast: Toast): number {
    if (!toast.timeout) return 0;
    return (toast.timeout / 5000) * 100;
  }

  dismiss(toast: any): void {
    this.toastService.dismissToast(toast);
  }
}
