import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { AuthService } from '../services/auth/auth.service';
import { ToastService } from '../services/toast/toast.service';
import { map, catchError, of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ResetPasswordGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router,
    private toastService: ToastService
  ) {}

  canActivate(route: ActivatedRouteSnapshot) {
    const token = route.params['token'];

    return this.authService.validateResetToken(token).pipe(
      map(() => true),
      catchError(() => {
        this.toastService.showToast(
          'error-toast',
          'Error',
          'Invalid or expired reset token'
        );
        this.router.navigate(['/login']);
        return of(false);
      })
    );
  }
}
