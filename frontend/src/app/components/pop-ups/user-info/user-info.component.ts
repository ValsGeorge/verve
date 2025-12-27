import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Input,
} from '@angular/core';
import { Message } from 'src/app/models/message.model';
import { User } from 'src/app/models/user.model';
import { AuthService } from 'src/app/services/auth/auth.service';
import { MessagesService } from 'src/app/services/messages/messages.service';
import { LightdarkService } from 'src/app/services/lightdark/lightdark.service';

@Component({
  selector: 'app-user-info',
  templateUrl: './user-info.component.html',
  styleUrls: ['./user-info.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserInfoComponent {
  infoVisible = false;
  themeVisible = false;

  user: User = {
    id: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    profilePicture: '',
  };

  theme: string = '';

  messages: Message[] = [];

  constructor(
    private authService: AuthService,
    public lightdarkService: LightdarkService,
    private cdr: ChangeDetectorRef
  ) {
    this.authService.getUser().subscribe((user) => {
      this.user = user;
    });

    this.authService.user$.subscribe((user) => {
      this.user = user;
    });
    this.theme = this.lightdarkService.getTheme();
    console.log('Current theme:', this.theme);

    // Subscribe to accent color changes to trigger change detection
    this.lightdarkService.colorChange$.subscribe((color) => {
      console.log('Accent color changed to:', color);
      console.log('Is accent light (needs dark text):', this.isAccentLight());
      // Trigger change detection when accent color changes
      this.cdr.markForCheck();
    });
  }

  openInfo() {
    this.infoVisible = true;
    this.themeVisible = false;
  }

  closeInfo() {
    this.infoVisible = false;
    this.themeVisible = false;
  }

  logout() {
    this.authService.logOut().subscribe(() => {
      console.log('Logged out');
    });
  }

  themeVisibility() {
    this.themeVisible = !this.themeVisible;
  }

  onThemeVisibilityChange(visible: boolean) {
    this.themeVisible = visible;
  }

  closeTheme() {
    this.themeVisible = false;
  }

  getModalPosition(): 'center' | 'top-right' | 'top-center' {
    const isMobile = window.innerWidth <= 768;
    return isMobile ? 'top-center' : 'top-right';
  }

  getModalStyle(): string {
    const isMobile = window.innerWidth <= 768;

    if (isMobile) {
      // Mobile: Full width with padding and top margin for header
      return 'bg-secondary w-[calc(100vw-32px)] max-w-[400px] h-auto max-h-[80vh] mx-4 mt-16';
    } else {
      // Desktop: Fixed width
      return 'bg-secondary w-[320px] h-[400px] mr-4 mt-10';
    }
  }

  /**
   * Calculate relative luminance of a color
   * Based on WCAG 2.0 formula
   */
  private getLuminance(hexColor: string): number {
    // Remove # if present
    const hex = hexColor.replace('#', '');

    // Convert hex to RGB
    const r = parseInt(hex.substr(0, 2), 16) / 255;
    const g = parseInt(hex.substr(2, 2), 16) / 255;
    const b = parseInt(hex.substr(4, 2), 16) / 255;

    // Apply gamma correction
    const rLinear =
      r <= 0.03928 ? r / 12.92 : Math.pow((r + 0.055) / 1.055, 2.4);
    const gLinear =
      g <= 0.03928 ? g / 12.92 : Math.pow((g + 0.055) / 1.055, 2.4);
    const bLinear =
      b <= 0.03928 ? b / 12.92 : Math.pow((b + 0.055) / 1.055, 2.4);

    // Calculate luminance
    return 0.2126 * rLinear + 0.7152 * gLinear + 0.0722 * bLinear;
  }

  /**
   * Determine if we should use reverse text color based on accent brightness
   * Returns true if the accent is light (needs dark text), false if dark (needs light text)
   */
  isAccentLight(): boolean {
    // Read the accent color from CSS variable (current active value)
    const accentColor = getComputedStyle(document.documentElement)
      .getPropertyValue('--accent')
      .trim();

    if (!accentColor || accentColor.length < 6) {
      return false;
    }

    const luminance = this.getLuminance(accentColor);
    // If luminance > 0.5, the accent is light and needs dark text
    return luminance > 0.5;
  }

  /**
   * Get text color class for buttons with accent background
   * Only applies on hover when bg-color-accent is visible
   */
  getButtonTextColorClass(): string {
    // If accent is light, use dark text on hover; if accent is dark, use light text on hover
    return this.isAccentLight() ? 'hover:!text-black' : 'hover:!text-white';
  }
}
