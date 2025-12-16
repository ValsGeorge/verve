import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  HostListener,
  ViewChild,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { User } from 'src/app/models/user.model';
import { AuthService } from 'src/app/services/auth/auth.service';
import { BoardNameService } from 'src/app/services/board-name/board-name.service';
import { LightdarkService } from 'src/app/services/lightdark/lightdark.service';
import { UserInfoComponent } from '../pop-ups/user-info/user-info.component';
import { ModalPanelService } from 'src/app/services/modal-panel/modal-panel.service';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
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
  boardName = '';

  constructor(
    private authService: AuthService,
    private boardNameService: BoardNameService,
    private route: ActivatedRoute,
    private modalPanelService: ModalPanelService,
    private cdr: ChangeDetectorRef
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
    const boardId = this.route.snapshot.paramMap.get('boardId') as string;
    if (boardId) {
      this.boardNameService.getBoardInfo(boardId).subscribe((board: any) => {
        this.boardName = board.name;
        this.cdr.markForCheck();
      });
    }
    this.boardNameService.boardName$.subscribe((boardName) => {
      this.boardName = boardName;
      this.cdr.markForCheck();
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

  openNavbar() {
    this.modalPanelService.openNavbar('left');
  }
}
