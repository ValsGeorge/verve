import { Component } from '@angular/core';
import { LightdarkService } from 'src/app/services/lightdark/lightdark.service';
import { Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-theme',
  templateUrl: './theme.component.html',
  styleUrls: ['./theme.component.css'],
})
export class ThemeComponent {
  @Input() themeVisible = false;
  @Output() themeVisibilityChange = new EventEmitter<boolean>();
  accentColor: string = localStorage.getItem('accentColor') || '#007bff'; // Default blue

  constructor(private themeService: LightdarkService) {}

  toggleThemeVisibility(): void {
    this.themeVisible = !this.themeVisible;
    this.themeVisibilityChange.emit(this.themeVisible);
  }

  toggleTheme(): void {
    const currentTheme =
      localStorage.getItem('themeColor') === 'light' ? 'dark' : 'light';
    localStorage.setItem('themeColor', currentTheme);
    this.themeService.toggleTheme(currentTheme);
  }

  changeAccentColorFromEvent(event: Event): void {
    const target = event.target as HTMLInputElement;
    if (target && target.value) {
      this.themeService.setAccentColor(target.value);
    }
  }
}
