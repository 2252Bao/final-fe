import { ExtraOptions, RouterModule, Routes } from '@angular/router';
import { NgModule } from '@angular/core';
import {
  NbAuthComponent,
  NbLoginComponent,
  NbLogoutComponent,
  NbRegisterComponent,
  NbRequestPasswordComponent,
  NbResetPasswordComponent,
} from '@nebular/auth';
import { NotFoundComponent } from './components/miscellaneous/not-found/not-found.component';
import { AccessDeniedComponent } from './components/miscellaneous/access-denied/access-denied.component';
import { LoginAdminComponent } from './admin/login-admin/login-admin.component';
import { ResetPasswordComponent } from './admin/login-admin/reset-password.component';
import { LoginAdminComponent as CustomerLoginComponent } from './customer/login-admin/login-admin.component';
import { ResetPasswordComponent as CustomerResetPasswordComponent } from './customer/login-admin/reset-password.component';
import { RegisterCustomerComponent } from './customer/login-admin/register-customer.component';
export const routes: Routes = [
  {
    path: 'admin',
    loadChildren: () => import('./admin/pages.module')
      .then(m => m.PagesModule2),
  },
  {
    path: 'components',
    loadChildren: () => import('./components/pages.module')
      .then(m => m.PagesModule),
  },
  {
    path: 'branch',
    loadChildren: () => import('./branch_management/pages.module')
      .then(m => m.PagesModule2),
  },
  {
    path: 'customer',
    loadChildren: () => import('./customer/pages.module')
      .then(m => m.PagesModule3),
  },
  {
    path: 'miscellaneous',
    component: NbAuthComponent,
    children: [
      {
        path: '404',
        component: NotFoundComponent,
      },
      {
        path: '403',
        component: AccessDeniedComponent,
      },
    ]
  },
 {
    path: 'auth',
    component: NbAuthComponent,
    children: [
      { path: '', component: NbLoginComponent },
      { path: 'login', component: LoginAdminComponent },
      { path: 'login-customer', component: CustomerLoginComponent }, // ✅ Thêm route login khách
      { path: 'reset-password', component: ResetPasswordComponent },
      { path: 'reset-password-customer', component: CustomerResetPasswordComponent }, // ✅ Thêm route reset khách
    
 { path: 'register', component: RegisterCustomerComponent },     ],
  },
  { path: '', redirectTo: 'miscellaneous/404', pathMatch: 'full' },
  { path: '**', redirectTo: 'miscellaneous/404' },
];

const config: ExtraOptions = {
  useHash: false,
};

@NgModule({
  imports: [RouterModule.forRoot(routes, config)],
  exports: [RouterModule],
})
export class AppRoutingModule {
}