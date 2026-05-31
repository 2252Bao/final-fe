import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NbCardModule, NbButtonModule, NbInputModule, NbIconModule } from '@nebular/theme';
import { LoginComponent } from './login.component';
import { AuthRoutingModule } from './auth-routing.module';  // 🌟 Import routing module

@NgModule({
  declarations: [LoginComponent],
  imports: [
    CommonModule,
    FormsModule,
    NbCardModule,
    NbButtonModule,
    NbInputModule,
    NbIconModule,
    AuthRoutingModule  // 🌟 Kích hoạt router-outlet riêng
  ]
})
export class AuthModule { }
