import { Component, ElementRef, HostListener, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { User } from 'src/app/models/user.model';
import { AuthService } from 'src/app/services/auth/auth.service';
import { BoardNameService } from 'src/app/services/board-name/board-name.service';
import { LightdarkService } from 'src/app/services/lightdark/lightdark.service';
import { UserInfoComponent } from '../pop-ups/user-info/user-info.component';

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

  navLinks = [
    { label: 'Verve', routerLink: '/', show: !this.user.username },
    {
      label: 'Verve',
      routerLink: '/boards',
      show: !!this.user.username,
    },
    { label: 'Register', routerLink: '/register', show: !this.user.username },
    { label: 'Login', routerLink: '/login', show: !this.user.username },
    {
      label: `Profile ${this.user.username}`,
      routerLink: '/profile',
      show: !!this.user.username,
    },
    {
      label: 'Logout',
      routerLink: '',
      show: !!this.user.username,
      action: 'logout',
    },
  ];

  @ViewChild(UserInfoComponent)
  userInfoComponent!: UserInfoComponent;

  bannerPosition: any = { top: 0, left: 0, right: 0 };
  showBanner = false;

  focusedLink: string | null = null;

  boardName = '';
  accentColor: string = localStorage.getItem('accentColor') || '#007bff'; // Default blue

  constructor(
    private authService: AuthService,
    private boardNameService: BoardNameService,
    private route: ActivatedRoute,
    private lightdarkService: LightdarkService
  ) {}

  ngOnInit(): void {
    this.getUser();
    this.authService.user$.subscribe((user) => {
      this.user = user;
      this.navLinks = [
        { label: 'Verve', routerLink: '/', show: !this.user.username },
        {
          label: 'Verve',
          routerLink: '/boards',
          show: !!this.user.username,
        },
        {
          label: 'Register',
          routerLink: '/register',
          show: !this.user.username,
        },
        { label: 'Login', routerLink: '/login', show: !this.user.username },
      ];
    });
    console.log('user', this.user);
    const boardId = this.route.snapshot.paramMap.get('boardId') as string;
    if (boardId) {
      this.boardNameService.getBoardInfo(boardId).subscribe((board: any) => {
        this.boardNameService.updateBoardName(board.name);
      });
    }
    this.boardNameService.boardName$.subscribe((boardName) => {
      this.boardName = boardName;
    });
  }

  getUser() {
    this.authService.user$.subscribe({
      next: (user) => {
        this.user = user;
        this.navLinks = [
          { label: 'Verve', routerLink: '/', show: !this.user.username },
          {
            label: 'Verve',
            routerLink: '/boards',
            show: !!this.user.username,
          },
          {
            label: 'Register',
            routerLink: '/register',
            show: !this.user.username,
          },
          { label: 'Login', routerLink: '/login', show: !this.user.username },
          {
            label: `Profile ${this.user.username}`,
            routerLink: '/profile',
            show: !!this.user.username,
          },
          {
            label: 'Logout',
            routerLink: '',
            show: !!this.user.username,
            action: 'logout',
          },
        ];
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

  position = { x: 0, y: 0 };
  opacity = 0;

  handleMouseMove(event: MouseEvent, link: string): void {
    const boardElement = (event.target as HTMLElement).closest('.board-card');
    if (boardElement) {
      const rect = boardElement.getBoundingClientRect();
      this.position = {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      };
    }
  }

  handleFocus(): void {
    this.opacity = 1;
  }

  handleBlur(): void {
    this.opacity = 0;
  }

  handleMouseEnter(focusedLink: string): void {
    this.focusedLink = focusedLink;
    this.opacity = 1;
  }

  handleMouseLeave(): void {
    this.opacity = 0;
  }

  toggleTheme(): void {
    const currentTheme =
      localStorage.getItem('themeColor') === 'light' ? 'dark' : 'light';
    localStorage.setItem('themeColor', currentTheme);
    this.lightdarkService.toggleTheme(currentTheme);
  }

  changeAccentColorFromEvent(event: Event): void {
    const target = event.target as HTMLInputElement;
    if (target && target.value) {
      this.lightdarkService.setAccentColor(target.value);
    }
  }
}
