import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { Message } from 'src/app/models/message.model';
import { User } from 'src/app/models/user.model';
import { AuthService } from 'src/app/services/auth/auth.service';
import { MessagesService } from 'src/app/services/messages/messages.service';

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

  messages: Message[] = [];

  constructor(
    private authService: AuthService,
    private messagesService: MessagesService
  ) {
    this.authService.getUser().subscribe((user) => {
      this.user = user;
    });

    this.authService.user$.subscribe((user) => {
      this.user = user;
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
}
