import {
  ComponentFixture,
  TestBed,
  fakeAsync,
  tick,
} from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { RegisterComponent } from './register.component';
import { AuthService } from 'src/app/services/auth/auth.service';
import { ToastService } from 'src/app/services/toast/toast.service';
import { User } from 'src/app/models/user.model';

// Stub component for Navbar
@Component({
  selector: 'app-navbar',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class NavbarStubComponent {}

describe('RegisterComponent', () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;
  let authServiceMock: jasmine.SpyObj<AuthService>;
  let routerMock: jasmine.SpyObj<Router>;
  let toastServiceMock: jasmine.SpyObj<ToastService>;

  const mockRegistrationData = {
    username: 'testuser',
    email: 'test@example.com',
    password: 'Password123',
    confirmPassword: 'Password123',
  };

  const mockUser: User = {
    id: '',
    username: 'testuser',
    email: 'test@example.com',
    password: 'Password123',
    confirmPassword: 'Password123',
    profilePicture: '',
  };

  beforeEach(() => {
    // Create spy objects for services
    authServiceMock = jasmine.createSpyObj('AuthService', ['register']);
    routerMock = jasmine.createSpyObj('Router', ['navigate']);
    toastServiceMock = jasmine.createSpyObj('ToastService', ['showToast']);

    TestBed.configureTestingModule({
      declarations: [RegisterComponent, NavbarStubComponent],
      imports: [ReactiveFormsModule, HttpClientTestingModule],
      providers: [
        { provide: AuthService, useValue: authServiceMock },
        { provide: Router, useValue: routerMock },
        { provide: ToastService, useValue: toastServiceMock },
      ],
    });

    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form with empty fields', () => {
    expect(component.registrationForm).toBeDefined();
    expect(component.registrationForm.get('username')?.value).toBe('');
    expect(component.registrationForm.get('email')?.value).toBe('');
    expect(component.registrationForm.get('password')?.value).toBe('');
    expect(component.registrationForm.get('confirmPassword')?.value).toBe('');
  });

  it('should update form values when changed', () => {
    const usernameControl = component.registrationForm.get('username');
    const emailControl = component.registrationForm.get('email');
    const passwordControl = component.registrationForm.get('password');
    const confirmPasswordControl =
      component.registrationForm.get('confirmPassword');

    usernameControl?.setValue(mockRegistrationData.username);
    emailControl?.setValue(mockRegistrationData.email);
    passwordControl?.setValue(mockRegistrationData.password);
    confirmPasswordControl?.setValue(mockRegistrationData.confirmPassword);

    expect(usernameControl?.value).toBe(mockRegistrationData.username);
    expect(emailControl?.value).toBe(mockRegistrationData.email);
    expect(passwordControl?.value).toBe(mockRegistrationData.password);
    expect(confirmPasswordControl?.value).toBe(
      mockRegistrationData.confirmPassword
    );
  });

  it('should call AuthService.register when form is submitted', fakeAsync(() => {
    authServiceMock.register.and.returnValue(of({ success: true }));

    // Set form values
    component.registrationForm.setValue(mockRegistrationData);

    // Submit form
    component.onSubmit();

    // Verify auth service was called with correct data
    expect(authServiceMock.register).toHaveBeenCalledWith(
      jasmine.objectContaining({
        username: mockRegistrationData.username,
        email: mockRegistrationData.email,
        password: mockRegistrationData.password,
        confirmPassword: mockRegistrationData.confirmPassword,
      })
    );

    // Clear any timers started in the onSubmit method
    tick(5000);
  }));

  it('should show success toast and navigate to login page after successful registration', fakeAsync(() => {
    authServiceMock.register.and.returnValue(of({ success: true }));

    // Set form values
    component.registrationForm.setValue(mockRegistrationData);

    // Submit form
    component.onSubmit();

    // Verify success toast was shown
    expect(toastServiceMock.showToast).toHaveBeenCalledWith(
      'success-toast',
      'Success',
      'Registration successful! Redirecting to login page...'
    );

    // Fast-forward time to trigger setTimeout
    tick(5000);

    // Verify navigation to login page
    expect(routerMock.navigate).toHaveBeenCalledWith(['/login']);
  }));

  it('should show error toast when registration fails', fakeAsync(() => {
    const errorResponse = {
      error: { message: 'Username already exists' },
    };
    authServiceMock.register.and.returnValue(throwError(() => errorResponse));

    // Set form values
    component.registrationForm.setValue(mockRegistrationData);

    // Submit form
    component.onSubmit();

    // Verify error toast was shown
    expect(toastServiceMock.showToast).toHaveBeenCalledWith(
      'error-toast',
      'Error',
      'Username already exists'
    );

    // Verify no navigation occurred
    expect(routerMock.navigate).not.toHaveBeenCalled();
  }));

  it('should not submit form when it is invalid', fakeAsync(() => {
    // Set the form to an invalid state
    component.registrationForm.setErrors({ invalid: true });

    // Submit form
    component.onSubmit();

    // Verify auth service was not called
    expect(authServiceMock.register).not.toHaveBeenCalled();
  }));

  it('should handle form input correctly', () => {
    fixture.detectChanges();

    // Get form elements
    const usernameInput: HTMLInputElement =
      fixture.nativeElement.querySelector('#username');
    const emailInput: HTMLInputElement =
      fixture.nativeElement.querySelector('#email');
    const passwordInput: HTMLInputElement =
      fixture.nativeElement.querySelector('#password');
    const confirmPasswordInput: HTMLInputElement =
      fixture.nativeElement.querySelector('#confirmPassword');

    // Set values
    usernameInput.value = mockRegistrationData.username;
    usernameInput.dispatchEvent(new Event('input'));

    emailInput.value = mockRegistrationData.email;
    emailInput.dispatchEvent(new Event('input'));

    passwordInput.value = mockRegistrationData.password;
    passwordInput.dispatchEvent(new Event('input'));

    confirmPasswordInput.value = mockRegistrationData.confirmPassword;
    confirmPasswordInput.dispatchEvent(new Event('input'));

    fixture.detectChanges();

    // Verify form values
    expect(component.registrationForm.get('username')?.value).toBe(
      mockRegistrationData.username
    );
    expect(component.registrationForm.get('email')?.value).toBe(
      mockRegistrationData.email
    );
    expect(component.registrationForm.get('password')?.value).toBe(
      mockRegistrationData.password
    );
    expect(component.registrationForm.get('confirmPassword')?.value).toBe(
      mockRegistrationData.confirmPassword
    );
  });
});
