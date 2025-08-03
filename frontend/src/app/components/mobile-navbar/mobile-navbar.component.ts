import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth/auth.service';
import { ModalPanelService } from '../../services/modal-panel/modal-panel.service';
import { User } from '../../models/user.model';

interface NavLink {
  icon: string;
  label: string;
  routerLink: string;
  show: boolean;
  action?: string;
}

@Component({
  selector: 'app-mobile-navbar',
  templateUrl: './mobile-navbar.component.html',
  styleUrls: ['./mobile-navbar.component.css'],
})
export class MobileNavbarComponent implements OnInit {
  user: User = {
    id: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    profilePicture: '',
  };

  navLinks: NavLink[] = [];

  constructor(
    private authService: AuthService,
    private router: Router,
    private modalPanelService: ModalPanelService
  ) {}

  ngOnInit(): void {
    this.getUser();
    this.authService.user$.subscribe((user) => {
      this.user = user;
      this.updateNavLinks();
    });
  }

  getUser() {
    this.authService.user$.subscribe({
      next: (user) => {
        this.user = user;
        this.updateNavLinks();
      },
      error: (error) => {
        console.log('error', error);
      },
    });
  }

  private updateNavLinks() {
    this.navLinks = [
      {
        label: 'Boards',
        routerLink: '/boards',
        show: !!this.user.username,
        icon: 'distribute',
      },
      {
        label: 'Profile',
        routerLink: '/profile',
        show: !!this.user.username,
        icon: 'user',
      },
      {
        label: 'Settings',
        routerLink: '/settings',
        show: !!this.user.username,
        icon: 'gear',
      },
      {
        label: 'Logout',
        routerLink: '',
        show: !!this.user.username,
        action: 'logout',
        icon: '',
      },
      {
        label: 'Login',
        routerLink: '/login',
        show: !this.user.username,
        icon: '',
      },
      {
        label: 'Register',
        routerLink: '/register',
        show: !this.user.username,
        icon: '',
      },
    ];
  }

  handleNavClick(link: NavLink) {
    // Close the modal panel when any link is clicked
    this.modalPanelService.close();

    if (link.action === 'logout') {
      this.authService.logOut();
      this.router.navigate(['/login']);
    }
  }

  closeNavbar() {
    // Close the modal panel when clicking on header or footer
    this.modalPanelService.close();
  }
}
