import { NgModule } from '@angular/core';
import { NbLayoutModule, NbMenuModule } from '@nebular/theme';

import { ThemeModule } from '../@theme/theme.module';
import { PagesComponent } from './pages.component';
import { DashboardModule } from './dashboard/dashboard.module';
import { PagesRoutingModule } from './pages-routing.module';
import { RoomModule2 } from './room/room.module';
import { ServiceModule } from './service/service.module';
import { BookingModule } from './booking/booking-list.module';
import { EmployeeModule } from './employee/employee.module';
import { RouterModule } from '@angular/router';
import { CustomerModule } from './customer/customer.module';
import { AccountModule } from './account/account-detail.module';
import { ECommerceModule } from '../components/e-commerce/e-commerce.module';
import { ReportModule } from '../admin/report/report.module';
import { StaffModule } from '../admin/staff/staff.module';
import { BranchModule } from './branch-detail/branch.module';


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
    BranchModule
  ],
  declarations: [
    PagesComponent,
  ],
})
export class PagesModule2 {
}
