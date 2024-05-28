import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export const TOAST_STATE = {
  success: 'success-toast',
  warning: 'warning-toast',
  error: 'danger-toast',
  info: 'info-toast',
};

interface Toast {
  id: number;
  title: string;
  message: string;
  state: string;
  showsToast: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class ToastService {
  private toastsSubject = new BehaviorSubject<Toast[]>([]);
  toasts$ = this.toastsSubject.asObservable();
  private toastCounter = 0;

  constructor() {}

  get toasts(): Toast[] {
    return this.toastsSubject.getValue();
  }

  showToast(
    toastState: string,
    toastTitle: string,
    toastMessage: string,
    duration = 5000
  ): void {
    this.toastCounter++;
    const newToast: Toast = {
      id: this.toastCounter,
      state: toastState,
      title: toastTitle,
      message: toastMessage,
      showsToast: true,
    };
    this.toastsSubject.next([...this.toasts, newToast]);
    setTimeout(() => {
      this.dismissToast(newToast);
    }, duration);
  }

  dismissToast(toast: Toast): void {
    toast.showsToast = false;
    // Update the state to animate out the toast
    this.toastsSubject.next([...this.toasts]);
    // Remove the toast after animation
    setTimeout(() => {
      this.toastsSubject.next(this.toasts.filter((t) => t.id !== toast.id));
    }, 300); // Match the animation duration
  }
}
