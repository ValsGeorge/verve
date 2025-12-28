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
export class LoginGuard implements CanActivate {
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
        // Check if user is already authenticated
        token = this.authService.getAccessToken();
        if (token) {
          // User is logged in, redirect to boards page
          this.router.navigate(['/boards']);
          return false;
        } else {
          // User is not logged in, allow access to login/register
          return true;
        }
      })
    );
  }
}
