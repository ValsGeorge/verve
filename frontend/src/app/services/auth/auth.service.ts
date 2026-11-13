import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { UpdateUserBody, User } from 'src/app/models/user.model';
import {
  BehaviorSubject,
  Observable,
  catchError,
  firstValueFrom,
  of,
  tap,
  throwError,
} from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  authUrl = `${environment.baseUrl}/auth`;
  userUrl = `${environment.baseUrl}/user`;

  private userSubject = new BehaviorSubject<User>({
    id: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    profilePicture: '',
  });
  user$ = this.userSubject.asObservable();

  private users: { [key: string]: User } = {};
  private accessToken: string | null = null;
  private authStatusListener = new BehaviorSubject<boolean>(false);

  private accessTokenSubject = new BehaviorSubject<string | null>(null);
  accessToken$ = this.accessTokenSubject.asObservable();

  constructor(private httpClient: HttpClient, private router: Router) {}

  initializeAuth(): Promise<void> {
    return firstValueFrom(
      this.refreshToken().pipe(
        catchError((error) => {
          console.warn(
            'AuthService: Refresh token failed during initialization',
            error
          );
          // Allow the initializer to complete even if refresh fails
          return of(null);
        })
      )
    )
      .then(() => {})
      .catch((error) => {
        // This catch block ensures that any unexpected errors are logged
        console.error('AuthService: Error during initialization: ', error);
      });
  }

  register(userData: User) {
    const url = `${this.authUrl}/register`;
    const headers = {
      'Content-Type': 'application/json',
    };
    const body = JSON.stringify(userData);
    return this.httpClient.post(url, body, { headers }).pipe(
      (response: any) => {
        return response;
      },
      (error: any) => {
        return error;
      }
    );
  }

  activateAccount(uidb64: string, token: string): Observable<any> {
    const url = `${this.authUrl}/activate/${uidb64}/${token}`;
    return this.httpClient.post(url, {});
  }

  login(loginData: User): Observable<any> {
    const url = `${this.authUrl}/login`;
    return this.httpClient.post(url, loginData, { withCredentials: true }).pipe(
      tap((response: any) => {
        // Store access token in memory
        this.accessToken = response.accessToken;
        this.accessTokenSubject.next(this.accessToken);

        // Store user data
        const user = response.user;
        this.userSubject.next(user);

        return response;
      }),
      catchError((error) => {
        return throwError(() => error);
      })
    );
  }

  getAccessToken(): string | null {
    return this.accessToken;
  }

  refreshToken(): Observable<any> {
    return this.httpClient
      .post(`${this.authUrl}/refresh`, {}, { withCredentials: true })
      .pipe(
        tap((response: any) => {
          this.accessToken = response.accessToken;
          this.accessTokenSubject.next(this.accessToken);
          this.userSubject.next(response.user);
          this.authStatusListener.next(true);
        }),
        catchError((error: any) => {
          console.error('AuthService: Error refreshing token', error);
          // Clear authentication state
          this.accessToken = null;
          this.accessTokenSubject.next(null);
          this.userSubject.next({
            id: '',
            username: '',
            email: '',
            password: '',
            confirmPassword: '',
            profilePicture: '',
          });
          this.authStatusListener.next(false);
          // Return null to allow the initializer to complete
          return of(null);
        })
      );
  }

  logOut(): Observable<any> {
    return this.httpClient
      .post(`${this.authUrl}/logout`, {}, { withCredentials: true })
      .pipe(
        tap(() => {
          // Clear access token
          this.accessToken = null;
          this.accessTokenSubject.next(null);
          // Clear user data
          this.userSubject.next({
            id: '',
            username: '',
            email: '',
            password: '',
            confirmPassword: '',
            profilePicture: '',
          });
          // Clear refresh token from cookies if needed
          document.cookie = 'Auth=; expires=0; path=/;';
          this.authStatusListener.next(false);
          // Navigate to login page
          this.router.navigate(['/login']);
        }),
        catchError((error) => {
          console.error('AuthService: Error during logout', error);
          return throwError(() => error);
        })
      );
  }

  getUser(): Observable<any> {
    const url = `${this.userUrl}/me`;
    // check if user is already stored in the service
    if (this.userSubject.value.id) {
      return this.userSubject;
    }

    return this.httpClient.get(url, { withCredentials: true }).pipe(
      tap((response: any) => {
        this.user$ = response;
        response.profilePicture = this.getProfilePictureUrl();
        return response;
      }),
      catchError((error) => {
        return throwError(() => error);
      })
    );
    // return this.user$;
  }

  getUserById(userId: string): Observable<any> {
    const url = `${this.userUrl}/${userId}`;

    // check if user is already stored in the service
    if (this.users[userId]) {
      return new BehaviorSubject(this.users[userId]).asObservable();
    }

    return this.httpClient.get(url, { withCredentials: true }).pipe(
      tap((response: any) => {
        this.users[userId] = response;
        return response;
      }),
      catchError((error) => {
        return throwError(() => error);
      })
    );
  }
  getProfilePictureUrl(): string {
    return this.userSubject.value.profilePicture;
  }
  getUserId(): string {
    const user = this.userSubject.value;
    return user.id ? user.id : '';
  }

  updateUser(body: UpdateUserBody): Observable<any> {
    const url = `${this.userUrl}/me`;
    return this.httpClient
      .put(url, body, { withCredentials: true })
      .pipe(
        tap((response: any) => {
          this.userSubject.next(response);
          return response;
        }),
        catchError((error: any) => {
          return throwError(() => error);
        })
      );
  }

  uploadProfilePicture(file: File): Observable<{ fileName: string }> {
    const formData = new FormData();
    formData.append('profilePicture', file);

    return this.httpClient
      .post<{ fileName: string }>(
        `${this.userUrl}/me/profile-picture`,
        formData,
        { withCredentials: true }
      )
      .pipe(
        // The server sends back the new picture's URL. Put it in the shared
        // user so every component that shows this avatar updates.
        tap((response) => {
          this.userSubject.next({
            ...this.userSubject.value,
            profilePicture: response.fileName,
          });
        })
      );
  }

  forgotPassword(email: string): Observable<any> {
    return this.httpClient
      .post(`${this.authUrl}/forgot-password`, { email })
      .pipe(catchError((error) => throwError(() => error)));
  }

  resetPassword(
    token: string,
    password: string,
    confirmPassword: string
  ): Observable<any> {
    return this.httpClient
      .post(`${this.authUrl}/reset-password/${token}`, {
        password,
        confirmPassword,
      })
      .pipe(catchError((error) => throwError(() => error)));
  }

  forgotUsername(email: string): Observable<any> {
    return this.httpClient
      .post(`${this.authUrl}/forgot-username`, { email })
      .pipe(catchError((error) => throwError(() => error)));
  }

  validateResetToken(token: string): Observable<any> {
    return this.httpClient
      .get(`${this.authUrl}/validate-reset-token/${token}`)
      .pipe(catchError((error) => throwError(() => error)));
  }
}
