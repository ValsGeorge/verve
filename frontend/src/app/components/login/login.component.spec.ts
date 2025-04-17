import {
  ComponentFixture,
  TestBed,
  fakeAsync,
  tick,
} from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { Component, Input } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { LoginComponent } from './login.component';
import { AuthService } from 'src/app/services/auth/auth.service';
import { ToastService } from 'src/app/services/toast/toast.service';
import { ForgotPasswordComponent } from '../pop-ups/forgot-password/forgot-password.component';
import { RecoverUsernameComponent } from '../pop-ups/recover-username/recover-username.component';
import { NavbarComponent } from '../navbar/navbar.component';

// Stub components to avoid loading the real ones
@Component({
  selector: 'app-navbar',
  template: '',
})
class NavbarStubComponent {}

@Component({
  selector: 'app-forgot-password',
  template: '',
})
class ForgotPasswordStubComponent {
  isDialogVisible = false;
}

@Component({
  selector: 'app-recover-username',
  template: '',
})
class RecoverUsernameStubComponent {
  isDialogVisible = false;
}

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authServiceMock: jasmine.SpyObj<AuthService>;
  let routerMock: jasmine.SpyObj<Router>;
  let toastServiceMock: jasmine.SpyObj<ToastService>;

  // Only include the fields that are in the login form
  const mockCredentials = {
    username: 'testuser',
    password: 'password123',
  };

  const mockLoginResponse = {
    user: {
      id: 'user-123',
      username: 'testuser',
      email: 'test@example.com',
    },
    cookie: 'mock-access-token',
  };

  beforeEach(() => {
    authServiceMock = jasmine.createSpyObj('AuthService', ['login']);
    routerMock = jasmine.createSpyObj('Router', ['navigate']);
    toastServiceMock = jasmine.createSpyObj('ToastService', ['showToast']);

    TestBed.configureTestingModule({
      declarations: [
        LoginComponent,
        NavbarStubComponent,
        ForgotPasswordStubComponent,
        RecoverUsernameStubComponent,
      ],
      imports: [ReactiveFormsModule, HttpClientTestingModule],
      providers: [
        { provide: AuthService, useValue: authServiceMock },
        { provide: Router, useValue: routerMock },
        { provide: ToastService, useValue: toastServiceMock },
      ],
    });

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with empty form', () => {
    expect(component.loginForm).toBeDefined();
    expect(component.loginForm.get('username')?.value).toBe('');
    expect(component.loginForm.get('password')?.value).toBe('');
  });

  it('should update form values when changed', () => {
    const usernameInput = component.loginForm.get('username');
    const passwordInput = component.loginForm.get('password');

    usernameInput?.setValue(mockCredentials.username);
    passwordInput?.setValue(mockCredentials.password);

    expect(usernameInput?.value).toBe(mockCredentials.username);
    expect(passwordInput?.value).toBe(mockCredentials.password);
  });

  it('should call AuthService.login when form is submitted', fakeAsync(() => {
    authServiceMock.login.and.returnValue(of(mockLoginResponse));

    // Set form values
    component.loginForm.setValue(mockCredentials);

    // Submit form
    component.onSubmit();
    tick();

    // Verify auth service was called with correct data
    expect(authServiceMock.login).toHaveBeenCalledWith(jasmine.any(Object));
  }));

  it('should navigate to home page and show success toast after successful login', fakeAsync(() => {
    authServiceMock.login.and.returnValue(of(mockLoginResponse));

    // Set form values
    component.loginForm.setValue(mockCredentials);

    // Submit form
    component.onSubmit();
    tick();

    // After login.subscribe is successful and form.reset() is called,
    // Angular typically sets values to null rather than empty strings
    expect(component.loginForm.get('username')?.value).toBeFalsy();
    expect(component.loginForm.get('password')?.value).toBeFalsy();

    // Verify success toast was shown
    expect(toastServiceMock.showToast).toHaveBeenCalledWith(
      'success-toast',
      'Success',
      'You have successfully logged in!'
    );

    // Verify navigation to home page
    expect(routerMock.navigate).toHaveBeenCalledWith(['/']);
  }));

  it('should show error toast when login fails', fakeAsync(() => {
    const errorResponse = new Error('Invalid credentials');
    authServiceMock.login.and.returnValue(throwError(() => errorResponse));

    // Set form values
    component.loginForm.setValue(mockCredentials);

    // Submit form
    component.onSubmit();
    tick();

    // Verify error toast was shown
    expect(toastServiceMock.showToast).toHaveBeenCalledWith(
      'error-toast',
      'Error',
      'Invalid username or password!'
    );

    // Verify navigation did not occur
    expect(routerMock.navigate).not.toHaveBeenCalled();
  }));

  it('should show forgot password dialog when showForgotPassword is called', () => {
    // Mock the child component's property by directly setting it on the component instance
    component.forgotPasswordComponent = { isDialogVisible: false } as any;

    component.showForgotPassword();

    expect(component.forgotPasswordComponent.isDialogVisible).toBeTrue();
  });

  it('should show recover username dialog when showRecoverUsername is called', () => {
    // Mock the child component's property by directly setting it on the component instance
    component.recoverUsernameComponent = { isDialogVisible: false } as any;

    component.showRecoverUsername();

    expect(component.recoverUsernameComponent.isDialogVisible).toBeTrue();
  });

  it('should not submit form when it is invalid', fakeAsync(() => {
    // Set the form to an invalid state
    component.loginForm.setErrors({ invalid: true });

    // Submit form
    component.onSubmit();
    tick();

    // Verify auth service was not called
    expect(authServiceMock.login).not.toHaveBeenCalled();
  }));

  it('should handle form inputs correctly', () => {
    fixture.detectChanges();

    // Get form elements
    const usernameInput: HTMLInputElement =
      fixture.nativeElement.querySelector('#username');
    const passwordInput: HTMLInputElement =
      fixture.nativeElement.querySelector('#password');

    // Set values
    usernameInput.value = mockCredentials.username;
    usernameInput.dispatchEvent(new Event('input'));

    passwordInput.value = mockCredentials.password;
    passwordInput.dispatchEvent(new Event('input'));

    fixture.detectChanges();

    // Verify form values
    expect(component.loginForm.get('username')?.value).toBe(
      mockCredentials.username
    );
    expect(component.loginForm.get('password')?.value).toBe(
      mockCredentials.password
    );
  });
});
