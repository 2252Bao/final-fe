import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NbCardModule, NbButtonModule, NbInputModule, NbIconModule } from '@nebular/theme';
import { LoginAdminComponent } from './login-admin.component';
import { LoginAdminRoutingModule } from './login-admin-routing.module';  // 🌟 Import routing
import { ResetPasswordComponent } from './reset-password.component';


@NgModule({
  declarations: [LoginAdminComponent,ResetPasswordComponent ],
  imports: [
    CommonModule,
    FormsModule,
    NbCardModule,
    NbButtonModule,
    NbInputModule,
    NbIconModule,
    LoginAdminRoutingModule  // 🌟 Đừng quên import vào module
  ]
})
export class LoginAdminModule { }
