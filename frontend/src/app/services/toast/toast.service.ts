import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { Toast } from 'src/app/models/toast.model';

@Injectable({
  providedIn: 'root',
})
export class ToastService {
  private toastsSubject = new BehaviorSubject<Toast[]>([]);
  toasts$ = this.toastsSubject.asObservable();
  private toastCounter = 0;

  private toastTimeoutIntervals: Map<number, any> = new Map<number, any>(); // Map to store toast timeout intervals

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
      timeout: duration,
      remainingTime: duration,
    };
    this.toastsSubject.next([...this.toasts, newToast]);

    // Dismiss toast after duration
    // setTimeout(() => {
    //   this.dismissToast(newToast);
    // }, duration);
  }

  dismissToast(toast: Toast): void {
    console.log('DismissToast Big function\n');
    toast.showsToast = false;
    clearInterval(this.toastTimeoutIntervals.get(toast.id)); // Clear interval associated with this toast
    this.toastTimeoutIntervals.delete(toast.id); // Remove interval id from map

    // Update the state to animate out the toast
    this.toastsSubject.next([...this.toasts]);
    // Remove the toast after animation
    setTimeout(() => {
      this.toastsSubject.next(this.toasts.filter((t) => t.id !== toast.id));
    }, 300); // Match the animation duration
  }
}
