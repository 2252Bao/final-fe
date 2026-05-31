import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root',
})
export class RoleGuard implements CanActivate {
  constructor(private authService: AuthService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const expectedRoles: string[] = route.data['roles'];
    const currentRole = this.authService.getUserRole();

    if (expectedRoles.includes(currentRole)) {
      return true;
    } else {
      this.router.navigate(['/miscellaneous/403']);
      return false;
    }
  }
}
