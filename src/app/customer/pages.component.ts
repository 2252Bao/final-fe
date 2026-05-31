// src/app/pages/pages.component.ts
import { Component } from '@angular/core';
import { NbIconLibraries } from '@nebular/theme';
import { getMenuItems } from './pages-menu';
import { AuthService } from '../auth/auth.service';


@Component({
  selector: 'ngx-pages',
  styleUrls: ['pages.component.scss'],
  template: `
    <ngx-one-column-layout>
      <nb-menu [items]="menu"></nb-menu>
      <router-outlet></router-outlet>
    </ngx-one-column-layout>
  `,
})
export class PagesComponent {
  menu = [];

  constructor(
    private iconLibraries: NbIconLibraries,
    private authService: AuthService,
  ) {
    const role = this.authService.getUserRole();
    this.menu = getMenuItems(role);

    iconLibraries.registerFontPack('fa', { packClass: 'fa', iconClassPrefix: 'fa' });
    iconLibraries.registerFontPack('far', { packClass: 'far', iconClassPrefix: 'fa' });
    iconLibraries.registerFontPack('ion', { iconClassPrefix: 'ion' });
  }
}
