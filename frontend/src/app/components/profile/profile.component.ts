import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  OnInit,
  ViewChild,
  OnDestroy,
  ChangeDetectionStrategy,
} from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { UpdateUserBody, User } from 'src/app/models/user.model';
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
import { TabService } from 'src/app/services/tab/tab.service';
import { Observable, Subscription, of, switchMap, take } from 'rxjs';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css'],
  animations: [
    trigger('slideInOut', [
      state(
        'in',
        style({
          transform: 'translateY(0)',
          opacity: 1,
        }),
      ),
      state(
        'out',
        style({
          transform: 'translateY(100%)',
          opacity: 0,
        }),
      ),
      transition('in => out', [animate('0.5s ease-in')]),
      transition('out => in', [animate('0.5s ease-out')]),
    ]),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileComponent implements OnInit, OnDestroy {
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
    { name: 'Account', route: '/account' },
    { name: 'Statistics', route: '/statistics' },
    { name: 'To do', route: '/todo' },
    { name: 'Session', route: '/session' },
    { name: 'Option 3', route: '/option3' },
  ];

  selectedTab: Tab = this.tabs[0];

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

  private subscriptions: Subscription[] = [];

  showCropper = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private toastService: ToastService,
    private categoryService: CategoryService,
    private taskService: TaskService,
    private sessionService: SessionService,
    private tabService: TabService,
    private cdr: ChangeDetectorRef,
  ) {
    this.accountForm = this.fb.group({
      username: '',
      email: '',
      currentPassword: '',
      password: '',
      confirmPassword: '',
    });

    this.getUser();

    this.accountForm.patchValue({
      username: this.user.username,
      email: this.user.email,
      password: this.user.password,
      confirmPassword: this.user.confirmPassword,
    });
  }

  ngOnInit(): void {
    this.selectTab(this.tabs[0]);

    this.accountForm.statusChanges.subscribe((status) => {
      this.showSavePopup = this.accountForm.dirty;
    });

    if (this.user) {
      this.originalUser = { ...this.user };

      this.accountForm.patchValue({
        username: this.user.username,
        email: this.user.email,
        password: this.user.password,
        confirmPassword: this.user.confirmPassword,
      });
    }

    this.accountForm.valueChanges.subscribe((value) => {
      const isUsernameSame = value.username === this.originalUser.username;
      const isEmailSame = value.email === this.originalUser.email;
      const isPasswordsEmpty =
        !value.currentPassword && !value.password && !value.confirmPassword;

      this.isFormEdited =
        !isUsernameSame ||
        !isEmailSame ||
        !isPasswordsEmpty ||
        this.selectedFile !== null;
    });

    // Subscribe to tab changes
    this.subscriptions.push(
      this.tabService.selectedTab$.subscribe((tab) => {
        if (tab) {
          this.selectedTab = tab;
        }
      }),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
  }

  getUser() {
    this.authService.getUser().subscribe((user) => {
      this.user = user;
      this.getProfilePicture();
    });
  }

  selectTab(tab: Tab) {
    this.selectedTab = tab;
  }

  resetForm() {
    this.accountForm.patchValue({
      username: this.originalUser.username,
      email: this.originalUser.email,
      currentPassword: '',
      password: '',
      confirmPassword: '',
    });
    this.selectedFile = null;
    this.previewImage = null;
    this.isFormEdited = false;
  }

  updateAccount() {
    const form = this.accountForm.value;
    const body: UpdateUserBody = {};

    if (form.username && form.username !== this.user.username)
      body.username = form.username;
    if (form.email && form.email !== this.user.email) body.email = form.email;
    if (form.password) {
      body.currentPassword = form.currentPassword;
      body.password = form.password;
      body.confirmPassword = form.confirmPassword;
    }

    const hasFieldChanges = Object.keys(body).length > 0;
    if (!this.selectedFile && !hasFieldChanges) return;

    // Upload the picture first, then save the other fields. In this order the
    // user that the PUT sends back already has the new picture, so it can't
    // put the old one back.
    const upload$: Observable<unknown> = this.selectedFile
      ? this.authService.uploadProfilePicture(this.selectedFile)
      : of(null);

    upload$
      .pipe(
        switchMap(() =>
          hasFieldChanges ? this.authService.updateUser(body) : of(null),
        ),
      )
      .subscribe({
        next: () => {
          this.authService.user$.pipe(take(1)).subscribe((user) => {
            this.user = user;
            this.originalUser = { ...user };
          });
          this.selectedFile = null;
          this.previewImage = null;
          this.isFormEdited = false;
          this.toastService.showToast(
            'success-toast',
            'Success',
            'Account updated successfully',
          );
          // OnPush: this runs after an HTTP response, not a template event,
          // so tell Angular the view needs checking.
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.toastService.showToast(
            'error-toast',
            'Error',
            error.error?.message ?? 'Could not update your account',
          );
          this.cdr.markForCheck();
        },
      });

    this.accountForm.reset();
    this.showSavePopup = false;
  }

  getProfilePicture() {
    this.user.profilePicture = this.authService.getProfilePictureUrl();
  }

  onFileSelected(event: any) {
    const fileInput = event.target as HTMLInputElement;
    const file = fileInput.files?.[0];
    if (file) {
      this.selectedFile = file;
      this.showCropper = true;
    }
  }

  uploadImage() {
    this.fileInput.nativeElement.click();
  }

  handleCroppedImage(croppedImage: File) {
    this.selectedFile = croppedImage;
    this.showCropper = false;

    const reader = new FileReader();
    reader.onload = () => {
      this.previewImage = reader.result;
      // OnPush: onload fires later, outside a template event, so Angular
      // won't re-render on its own. Without this the preview only shows on
      // the next click.
      this.cdr.markForCheck();
    };
    reader.readAsDataURL(croppedImage);
    this.isFormEdited = true;
  }

  handleCropCancel() {
    this.selectedFile = null;
    this.showCropper = false;
    this.previewImage = null;
  }
}
