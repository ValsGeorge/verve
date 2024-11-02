import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class LightdarkService {
  toggleTheme(themeColor: string): void {
    const root = document.documentElement;
    root.classList.add(themeColor);
    localStorage.setItem('themeColor', themeColor);
  }
  getTheme(): string {
    return localStorage.getItem('themeColor') ?? '';
  }

  getAccentColor(): string {
    return localStorage.getItem('accentColor') ?? '';
  }

  setAccentColor(color: string): void {
    document.documentElement.style.setProperty('--accent', color);
    localStorage.setItem('accentColor', color);
  }
}
