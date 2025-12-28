import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class LightdarkService {
  colorChangeSubject = new Subject<string>();
  colorChange$ = this.colorChangeSubject.asObservable();

  // Compute luminance for contrast calculations
  private getLuminance(hexColor: string): number {
    const hex = hexColor.replace('#', '');

    const r = parseInt(hex.substring(0, 2), 16) / 255;
    const g = parseInt(hex.substring(2, 4), 16) / 255;
    const b = parseInt(hex.substring(4, 6), 16) / 255;

    const rLinear =
      r <= 0.03928 ? r / 12.92 : Math.pow((r + 0.055) / 1.055, 2.4);
    const gLinear =
      g <= 0.03928 ? g / 12.92 : Math.pow((g + 0.055) / 1.055, 2.4);
    const bLinear =
      b <= 0.03928 ? b / 12.92 : Math.pow((b + 0.055) / 1.055, 2.4);

    return 0.2126 * rLinear + 0.7152 * gLinear + 0.0722 * bLinear;
  }

  // Determine if the current accent color is light enough to need dark text
  isAccentLight(): boolean {
    const accentColor =
      getComputedStyle(document.documentElement)
        .getPropertyValue('--accent')
        .trim() || this.getAccentColor();

    if (!accentColor || accentColor.length < 6) {
      return false;
    }

    return this.getLuminance(accentColor) > 0.5;
  }

  // Return a text class suitable for elements that sit on accent backgrounds
  getAccentTextClass(): string {
    return this.isAccentLight() ? 'hover:!text-black' : 'hover:!text-white';
  }

  toggleTheme(themeColor: string): void {
    const root = document.documentElement;

    // Always persist chosen option (light | dark | system)
    localStorage.setItem('themeColor', themeColor);

    // Remove existing theme classes to avoid conflicts
    root.classList.remove('light', 'dark');

    // Resolve system preference to actual class
    let appliedTheme = themeColor;
    if (themeColor === 'system') {
      const prefersDark =
        window.matchMedia &&
        window.matchMedia('(prefers-color-scheme: dark)').matches;
      appliedTheme = prefersDark ? 'dark' : 'light';
    }

    // Apply theme class
    if (appliedTheme === 'light' || appliedTheme === 'dark') {
      root.classList.add(appliedTheme);
    }

    // Emit a change so OnPush components can refresh accent-dependent UI
    const currentAccent =
      getComputedStyle(root).getPropertyValue('--accent').trim() ||
      this.getAccentColor();
    this.colorChangeSubject.next(currentAccent);
  }
  getTheme(): string {
    return localStorage.getItem('themeColor') ?? '';
  }

  getAccentColor(): string {
    return localStorage.getItem('accentColor') ?? '';
  }

  getTextOnAccentColor(): string {
    return localStorage.getItem('textOnAccentColor') ?? '';
  }

  setAccentColor(color: string): void {
    const root = document.documentElement;
    root.style.setProperty('--accent', color);
    localStorage.setItem('accentColor', color);

    this.colorChangeSubject.next(color);
  }
}
