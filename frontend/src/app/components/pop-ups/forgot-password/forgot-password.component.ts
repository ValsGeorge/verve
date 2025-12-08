import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from 'src/app/services/auth/auth.service';
import { ToastService } from 'src/app/services/toast/toast.service';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForgotPasswordComponent {
  forgotPasswordForm: FormGroup;
  isDialogVisible = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private toastService: ToastService
  ) {
    this.forgotPasswordForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
    });
  }

  onSubmit() {
    if (this.forgotPasswordForm.valid) {
      const email = this.forgotPasswordForm.get('email')?.value;
      this.authService.forgotPassword(email).subscribe(
        (response) => {
          this.toastService.showToast(
            'success-toast',
            'Success',
            'Password reset link sent to your email'
          );
          this.isDialogVisible = false;
          this.forgotPasswordForm.reset();
        },
        (error) => {
          this.toastService.showToast('error-toast', 'Error', error.message);
        }
      );
    }
  }

  closeDialog() {
    this.isDialogVisible = false;
    this.forgotPasswordForm.reset();
  }
}
