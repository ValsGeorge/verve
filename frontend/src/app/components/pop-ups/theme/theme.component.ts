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
  accentColor: string = localStorage.getItem('accentColor') || '#5e6ad2'; // Default indigo

  constructor(private themeService: LightdarkService) {}

  toggleThemeVisibility(): void {
    this.themeVisible = !this.themeVisible;
    this.themeVisibilityChange.emit(this.themeVisible);
  }

  toggleTheme(theme: string): void {
    console.log('theme toggle:', theme);
    localStorage.setItem('themeColor', theme);
    this.themeService.toggleTheme(theme);
  }

  changeAccentColorFromEvent(event: Event): void {
    const target = event.target as HTMLInputElement;
    if (target && target.value) {
      this.themeService.setAccentColor(target.value);
    }
  }
}
