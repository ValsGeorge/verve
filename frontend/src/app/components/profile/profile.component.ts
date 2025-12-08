import {
  Component,
  ElementRef,
  OnInit,
  ViewChild,
  OnDestroy,
  ChangeDetectionStrategy,
} from '@angular/core';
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
import { TabService } from 'src/app/services/tab/tab.service';
import { Subscription } from 'rxjs';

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
    private tabService: TabService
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

    this.accountForm.statusChanges.subscribe((status) => {
      this.showSavePopup = this.accountForm.dirty;
    });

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
      })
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
    const updatedUser: any = {};
    const formValue = this.accountForm.value;

    for (const key in formValue) {
      if (formValue[key] && formValue[key] !== this.user[key as keyof User]) {
        updatedUser[key] = formValue[key];
      }
      updatedUser['id'] = this.user.id;
    }

    // if the user selected a new profile picture, update it
    if (this.selectedFile) {
      this.saveProfilePicture();
    }

    this.authService.updateUser(updatedUser).subscribe(
      (response) => {
        this.toastService.showToast(
          'success-toast',
          'Success',
          'Account updated successfully'
        );
        this.authService.getUser().subscribe((user) => {
          this.user = user;
        });
        this.originalUser = { ...this.user };
        this.isFormEdited = false;
      },
      (error) => {
        this.toastService.showToast(
          'error-toast',
          'Error',
          error.error.message
        );
      }
    );

    this.accountForm.reset();
    this.showSavePopup = false;
  }

  getProfilePicture() {
    this.user.profilePicture = this.authService.getProfilePictureUrl(
      this.user.id
    );
  }

  onFileSelected(event: any) {
    const fileInput = event.target as HTMLInputElement;
    const file = fileInput.files?.[0];
    if (file) {
      this.selectedFile = file;
      this.showCropper = true;
    }
  }

  saveProfilePicture() {
    if (this.selectedFile) {
      const formData = new FormData();
      formData.append('profilePicture', this.selectedFile);

      this.authService
        .uploadProfilePicture(this.user.id, this.selectedFile)
        .subscribe((response) => {
          this.getProfilePicture();
          this.selectedFile = null;
          this.previewImage = null;
        });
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
