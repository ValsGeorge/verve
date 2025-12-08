import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { AuthService } from 'src/app/services/auth/auth.service';
import { User } from 'src/app/models/user.model';
import { ToastService } from 'src/app/services/toast/toast.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegisterComponent {
  registrationForm: FormGroup;
  user: User | undefined;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private toastService: ToastService
  ) {
    this.registrationForm = this.fb.group({
      username: [''],
      email: [''],
      password: [''],
      confirmPassword: [''],
    });
  }

  onSubmit() {
    if (this.registrationForm.valid) {
      const registrationFormData = this.registrationForm.value;
      this.user = {
        id: '',
        username: registrationFormData.username,
        email: registrationFormData.email,
        password: registrationFormData.password,
        confirmPassword: registrationFormData.confirmPassword,
        profilePicture: '',
      };

      this.authService.register(this.user).subscribe(
        (response: any) => {
          this.toastService.showToast(
            'success-toast',
            'Success',
            'Registration successful! Redirecting to login page...'
          );
          setTimeout(() => {
            return this.router.navigate(['/login']);
          }, 4900);
        },
        (error: any) => {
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
