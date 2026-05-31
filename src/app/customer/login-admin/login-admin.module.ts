// login-admin.module.ts
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NbCardModule, NbButtonModule, NbInputModule, NbIconModule } from '@nebular/theme';

import { LoginAdminComponent as LoginAdminComponent2 } from './login-admin.component';
import { ResetPasswordComponent as ResetPasswordComponent2 } from './reset-password.component';
import { LoginAdminRoutingModule } from './login-admin-routing.module';
import { RegisterCustomerComponent } from './register-customer.component';

@NgModule({
  declarations: [
    LoginAdminComponent2,
    ResetPasswordComponent2,
    RegisterCustomerComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    NbCardModule,
    NbButtonModule,
    NbInputModule,
    NbIconModule,
    LoginAdminRoutingModule
  ]
})
export class LoginAdminModule { }
