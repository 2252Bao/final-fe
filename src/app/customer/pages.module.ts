import { NgModule } from '@angular/core';
import { NbLayoutModule, NbMenuModule } from '@nebular/theme';

import { ThemeModule } from '../@theme/theme.module';
import { PagesComponent } from './pages.component';

import { PagesRoutingModule } from './pages-routing.module';

import { RouterModule } from '@angular/router';

import { ECommerceModule } from '../components/e-commerce/e-commerce.module';
import { ReportModule } from '../admin/report/report.module';
import { StaffModule } from '../admin/staff/staff.module';
import { AccountModule } from '../branch_management/account/account-detail.module';
import { DashboardModule } from '../admin/dashboard/dashboard.module';
import { RoomModule2 } from '../branch_management/room/room.module';
import { ServiceModule } from '../admin/service/service.module';

import { EmployeeModule } from '../branch_management/employee/employee.module';
import { CustomerModule } from '../branch_management/customer/customer.module';
import { BranchModule } from '../branch_management/branch-detail/branch.module';
import { BookingModule } from './booking/booking-list.module';
import { InvoiceModule } from './invoice/invoice.module';
import { FaceModule } from './face/face.module';
import { LoginAdminModule } from './login-admin/login-admin.module';
import { ChatUiModule } from './chatbox/chat-ui.module';



@NgModule({
  imports: [
    ECommerceModule,
    AccountModule,
    PagesRoutingModule,
    ThemeModule,
    NbMenuModule,
    DashboardModule,
    RoomModule2,
    ServiceModule,
    BookingModule,
    EmployeeModule,
    RouterModule,
    NbLayoutModule,
    NbMenuModule,
    CustomerModule,
    ReportModule,
    StaffModule,
    BranchModule,
    InvoiceModule,
    FaceModule,
        LoginAdminModule,
        ChatUiModule
  ],
  declarations: [
    PagesComponent,
  ],
})
export class PagesModule3 {
}
