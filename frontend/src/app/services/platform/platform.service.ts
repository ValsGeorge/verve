import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';

@Injectable({
  providedIn: 'root',
})
export class PlatformService {
  private isNative: boolean;

  constructor() {
    this.isNative = Capacitor.isNativePlatform();
  }

  /**
   * Check if the app is running on a native mobile platform
   */
  isNativePlatform(): boolean {
    return this.isNative;
  }

  /**
   * Check if the app is running on Android
   */
  isAndroid(): boolean {
    return Capacitor.getPlatform() === 'android';
  }

  /**
   * Check if the app is running on iOS
   */
  isIOS(): boolean {
    return Capacitor.getPlatform() === 'ios';
  }

  /**
   * Check if the app is running on web
   */
  isWeb(): boolean {
    return Capacitor.getPlatform() === 'web';
  }

  /**
   * Get the current platform
   */
  getPlatform(): string {
    return Capacitor.getPlatform();
  }

  /**
   * Check if the device has a small screen (mobile)
   */
  isMobile(): boolean {
    return window.innerWidth <= 768;
  }

  /**
   * Get screen dimensions
   */
  getScreenDimensions(): { width: number; height: number } {
    return {
      width: window.innerWidth,
      height: window.innerHeight,
    };
  }

  /**
   * Check if the device is in landscape mode
   */
  isLandscape(): boolean {
    return window.innerWidth > window.innerHeight;
  }

  /**
   * Check if the device supports touch
   */
  isTouchDevice(): boolean {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  }
}
