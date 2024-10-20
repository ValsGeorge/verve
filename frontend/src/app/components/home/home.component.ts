import { Component } from '@angular/core';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css'],
})
export class HomeComponent {
  constructor(private titleService: Title) {
    this.titleService.setTitle('Biscord');
  }

  currentAccentColor: string = '#1DA1F2'; // Default accent color

  changeAccentColor(color: string) {
    this.currentAccentColor = color;
    this.updateAccentColor();
  }

  updateAccentColor() {
    const root = document.documentElement;
    root.style.setProperty('--accent-color', this.currentAccentColor);
  }
}
