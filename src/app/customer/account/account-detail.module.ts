import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NbCardModule, NbButtonModule, NbInputModule, NbSelectModule, NbIconModule, NbToastrModule } from '@nebular/theme';
import { AccountDetailComponent } from './account-detail.component';
import { AccountRoutingModule } from './account-detail-routing.module';


@NgModule({
  declarations: [
    AccountDetailComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    NbCardModule,
    NbButtonModule,
    NbInputModule,
    NbSelectModule,
    NbIconModule,
    NbToastrModule.forRoot(),  // Nếu cần
    AccountRoutingModule,  // Đảm bảo có module routing nếu có
  ],
  exports: [
    AccountDetailComponent  // Xuất component này để module khác dùng
  ]
})
export class AccountModule { }
