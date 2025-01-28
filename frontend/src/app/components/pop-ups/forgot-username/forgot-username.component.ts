import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from 'src/app/services/auth/auth.service';
import { ToastService } from 'src/app/services/toast/toast.service';

@Component({
  selector: 'app-forgot-username',
  templateUrl: './forgot-username.component.html',
  styleUrls: ['./forgot-username.component.css'],
})
export class ForgotUsernameComponent {
  forgotUsernameForm: FormGroup;
  isDialogVisible = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private toastService: ToastService
  ) {
    this.forgotUsernameForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
    });
  }

  onSubmit() {
    if (this.forgotUsernameForm.valid) {
      const email = this.forgotUsernameForm.get('email')?.value;
      this.authService.forgotUsername(email).subscribe(
        (response) => {
          this.toastService.showToast(
            'success-toast',
            'Success',
            'Username sent to your email'
          );
          this.isDialogVisible = false;
          this.forgotUsernameForm.reset();
        },
        (error) => {
          this.toastService.showToast('error-toast', 'Error', error.message);
        }
      );
    }
  }

  closeDialog() {
    this.isDialogVisible = false;
    this.forgotUsernameForm.reset();
  }
}
