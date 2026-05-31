import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginAdminComponent } from './login-admin.component';
import { ResetPasswordComponent } from './reset-password.component';

const routes: Routes = [
  { path: '', component: LoginAdminComponent } , // 🌟 Route mặc định khi load login-admin
  { path: 'reset-password', component: ResetPasswordComponent }// ✅ Thêm dòng này
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class LoginAdminRoutingModule { }





