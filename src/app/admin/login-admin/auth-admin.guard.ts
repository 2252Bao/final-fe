import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthAdminService } from './auth-admin.service';

@Injectable({
  providedIn: 'root',
})
export class AuthAdminGuard implements CanActivate {

  constructor(private authService: AuthAdminService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): boolean {
    // 🌟 Nếu đang vào route login (bỏ qua AuthGuard)
    if (state.url.includes('auth/login')) {
      return true;
    }

    // 🌟 Có token => cho vào
    if (this.authService.isLoggedIn()) {
      return true;
    }

    // 🚨 Không có token => redirect login
    this.router.navigate(['auth/login'], { queryParams: { returnUrl: state.url } });
    return false;
  }
}
