// auth.guard.ts
import { Injectable } from '@angular/core';
import {
  CanActivate,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  Router,
} from '@angular/router';
import { Observable, of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import { AuthService } from 'src/app/services/auth/auth.service';
import { SocketService } from '../services/socket/socket.service';

@Injectable({
  providedIn: 'root',
})
export class AuthGuard implements CanActivate {
  authenticated = false;
  constructor(
    private authService: AuthService,
    private router: Router,
    private socketService: SocketService
  ) {}

  canActivate(
    next: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> | Promise<boolean> | boolean {
    console.log('AuthGuard#canActivate called');
    return this.authService.accessToken$.pipe(
      switchMap((token) => {
        if (token) {
          this.authenticated = true;
          this.socketService.setupSocketConnection();
          return of(true);
        } else {
          return this.authService.refreshToken().pipe(
            map((response) => {
              if (response.accessToken) {
                this.authenticated = true;
                this.socketService.setupSocketConnection();
                return true;
              } else {
                this.router.navigate(['/login']);
                return false;
              }
            }),
            catchError(() => {
              this.router.navigate(['/login']);
              return of(false);
            })
          );
        }
      }),
      catchError(() => {
        this.router.navigate(['/login']);
        return of(false);
      })
    );
  }
}
