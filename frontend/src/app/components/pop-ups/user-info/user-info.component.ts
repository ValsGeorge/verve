import { Component, Input } from '@angular/core';
import { Message } from 'src/app/models/message.model';
import { User } from 'src/app/models/user.model';
import { AuthService } from 'src/app/services/auth/auth.service';
import { MessagesService } from 'src/app/services/messages/messages.service';

@Component({
  selector: 'app-user-info',
  templateUrl: './user-info.component.html',
  styleUrls: ['./user-info.component.css'],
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

    this.messagesService
      .fetchMessages(0)
      .then((messages) => {
        this.messages = messages;
      })
      .catch((err) => {
        console.error('Error fetching messages:', err);
      });
  }

  openInfo() {
    console.log('open');
    this.infoVisible = true;
  }

  closeInfo() {
    console.log('close');
    this.infoVisible = false;
  }

  logout() {
    this.authService.logOut().subscribe(() => {
      console.log('Logged out');
    });
  }

  themeVisibility() {
    console.log('themeVisibility', this.themeVisible);
    this.themeVisible = !this.themeVisible;
  }
}
