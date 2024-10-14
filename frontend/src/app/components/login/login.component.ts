import { Component } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth/auth.service';
import { ToastService } from 'src/app/services/toast/toast.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent {
  loginForm: FormGroup;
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
}
