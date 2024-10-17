// src/app/guards/auth.guard.ts
import { Injectable } from '@angular/core';
import {
  CanActivate,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  UrlTree,
  Router,
} from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService } from 'src/app/services/auth/auth.service';
import { map, take } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class AuthGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ):
    | Observable<boolean | UrlTree>
    | Promise<boolean | UrlTree>
    | boolean
    | UrlTree {
    return this.authService.accessToken$.pipe(
      take(1),
      map((token) => {
        console.log('AuthGuard: canActivate called');
        console.log('AuthGuard: Token:', token);
        // Check again from authService if token is valid
        token = this.authService.getAccessToken();
        console.log('AuthGuard: Token from authService:', token);
        if (token) {
          // Optionally, check token validity here
          return true;
        } else {
          // Redirect to login page
          this.router.navigate(['/login']);
          return false;
        }
      })
    );
  }
}
