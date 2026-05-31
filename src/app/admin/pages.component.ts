import { Component } from '@angular/core';

import { MENU_ITEMS } from './pages-menu';
import { NbIconLibraries } from '@nebular/theme';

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

  menu = MENU_ITEMS;
  evaIcons = [];

  constructor(private iconLibraries: NbIconLibraries) {
    this.evaIcons = Array.from(iconLibraries.getPack('eva').icons.keys())
    .filter(icon => icon.indexOf('outline') === -1);

    iconLibraries.registerFontPack('fa', { packClass: 'fa', iconClassPrefix: 'fa' });
    iconLibraries.registerFontPack('far', { packClass: 'far', iconClassPrefix: 'fa' });
    iconLibraries.registerFontPack('ion', { iconClassPrefix: 'ion' });
  }
}
