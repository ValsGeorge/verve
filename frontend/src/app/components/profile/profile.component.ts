import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Form, FormBuilder, FormGroup } from '@angular/forms';
import { User } from 'src/app/models/user.model';
import { AuthService } from 'src/app/services/auth/auth.service';
import { ToastService } from 'src/app/services/toast/toast.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css'],
})
export class ProfileComponent implements OnInit {
  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private toastService: ToastService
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

  user: User = {
    id: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    profilePicture: '',
  };

  accountForm: FormGroup;
  options: string[] = ['Account', 'Statistics', 'Option 3'];
  selectedOption: string = this.options[0];
  hovered: boolean = false;
  selectedFile: File | null = null;
  previewImage: string | ArrayBuffer | null = null;
  @ViewChild('fileInput') fileInput!: ElementRef;

  ngOnInit(): void {
    this.selectOption(this.options[0]);
  }

  getUser() {
    this.authService.getUser().subscribe((user) => {
      this.user = user;
      this.getProfilePicture();
    });
  }

  selectOption(option: string) {
    this.selectedOption = option;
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

      const reader = new FileReader();
      reader.onload = () => {
        this.previewImage = reader.result;
      };
      reader.readAsDataURL(file);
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
}
