import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { User } from 'src/app/models/user.model';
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
    console.log('AuthService: initializeAuth called');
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
      .then(() => {
        console.log('AuthService: initializeAuth completed');
      })
      .catch((error) => {
        // This catch block ensures that any unexpected errors are logged
        console.error(
          'AuthService: initializeAuth encountered an unexpected error',
          error
        );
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
        console.log('AuthService: Logged in successfully', response);
        this.accessToken = response.cookie;

        console.log('AuthService: Token:', this.accessToken);
        this.accessTokenSubject.next(this.accessToken);
        this.userSubject.next(response.user);
        return response;
      }),
      catchError((error) => {
        return throwError(() => error);
      })
    );
  }

  getAccessToken(): string | null {
    console.log('AuthService: getAccessToken called');
    return this.accessToken;
  }

  refreshToken(): Observable<any> {
    console.log('AuthService: Attempting to refresh token');
    return this.httpClient
      .post(`${this.authUrl}/refresh`, {}, { withCredentials: true })
      .pipe(
        tap((response: any) => {
          console.log('AuthService: Token refreshed successfully', response);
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
    console.log('AuthService: logOut called');
    return this.httpClient
      .post(`${this.authUrl}/logout`, {}, { withCredentials: true })
      .pipe(
        tap(() => {
          console.log('AuthService: Logged out successfully');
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
    const url = `${this.userUrl}/details`;
    // check if user is already stored in the service
    if (this.userSubject.value.id) {
      return this.userSubject;
    }

    return this.httpClient.get(url, { withCredentials: true }).pipe(
      tap((response: any) => {
        this.user$ = response;
        response.profilePicture = this.getProfilePictureUrl(response.id);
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
  getProfilePictureUrl(userId: string): string {
    return `${this.userUrl}/uploads/${userId}`;
  }
  getUserId(): string {
    const user = this.userSubject.value;
    return user.id ? user.id : '';
  }

  updateUser(updatedUser: User): Observable<any> {
    const url = `${this.userUrl}/${updatedUser.id}`;
    return this.httpClient
      .put(url, updatedUser, { withCredentials: true })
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

  uploadProfilePicture(userID: string, file: File): Observable<any> {
    const url = `${this.userUrl}/uploads/${userID}`;
    const formData = new FormData();
    formData.append('profilePicture', file);
    return this.httpClient.post(url, formData, { withCredentials: true });
  }
}
