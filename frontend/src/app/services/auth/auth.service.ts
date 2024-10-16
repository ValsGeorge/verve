import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { User } from 'src/app/models/user.model';
import { BehaviorSubject, Observable, catchError, tap, throwError } from 'rxjs';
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

  public checkLoginStatus(): Observable<any> {
    return this.httpClient
      .get(`${this.authUrl}/check-login`, {
        withCredentials: true,
      })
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
        this.accessToken = response.accessToken;
        this.accessTokenSubject.next(this.accessToken);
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
        })
      );
  }

  logOut(): Observable<any> {
    console.log('logging out');
    console.log('url', `${this.authUrl}/logout`);
    return this.httpClient
      .post(`${this.authUrl}/logout`, {}, { withCredentials: true })
      .pipe(
        tap(() => {
          // Clear access token
          this.accessToken = null;
          // Clear refresh token from cookies
          document.cookie = 'Auth=; expires=0; path=/;';

          this.authStatusListener.next(false);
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
