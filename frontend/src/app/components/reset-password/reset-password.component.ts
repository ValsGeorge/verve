import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth/auth.service';
import { ToastService } from 'src/app/services/toast/toast.service';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResetPasswordComponent implements OnInit {
  resetForm: FormGroup;
  token: string = '';
  passwordPattern = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{6,}$/;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private toastService: ToastService
  ) {
    this.resetForm = this.fb.group(
      {
        password: [
          '',
          [
            Validators.required,
            Validators.minLength(6),
            Validators.pattern(this.passwordPattern),
          ],
        ],
        confirmPassword: ['', [Validators.required]],
      },
      {
        validator: this.passwordMatchValidator,
      }
    );
  }

  ngOnInit() {
    this.token = this.route.snapshot.params['token'];
  }

  passwordMatchValidator(g: FormGroup) {
    return g.get('password')?.value === g.get('confirmPassword')?.value
      ? null
      : { mismatch: true };
  }

  getPasswordErrorMessage(): string {
    const control = this.resetForm.get('password');
    if (control?.errors) {
      if (control.errors['required']) return 'Password is required';
      if (control.errors['minlength'])
        return 'Password must be at least 6 characters';
      if (control.errors['pattern'])
        return 'Password must contain at least one uppercase letter, one number, and one special character';
    }
    return '';
  }

  onSubmit() {
    if (this.resetForm.valid) {
      const { password, confirmPassword } = this.resetForm.value;
      this.authService
        .resetPassword(this.token, password, confirmPassword)
        .subscribe(
          () => {
            this.toastService.showToast(
              'success-toast',
              'Success',
              'Password reset successful'
            );
            this.router.navigate(['/login']);
          },
          (error) => {
            this.toastService.showToast('error-toast', 'Error', error.message);
          }
        );
    }
  }
}
