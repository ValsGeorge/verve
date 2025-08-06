import {
  Directive,
  ElementRef,
  HostListener,
  Input,
  Output,
  EventEmitter,
} from '@angular/core';
import { PlatformService } from '../services/platform/platform.service';

@Directive({
  selector: '[appMobileTouch]',
})
export class MobileTouchDirective {
  @Input() longPressDelay = 500;
  @Output() longPress = new EventEmitter();
  @Output() tap = new EventEmitter();
  @Output() swipe = new EventEmitter<{ direction: string; distance: number }>();

  private longPressTimer: any;
  private startX = 0;
  private startY = 0;
  private startTime = 0;

  constructor(
    private el: ElementRef,
    private platformService: PlatformService
  ) {}

  @HostListener('touchstart', ['$event'])
  onTouchStart(event: TouchEvent) {
    if (!this.platformService.isTouchDevice()) return;

    const touch = event.touches[0];
    this.startX = touch.clientX;
    this.startY = touch.clientY;
    this.startTime = Date.now();

    // Start long press timer
    this.longPressTimer = setTimeout(() => {
      this.longPress.emit();
    }, this.longPressDelay);
  }

  @HostListener('touchend', ['$event'])
  onTouchEnd(event: TouchEvent) {
    if (!this.platformService.isTouchDevice()) return;

    // Clear long press timer
    if (this.longPressTimer) {
      clearTimeout(this.longPressTimer);
      this.longPressTimer = null;
    }

    const touch = event.changedTouches[0];
    const endX = touch.clientX;
    const endY = touch.clientY;
    const endTime = Date.now();

    const deltaX = endX - this.startX;
    const deltaY = endY - this.startY;
    const deltaTime = endTime - this.startTime;

    // Check if it's a tap (short duration, small distance)
    if (deltaTime < 300 && Math.abs(deltaX) < 10 && Math.abs(deltaY) < 10) {
      this.tap.emit();
    }

    // Check if it's a swipe (longer distance)
    const minSwipeDistance = 50;
    if (
      Math.abs(deltaX) > minSwipeDistance ||
      Math.abs(deltaY) > minSwipeDistance
    ) {
      const direction = this.getSwipeDirection(deltaX, deltaY);
      const distance = Math.max(Math.abs(deltaX), Math.abs(deltaY));
      this.swipe.emit({ direction, distance });
    }
  }

  @HostListener('touchmove', ['$event'])
  onTouchMove(event: TouchEvent) {
    if (!this.platformService.isTouchDevice()) return;

    // Clear long press timer on movement
    if (this.longPressTimer) {
      clearTimeout(this.longPressTimer);
      this.longPressTimer = null;
    }
  }

  private getSwipeDirection(deltaX: number, deltaY: number): string {
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      return deltaX > 0 ? 'right' : 'left';
    } else {
      return deltaY > 0 ? 'down' : 'up';
    }
  }
}
