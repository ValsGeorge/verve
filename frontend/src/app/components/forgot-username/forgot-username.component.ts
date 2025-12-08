import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth/auth.service';
import { ToastService } from 'src/app/services/toast/toast.service';

@Component({
  selector: 'app-forgot-username',
  templateUrl: './forgot-username.component.html',
  styleUrls: ['./forgot-username.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForgotUsernameComponent {
  usernameForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private toastService: ToastService
  ) {
    this.usernameForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
    });
  }

  onSubmit() {
    if (this.usernameForm.valid) {
      const email = this.usernameForm.get('email')?.value;
      this.authService.forgotUsername(email).subscribe(
        () => {
          this.toastService.showToast(
            'success-toast',
            'Success',
            'Username sent to your email'
          );
          this.router.navigate(['/login']);
        },
        (error) => {
          this.toastService.showToast(
            'error-toast',
            'Error',
            error.error.message
          );
        }
      );
    }
  }
}
