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
    const accessToken = this.authService.getAccessToken();

    if (accessToken) {
      request = this.addTokenHeader(request, accessToken);
    }

    return next.handle(request).pipe(
      catchError((error) => {
        if (error instanceof HttpErrorResponse && error.status === 401) {
          // Unauthorized error, try to refresh the token
          return this.handle401Error(request, next);
        } else {
          return throwError(() => error);
        }
      })
    );
  }

  private addTokenHeader(request: HttpRequest<any>, token: string) {
    return request.clone({
      headers: request.headers.set('Authorization', `Bearer ${token}`),
    });
  }

  private handle401Error(request: HttpRequest<any>, next: HttpHandler) {
    console.log('Handling 401 error');
    if (!this.isRefreshing) {
      console.log('Refresh token');
      this.isRefreshing = true;
      this.refreshTokenSubject.next(null);

      return this.authService.refreshToken().pipe(
        switchMap((tokenData: any) => {
          console.log('Token refreshed', tokenData);
          this.isRefreshing = false;
          this.refreshTokenSubject.next(tokenData.accessToken);
          return next.handle(
            this.addTokenHeader(request, tokenData.accessToken)
          );
        }),
        catchError((err) => {
          console.log('Error refreshing token', err);
          this.isRefreshing = false;
          return this.authService.logOut().pipe(
            switchMap(() => {
              console.log('Logged out, redirecting to login');
              this.router.navigate(['/login']);
              return throwError(() => err);
            })
          );
        })
      );
    } else {
      console.log('Waiting for token refresh');
      return this.refreshTokenSubject.pipe(
        filter((token) => token != null),
        take(1),
        switchMap((token) => {
          console.log('Token available, retrying request');
          return next.handle(this.addTokenHeader(request, token));
        })
      );
    }
  }
}
