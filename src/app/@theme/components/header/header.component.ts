import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { NbMediaBreakpointsService, NbMenuService, NbSidebarService, NbThemeService } from '@nebular/theme';
import { UserData } from '../../../@core/data/users';
import { LayoutService } from '../../../@core/utils';
import { map, takeUntil, filter } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { PhotelApiService } from '../../../services/photels-api.service';

import { AuthAdminService } from '../../../admin/login-admin/auth-admin.service';
import { AuthAdminService as CustomerAuthService } from '../../../customer/login-admin/auth-admin.service';

@Component({
  selector: 'ngx-header',
  styleUrls: ['./header.component.scss'],
  templateUrl: './header.component.html',
})
export class HeaderComponent implements OnInit, OnDestroy {
  private destroy$: Subject<void> = new Subject<void>();
  userPictureOnly: boolean = false;
  user: any;
  currentTheme = 'default';
  headerTitle: string = 'LỄ TÂN';

  themes = [
    { value: 'default', name: 'Sáng' },
    { value: 'dark', name: 'Tối' },
    { value: 'cosmic', name: 'Không gian' },
  ];

  userMenu = [{ title: 'Profile' }, { title: 'Log out' }];

  constructor(
    private sidebarService: NbSidebarService,
    private menuService: NbMenuService,
    private themeService: NbThemeService,
    private userService: UserData,
    private layoutService: LayoutService,
    private breakpointService: NbMediaBreakpointsService,
    private router: Router,
    private apiService: PhotelApiService,
    private authAdminService: AuthAdminService,
    private customerAuthService: CustomerAuthService
  ) {}

  ngOnInit() {
    this.currentTheme = this.themeService.currentTheme;

    this.setHeaderTitleByUrl(this.router.url);

    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd), takeUntil(this.destroy$))
      .subscribe((event: any) => {
        this.setHeaderTitleByUrl(event.urlAfterRedirects || event.url);
      });

    const url = this.router.url;
    let userData: any;

    if (url.includes('/customer')) {
      userData = this.customerAuthService.getUserData();
      console.log('Customer user data:', userData);
      this.headerTitle = 'KHÁCH HÀNG';
    } else {
      userData = this.authAdminService.getUserData();
      console.log('Employee user data:', userData);
    }

    if (userData && (userData.employeeCode || userData.customerCode)) {
      const ownerCode = userData.employeeCode || userData.customerCode;

      this.apiService.searchImage({ ownerCode }).subscribe({
        next: res => {
          const images = res?.data?.map((i: any) => i.imageUrl) || [];
          const avatar = images.length > 0
            ? images[0]
            : 'https://static.thenounproject.com/png/5034901-200.png';

          this.user = {
            name: userData.employeeName || userData.customerName || 'Người dùng',
            picture: avatar
          };
        },
        error: err => {
          console.error('Lỗi khi tìm avatar:', err);
          this.user = {
            name: userData.employeeName || userData.customerName || 'Người dùng',
            picture: 'https://static.thenounproject.com/png/5034901-200.png'
          };
        }
      });
    } else {
      this.user = {
        name: 'Người dùng',
        picture: 'https://static.thenounproject.com/png/5034901-200.png'
      };
    }

    const { xl } = this.breakpointService.getBreakpointsMap();
    this.themeService.onMediaQueryChange()
      .pipe(map(([, bp]) => bp.width < xl), takeUntil(this.destroy$))
      .subscribe(isSmall => this.userPictureOnly = isSmall);

    this.themeService.onThemeChange()
      .pipe(map(({ name }) => name), takeUntil(this.destroy$))
      .subscribe(themeName => this.currentTheme = themeName);
  }

  logout() {
    if (this.router.url.includes('/customer')) {
      this.customerAuthService.logout();
      this.router.navigate(['/auth/login-customer']);
    } else {
      this.authAdminService.logout();
      this.router.navigate(['/auth/login']);
    }

    
  }

  setHeaderTitleByUrl(url: string) {
    if (url.includes('/admin')) {
      this.headerTitle = 'QUẢN TRỊ HỆ THỐNG';
    } else if (url.includes('/branch')) {
      const userData = this.authAdminService.getUserData();
      const position = userData?.position || '';
      const branchName = userData?.branchName ? ` - ${userData.branchName.toUpperCase()}` : '';
      this.headerTitle = `${(position === 'Lễ tân') ? 'LỄ TÂN' : 'QUẢN LÝ CHI NHÁNH'}${branchName}`;
    } else if (url.includes('/customer')) {
      this.headerTitle = 'KHÁCH HÀNG';
    } else {
      this.headerTitle = 'LỄ TÂN';
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  changeTheme(themeName: string) {
    this.themeService.changeTheme(themeName);
  }

  toggleSidebar(): boolean {
    this.sidebarService.toggle(true, 'menu-sidebar');
    this.layoutService.changeLayoutSize();
    return false;
  }

  navigateHome() {
    this.menuService.navigateHome();
    return false;
  }
}
