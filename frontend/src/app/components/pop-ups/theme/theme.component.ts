import { Component } from '@angular/core';
import { LightdarkService } from 'src/app/services/lightdark/lightdark.service';

@Component({
  selector: 'app-theme',
  templateUrl: './theme.component.html',
  styleUrls: ['./theme.component.css'],
})
export class ThemeComponent {
  themeVisible = false;
  accentColor: string = localStorage.getItem('accentColor') || '#007bff'; // Default blue

  constructor(private themeService: LightdarkService) {}

  openTheme() {
    console.log('open');
    this.themeVisible = true;
  }

  closeTheme() {
    console.log('close');
    this.themeVisible = false;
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
