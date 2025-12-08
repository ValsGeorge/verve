import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from 'src/app/services/auth/auth.service';
import { ToastService } from 'src/app/services/toast/toast.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-recover-username',
  templateUrl: './recover-username.component.html',
  styleUrls: ['./recover-username.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RecoverUsernameComponent {
  usernameForm: FormGroup;
  isDialogVisible = false;
  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private toastService: ToastService,
    private router: Router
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
            'Username sent to your email',
            'Username sent to your email'
          );
          this.router.navigate(['/login']);
        },
        (error) => {
          this.toastService.showToast(
            'error-toast',
            'Error',
            'Failed to send username to your email'
          );
        }
      );
    }
  }

  closeDialog() {
    this.isDialogVisible = false;
    this.usernameForm.reset();
  }
}
