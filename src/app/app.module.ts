import { NgModule, LOCALE_ID } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HttpClientModule } from '@angular/common/http';
import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';

import { CoreModule } from './@core/core.module';
import { ThemeModule } from './@theme/theme.module';
import { MiscellaneousModule } from './components/miscellaneous/miscellaneous.module';

import {
  NbChatModule,
  NbDatepickerModule,
  NbDialogModule,
  NbMenuModule,
  NbSidebarModule,
  NbToastrModule,
  NbWindowModule,
} from '@nebular/theme';

import { NbDateFnsDateModule } from '@nebular/date-fns';

// 👇 Import ngôn ngữ tiếng Việt cho Angular
import { registerLocaleData } from '@angular/common';
import vi from '@angular/common/locales/vi';
registerLocaleData(vi);

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    HttpClientModule,
    AppRoutingModule,

    // 📦 Các module UI của Nebular
    NbSidebarModule.forRoot(),
    NbMenuModule.forRoot(),
    NbDatepickerModule.forRoot(),
    NbDialogModule.forRoot(), // chỉ giữ forRoot() ở đây
    NbWindowModule.forRoot(),
    NbToastrModule.forRoot(),
    NbChatModule.forRoot({
      messageGoogleMapKey: 'AIzaSyA_wNuCzia92MAmdLRzmqitRGvCF7wCZPY',
    }),

    // 📦 App custom module
    CoreModule.forRoot(),
    ThemeModule.forRoot(),
    MiscellaneousModule,

    // 📆 Cấu hình date-fns tiếng Việt và định dạng chuẩn
    NbDateFnsDateModule.forRoot({
      format: 'dd/MM/yyyy',
      parseOptions: { awareOfUnicodeTokens: true }, // optional
    }),
  ],
  providers: [
    { provide: LOCALE_ID, useValue: 'vi' }, // 🇻🇳 Set ngôn ngữ tiếng Việt toàn app
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
