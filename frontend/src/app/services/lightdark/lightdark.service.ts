import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class LightdarkService {
  colorChangeSubject = new Subject<string>();
  colorChange$ = this.colorChangeSubject.asObservable();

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
