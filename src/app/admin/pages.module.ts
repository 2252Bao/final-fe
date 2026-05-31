import { NgModule } from '@angular/core';
import { NbMenuModule } from '@nebular/theme';

import { ThemeModule } from '../@theme/theme.module';
import { PagesComponent } from './pages.component';
import { DashboardModule } from './dashboard/dashboard.module';
import { PagesRoutingModule } from './pages-routing.module';
import { RoomModule } from './room/room.module';
import { ServiceModule } from './service/service.module';
import { ECommerceModule } from '../components/e-commerce/e-commerce.module';
import { ReportModule } from './report/report.module';
import { CatagoryModule } from './catagory/catagory.module';
import { CustomerModule } from '../branch_management/customer/customer.module';
import { StaffModule } from './staff/staff.module';
import { AccountModule } from '../branch_management/account/account-detail.module';
import { HotelPolicyModule } from './hotel-policy/hotel-policy.module';
import { HotelModule } from './hotel-list/hotel.module';
import { LoginAdminModule } from './login-admin/login-admin.module';
import { WaitingListModule } from './waiting-list/waiting-list.module';
import { NationalOccupancyModule } from './national-occupancy/national-occupancy.module';
import { TrainingDataModule } from './training-data/training-data.module';
import { AddressConfigModule } from './address-config/address-config.module';


@NgModule({
  imports: [
    PagesRoutingModule,
    ThemeModule,
    NbMenuModule,
    DashboardModule,
    RoomModule,
    ServiceModule,
    ECommerceModule,
    ReportModule,
    CatagoryModule,
    CustomerModule,
    StaffModule,
    AccountModule,
    HotelPolicyModule,
    HotelModule,
    LoginAdminModule,
    WaitingListModule,
    NationalOccupancyModule,
    TrainingDataModule,

    AddressConfigModule
  ],
  declarations: [
    PagesComponent,
  ],
})
export class PagesModule2 {
}
