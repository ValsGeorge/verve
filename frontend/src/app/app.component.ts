import { Component } from '@angular/core';
import { LightdarkService } from 'src/app/services/lightdark/lightdark.service';
import { AuthService } from './services/auth/auth.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent {
  title = 'Verve';

  isLoading = true;
  constructor(
    private lightdarkService: LightdarkService,
    private authService: AuthService
  ) {}
  ngOnInit(): void {
    this.authService.refreshToken().subscribe({
      next: (res) => {
        console.log('Refresh token response', res);
      },
      error: (err) => {
        console.log('Refresh token error', err);
      },
    });

    // Check if the user has a theme preference
    const themes = ['light', 'dark', 'darker'];
    const themeColor = localStorage.getItem('themeColor') || 'dark';

    if (!themes.includes(themeColor)) {
      localStorage.setItem('themeColor', 'dark');
      this.lightdarkService.toggleTheme('dark');
    } else {
      this.lightdarkService.toggleTheme(themeColor);
    }
    this.isLoading = false;
  }

  toggleTheme(color: string): void {
    this.lightdarkService.toggleTheme(color);
  }
}
