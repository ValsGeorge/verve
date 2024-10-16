import { Component, ElementRef, HostListener, ViewChild } from '@angular/core';
import { User } from 'src/app/models/user.model';
import { AuthService } from 'src/app/services/auth/auth.service';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css'],
})
export class NavbarComponent {
  isSidePanelOpen = false;

  toggleSidePanel() {
    this.isSidePanelOpen = !this.isSidePanelOpen;
  }

  @ViewChild('sidePanel') sidePanel: ElementRef | undefined;

  @HostListener('document:click', ['$event'])
  closeSidePanel(event: Event): void {
    const target = event.target as HTMLElement;
    if (this.sidePanel) {
      const isInside = this.sidePanel.nativeElement.contains(target);

      if (this.isSidePanelOpen && !isInside && !target.closest('#menuToggle')) {
        this.isSidePanelOpen = false;
      }
    }
  }

  user: User = {
    id: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    profilePicture: '',
  };

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.getUser();
    this.authService.user$.subscribe((user) => {
      this.user = user;
    });
  }

  getUser() {
    this.authService.user$.subscribe({
      next: (user) => {
        this.user = user;
      },
      error: (error) => {
        console.log('error', error);
      },
    });
  }

  logout() {
    this.authService.logOut().subscribe(() => {
      console.log('Logged out');
    });
  }
}
