// src/app/interceptors/auth.interceptor.ts
import { Injectable } from '@angular/core';
import {
  HttpEvent,
  HttpInterceptor,
  HttpHandler,
  HttpRequest,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { catchError, filter, switchMap, take } from 'rxjs/operators';
import { AuthService } from 'src/app/services/auth/auth.service';
import { Router } from '@angular/router';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private isRefreshing = false;
  private refreshTokenSubject: BehaviorSubject<any> = new BehaviorSubject<any>(
    null
  );

  constructor(private authService: AuthService, private router: Router) {}

  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    // Exclude the refresh token endpoint from interception
    if (request.url.includes('/auth/refresh')) {
      console.log('AuthInterceptor: Skipping refresh token request');
      return next.handle(request);
    }

    const accessToken = this.authService.getAccessToken();

    if (accessToken) {
      request = this.addTokenHeader(request, accessToken);
    }

    return next.handle(request).pipe(
      catchError((error) => {
        if (error instanceof HttpErrorResponse && error.status === 401) {
          // Unauthorized error, try to refresh the token
          console.log('AuthInterceptor: 401 error detected');
          return this.handle401Error(request, next);
        } else {
          return throwError(() => error);
        }
      })
    );
  }

  private addTokenHeader(request: HttpRequest<any>, token: string) {
    console.log('AuthInterceptor: Adding Authorization header');
    return request.clone({
      headers: request.headers.set('Authorization', `Bearer ${token}`),
    });
  }

  private handle401Error(request: HttpRequest<any>, next: HttpHandler) {
    console.log('AuthInterceptor: Handling 401 error');

    if (!this.isRefreshing) {
      this.isRefreshing = true;
      this.refreshTokenSubject.next(null);

      return this.authService.refreshToken().pipe(
        switchMap((tokenData: any) => {
          this.isRefreshing = false;
          if (tokenData && tokenData.accessToken) {
            console.log('AuthInterceptor: Token refreshed successfully');
            this.refreshTokenSubject.next(tokenData.accessToken);
            return next.handle(
              this.addTokenHeader(request, tokenData.accessToken)
            );
          }
          console.log('AuthInterceptor: Token refresh failed, logging out');
          // If token refresh failed, logout
          this.authService.logOut().subscribe({
            next: () => {
              console.log(
                'AuthInterceptor: Navigated to login after failed refresh'
              );
              this.router.navigate(['/login']);
            },
          });
          return throwError(() => new Error('Unable to refresh token'));
        }),
        catchError((err) => {
          this.isRefreshing = false;
          console.error('AuthInterceptor: Error during token refresh', err);
          this.authService.logOut().subscribe({
            next: () => {
              console.log(
                'AuthInterceptor: Navigated to login after error during refresh'
              );
              this.router.navigate(['/login']);
            },
          });
          return throwError(() => err);
        })
      );
    } else {
      console.log('AuthInterceptor: Waiting for ongoing token refresh');
      return this.refreshTokenSubject.pipe(
        filter((token) => token != null),
        take(1),
        switchMap((token) => {
          console.log('AuthInterceptor: Received new token, retrying request');
          return next.handle(this.addTokenHeader(request, token));
        })
      );
    }
  }
}
