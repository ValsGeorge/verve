import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { User } from 'src/app/models/user.model';
import { AuthService } from 'src/app/services/auth/auth.service';
import { ToastService } from 'src/app/services/toast/toast.service';
import {
  animate,
  state,
  style,
  transition,
  trigger,
} from '@angular/animations';

import { CategoryService } from 'src/app/services/category/category.service';
import { TaskService } from 'src/app/services/task/task.service';
import { SessionService } from 'src/app/services/session/session.service';
import { Category } from 'src/app/models/category.model';
import { Task } from 'src/app/models/task.model';
import { Session } from 'src/app/models/session.model';
import { callback } from 'chart.js/dist/helpers/helpers.core';
import { Tab } from 'src/app/models/tabs.model';
import { Router } from '@angular/router';
@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.css'],
  animations: [
    trigger('slideInOut', [
      state(
        'in',
        style({
          transform: 'translateY(0)',
          opacity: 1,
        })
      ),
      state(
        'out',
        style({
          transform: 'translateY(100%)',
          opacity: 0,
        })
      ),
      transition('in => out', [animate('0.5s ease-in')]),
      transition('out => in', [animate('0.5s ease-out')]),
    ]),
  ],
})
export class SettingsComponent {
  user: User = {
    id: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    profilePicture: '',
  };

  originalUser: User = {
    id: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    profilePicture: '',
  };
  accountForm: FormGroup;

  tabs: Tab[] = [
    {
      name: 'Account',
      subTabs: [
        {
          name: 'Profile',
          subTabs: [
            {
              name: 'Account',
              subTabs: [],
            },
            {
              name: 'Statistics',
              subTabs: [
                {
                  name: 'To do',
                  subTabs: [],
                },
                {
                  name: 'Session',
                  subTabs: [],
                },
              ],
            },
          ],
          route: '/profile',
        },
        {
          name: 'Security',
          subTabs: [],
          route: '/security',
        },
      ],
    },
    {
      name: 'General',
      subTabs: [],
    },
    {
      name: 'Option 3',
      subTabs: [],
    },
  ];

  selectedTab: Tab = this.tabs[0];
  selectedSubTab: Tab = this.tabs[0].subTabs[0];

  hovered: boolean = false;
  selectedFile: File | null = null;
  previewImage: string | ArrayBuffer | null = null;
  showSavePopup: boolean = false;

  @ViewChild('fileInput') fileInput!: ElementRef;

  isFormEdited: boolean = false;

  categories: Category[] = [];
  tasks: Task[] = [];
  sessions: Session[] = [];
  mostUsedCategory: any = null;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private toastService: ToastService,
    private categoryService: CategoryService,
    private taskService: TaskService,
    private sessionService: SessionService,
    private router: Router
  ) {
    this.accountForm = this.fb.group({
      id: '',
      username: '',
      email: '',
      currentPassword: '',
      password: '',
      confirmPassword: '',
      profilePicture: '',
    });

    this.getUser();

    this.accountForm.patchValue({
      id: this.user.id,
      username: this.user.username,
      email: this.user.email,
      password: this.user.password,
      confirmPassword: this.user.confirmPassword,
      profilePicture: this.user.profilePicture,
    });
  }

  ngOnInit(): void {
    this.selectTab(this.tabs[0]);
    this.selectSubTab(this.tabs[0].subTabs[0]);

    if (this.user) {
      this.originalUser = { ...this.user };

      this.accountForm.patchValue({
        id: this.user.id,
        username: this.user.username,
        email: this.user.email,
        password: this.user.password,
        confirmPassword: this.user.confirmPassword,
        profilePicture: this.user.profilePicture,
      });
    }
  }

  getUser() {
    this.authService.getUser().subscribe((user: any) => {
      this.user = user;
    });
  }

  selectTab(tab: Tab) {
    this.selectedTab = tab;
    this.selectSubTab(this.selectedTab.subTabs[0]);
  }

  selectSubTab(selectedSubTab: Tab) {
    this.selectedSubTab = selectedSubTab;
    if (selectedSubTab.route) {
      // Remove the leading slash from the route
      const routePath = selectedSubTab.route.replace('/', '');
      this.router.navigate(['settings', routePath]);
    }
  }
}
