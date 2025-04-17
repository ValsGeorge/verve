import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { Router } from '@angular/router';
import { BehaviorSubject, of, throwError } from 'rxjs';

import { AuthService } from './auth.service';
import { User } from 'src/app/models/user.model';
import { environment } from 'src/environments/environment';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  let router: Router;

  // Mock data
  const mockUser: User = {
    id: 'user-123',
    username: 'testuser',
    email: 'test@example.com',
    password: 'password123',
    confirmPassword: 'password123',
    profilePicture: 'profile.jpg',
  };

  const mockAuthResponse = {
    user: mockUser,
    cookie: 'mock-access-token',
    accessToken: 'mock-access-token',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, RouterTestingModule],
      providers: [AuthService],
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should register a new user', () => {
    const registrationResponse = { success: true };

    // We need to subscribe to the observable to trigger the HTTP request
    service.register(mockUser).subscribe((res) => {
      expect(res).toEqual(registrationResponse);
    });

    // Check that the request was made with correct URL, method and body
    const req = httpMock.expectOne(`${environment.baseUrl}/auth/register`);
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.get('Content-Type')).toBe('application/json');
    expect(req.request.body).toEqual(JSON.stringify(mockUser));

    // Provide mock response
    req.flush(registrationResponse);
  });

  it('should activate an account', () => {
    const uidb64 = 'mock-uid';
    const token = 'mock-token';
    const activationResponse = { success: true };

    service.activateAccount(uidb64, token).subscribe((res) => {
      expect(res).toEqual(activationResponse);
    });

    const req = httpMock.expectOne(
      `${environment.baseUrl}/auth/activate/${uidb64}/${token}`
    );
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({});

    req.flush(activationResponse);
  });

  it('should login a user', () => {
    const loginData = {
      username: 'testuser',
      password: 'password123',
    } as User;

    service.login(loginData).subscribe((res) => {
      expect(res).toEqual(mockAuthResponse);
    });

    const req = httpMock.expectOne(`${environment.baseUrl}/auth/login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(loginData);
    expect(req.request.withCredentials).toBeTrue();

    req.flush(mockAuthResponse);

    // Verify the access token is stored and the user subject is updated
    expect(service.getAccessToken()).toBe(mockAuthResponse.cookie);
  });

  it('should handle login error', () => {
    const loginData = {
      username: 'testuser',
      password: 'wrong-password',
    } as User;

    const errorResponse = {
      status: 401,
      statusText: 'Unauthorized',
      error: { message: 'Invalid credentials' },
    };

    service.login(loginData).subscribe({
      next: () => fail('should have failed with 401 error'),
      error: (error) => {
        expect(error.status).toBe(401);
        expect(error.error.message).toBe('Invalid credentials');
      },
    });

    const req = httpMock.expectOne(`${environment.baseUrl}/auth/login`);
    req.flush(errorResponse.error, errorResponse);
  });

  it('should refresh token', () => {
    service.refreshToken().subscribe((res) => {
      expect(res).toEqual(mockAuthResponse);
    });

    const req = httpMock.expectOne(`${environment.baseUrl}/auth/refresh`);
    expect(req.request.method).toBe('POST');
    expect(req.request.withCredentials).toBeTrue();

    req.flush(mockAuthResponse);

    // Verify the access token is updated
    expect(service.getAccessToken()).toBe(mockAuthResponse.accessToken);
  });

  it('should handle refresh token failure gracefully', () => {
    const errorResponse = {
      status: 401,
      statusText: 'Unauthorized',
    };

    service.refreshToken().subscribe((res) => {
      expect(res).toBeNull();
    });

    const req = httpMock.expectOne(`${environment.baseUrl}/auth/refresh`);
    req.flush({}, errorResponse);

    // Verify the access token is cleared
    expect(service.getAccessToken()).toBeNull();
  });

  it('should log out a user', fakeAsync(() => {
    spyOn(router, 'navigate');

    service.logOut().subscribe();

    const req = httpMock.expectOne(`${environment.baseUrl}/auth/logout`);
    expect(req.request.method).toBe('POST');
    expect(req.request.withCredentials).toBeTrue();

    req.flush({ success: true });
    tick();

    // Verify the access token is cleared
    expect(service.getAccessToken()).toBeNull();

    // Verify the router is called to navigate to login page
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  }));

  it('should get user details', () => {
    // First, ensure there's no cached user
    spyOn<any>(service['userSubject'], 'value').and.returnValue({
      id: '',
    } as User);

    service.getUser().subscribe((user) => {
      expect(user).toEqual(mockUser);
    });

    const req = httpMock.expectOne(`${environment.baseUrl}/user/details`);
    expect(req.request.method).toBe('GET');
    expect(req.request.withCredentials).toBeTrue();

    req.flush(mockUser);
  });

  it('should return cached user if available', () => {
    // Directly set the userSubject value instead of using a spy
    (service as any)['userSubject'].next(mockUser);

    // No HTTP request should be made as the user is already cached
    service.getUser().subscribe((user) => {
      expect(user.id).toBe(mockUser.id);
    });

    // Ensure no HTTP requests were made
    httpMock.expectNone(`${environment.baseUrl}/user/details`);
  });

  it('should get user by ID', () => {
    // Ensure the user isn't cached
    service['users'] = {};

    service.getUserById(mockUser.id).subscribe((user) => {
      expect(user).toEqual(mockUser);
    });

    const req = httpMock.expectOne(
      `${environment.baseUrl}/user/${mockUser.id}`
    );
    expect(req.request.method).toBe('GET');
    expect(req.request.withCredentials).toBeTrue();

    req.flush(mockUser);

    // Verify the user is now cached
    expect(service['users'][mockUser.id]).toEqual(mockUser);
  });

  it('should return cached user by ID if available', () => {
    // Set up a cached user
    service['users'] = { [mockUser.id]: mockUser };

    service.getUserById(mockUser.id).subscribe((user) => {
      expect(user).toEqual(mockUser);
    });

    // Ensure no HTTP requests were made
    httpMock.expectNone(`${environment.baseUrl}/user/${mockUser.id}`);
  });

  it('should update user', () => {
    const updatedUser = { ...mockUser, username: 'updateduser' };

    service.updateUser(updatedUser).subscribe((user) => {
      expect(user).toEqual(updatedUser);
    });

    const req = httpMock.expectOne(
      `${environment.baseUrl}/user/${updatedUser.id}`
    );
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(updatedUser);
    expect(req.request.withCredentials).toBeTrue();

    req.flush(updatedUser);
  });

  it('should upload profile picture', () => {
    const mockFile = new File([''], 'profile.jpg', { type: 'image/jpeg' });
    const uploadResponse = { url: 'https://example.com/profile.jpg' };

    service.uploadProfilePicture(mockUser.id, mockFile).subscribe((res) => {
      expect(res).toEqual(uploadResponse);
    });

    const req = httpMock.expectOne(
      `${environment.baseUrl}/user/${mockUser.id}/profile-picture`
    );
    expect(req.request.method).toBe('POST');
    expect(req.request.withCredentials).toBeTrue();

    // Check that FormData was used correctly
    expect(req.request.body instanceof FormData).toBeTrue();

    req.flush(uploadResponse);
  });

  it('should handle forgot password request', () => {
    const email = 'test@example.com';
    const response = { success: true, message: 'Password reset email sent' };

    service.forgotPassword(email).subscribe((res) => {
      expect(res).toEqual(response);
    });

    const req = httpMock.expectOne(
      `${environment.baseUrl}/auth/forgot-password`
    );
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ email });

    req.flush(response);
  });

  it('should handle reset password request', () => {
    const token = 'reset-token';
    const password = 'new-password';
    const confirmPassword = 'new-password';
    const response = { success: true, message: 'Password reset successful' };

    service.resetPassword(token, password, confirmPassword).subscribe((res) => {
      expect(res).toEqual(response);
    });

    const req = httpMock.expectOne(
      `${environment.baseUrl}/auth/reset-password/${token}`
    );
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ password, confirmPassword });

    req.flush(response);
  });

  it('should handle forgot username request', () => {
    const email = 'test@example.com';
    const response = { success: true, message: 'Username reminder email sent' };

    service.forgotUsername(email).subscribe((res) => {
      expect(res).toEqual(response);
    });

    const req = httpMock.expectOne(
      `${environment.baseUrl}/auth/forgot-username`
    );
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ email });

    req.flush(response);
  });

  it('should validate reset token', () => {
    const token = 'reset-token';
    const response = { valid: true };

    service.validateResetToken(token).subscribe((res) => {
      expect(res).toEqual(response);
    });

    const req = httpMock.expectOne(
      `${environment.baseUrl}/auth/validate-reset-token/${token}`
    );
    expect(req.request.method).toBe('GET');

    req.flush(response);
  });

  it('should initialize auth successfully', fakeAsync(() => {
    spyOn(service, 'refreshToken').and.returnValue(of(mockAuthResponse));

    service.initializeAuth().then(() => {
      expect(service.refreshToken).toHaveBeenCalled();
    });

    tick();
  }));

  it('should handle initialization failure gracefully', fakeAsync(() => {
    spyOn(service, 'refreshToken').and.returnValue(
      throwError(() => new Error('Refresh failed'))
    );
    spyOn(console, 'warn');

    service.initializeAuth().then(() => {
      expect(service.refreshToken).toHaveBeenCalled();
      expect(console.warn).toHaveBeenCalled();
    });

    tick();
  }));
});
