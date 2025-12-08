import { Component, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth/auth.service';
import { ToastService } from 'src/app/services/toast/toast.service';
import { ForgotPasswordComponent } from '../pop-ups/forgot-password/forgot-password.component';
import { RecoverUsernameComponent } from '../pop-ups/recover-username/recover-username.component';
import { ChangeDetectionStrategy } from '@angular/core';
@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  loginForm: FormGroup;
  @ViewChild(ForgotPasswordComponent)
  forgotPasswordComponent!: ForgotPasswordComponent;
  @ViewChild(RecoverUsernameComponent)
  recoverUsernameComponent!: RecoverUsernameComponent;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private toastService: ToastService
  ) {
    this.loginForm = this.fb.group({
      username: [''],
      password: [''],
    });
  }

  onSubmit() {
    if (this.loginForm.valid) {
      const loginData = this.loginForm.value;
      this.authService.login(loginData).subscribe(
        (response: any) => {
          this.loginForm.reset();
          this.toastService.showToast(
            'success-toast',
            'Success',
            'You have successfully logged in!'
          );
          return this.router.navigate(['/']);
        },
        (error: any) => {
          console.log(error);
          this.toastService.showToast(
            'error-toast',
            'Error',
            'Invalid username or password!'
          );
        }
      );
    }
  }

  showForgotPassword() {
    this.forgotPasswordComponent.isDialogVisible = true;
  }

  showRecoverUsername() {
    this.recoverUsernameComponent.isDialogVisible = true;
  }
}
