import { Component } from '@angular/core';
import { LightdarkService } from 'src/app/services/lightdark/lightdark.service';
import { AuthService } from './services/auth/auth.service';
import { SocketService } from './services/socket/socket.service';
import { environment } from 'src/environments/environment';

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
    private authService: AuthService,
    private socketService: SocketService
  ) {}
  ngOnInit(): void {
    console.log('=== Environment Check ===');
    console.log('Environment:', environment.environmentName);
    console.log('Production:', environment.production);
    console.log('Base URL:', environment.baseUrl);
    console.log('Socket URL:', environment.socketUrl);
    console.log('=====================');

    this.authService.refreshToken().subscribe({
      next: (res) => {},
      error: (err) => {
        console.log(err);
      },
    });

    // Check if the user has a theme preference
    const themes = ['light', 'dark', 'darker'];
    const themeColor = localStorage.getItem('themeColor') || 'dark';

    const accentColor = localStorage.getItem('accentColor') || 'blue';

    if (!themes.includes(themeColor)) {
      localStorage.setItem('themeColor', 'dark');
      this.lightdarkService.toggleTheme('dark');
    } else {
      this.lightdarkService.toggleTheme(themeColor);
    }
    // Set accent color
    this.lightdarkService.setAccentColor(accentColor);

    this.isLoading = false;

    this.socketService.setupSocketConnection();
  }

  toggleTheme(color: string): void {
    this.lightdarkService.toggleTheme(color);
  }
  changeAccentColor(color: string): void {
    localStorage.setItem('accentColor', color);
    this.lightdarkService.setAccentColor(color);
  }
}
