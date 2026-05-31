import { NgModule } from '@angular/core';
import { CommonModule, WeekDay } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

import {
  NbAccordionModule,
  NbButtonModule,
  NbCardModule,
  NbIconModule,
  NbInputModule,
  NbListModule,
  NbMenuModule,
  NbPopoverModule,
  NbRouteTabsetModule,
  NbStepperModule,
  NbTabsetModule,
  NbToggleModule,
  NbTreeGridModule,
  NbUserModule,
  NbSelectModule,
  NbDatepicker,
  NbDatepickerModule,
  NbCalendarModule,
  NbCalendarKitModule,
  NbCalendarRangeModule,
  NbBadgeModule,
  NbLayoutModule,
} from '@nebular/theme';

import { Ng2SmartTableModule } from 'ng2-smart-table';


import { SmartTableComponent } from '../../components/tables/smart-table/smart-table.component';
import { TablesRoutingModule } from '../../components/tables/tables-routing.module';

import { ImageViewerDialogModule } from '../common/Image-Viewer-Dialog/image-viewer-dialog.module';
import { ConfirmDialogModule } from '../common/Confirm-Dialog-Component/confirm-dialog.module';


import { PriceRangeSliderModule } from '../common/Price-Range-Slider/price-range-slider.module';
import { NgxSliderModule } from '@angular-slider/ngx-slider';
import { ThemeModule } from '../../@theme/theme.module';

import { FullCalendarModule } from '@fullcalendar/angular';
import { CustomerComponent } from './customer.component';
import { CustomerRoutingModule } from './customer-routing.module';
import { CustomerListComponent } from './CustomerList/customer-list.component';
import { DateTimeTableModule } from '../common/DateTimeTable/date-time-table.module';
import { CustomerDetailComponent } from './CustomerDetail/customer-detail.component';
import { CustomerBookingListComponent } from './CustomerDetail/CustomerBooking/customer-booking-list.component';
import { CustomerInvoiceListComponent } from './CustomerDetail/CustomerInvoice/customer-invoice-list.component';


@NgModule({
  declarations: [
   CustomerComponent,
   CustomerListComponent,
   CustomerDetailComponent,
   CustomerBookingListComponent,
   CustomerInvoiceListComponent
  ],
  imports: [
    DateTimeTableModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    FullCalendarModule,
    // Custom modules
     NbCalendarModule,
      NbCalendarKitModule,
      NbCalendarRangeModule,
     NbDatepickerModule,
    ThemeModule,
   
    TablesRoutingModule,
    ConfirmDialogModule,
    ImageViewerDialogModule,
    PriceRangeSliderModule,
    NgxSliderModule,

    // Nebular modules
    NbCardModule,
    NbTreeGridModule,
    NbIconModule,
    NbInputModule,
    NbMenuModule,
    NbTabsetModule,
    NbRouteTabsetModule,
    NbStepperModule,
    NbButtonModule,
    NbListModule,
    NbAccordionModule,
    NbUserModule,
    NbToggleModule,
    NbPopoverModule,
    NbSelectModule,

    // Smart Table
    Ng2SmartTableModule,
    CustomerRoutingModule,
    CommonModule,
    Ng2SmartTableModule,
    NbCardModule, // Thêm nếu dùng nb-card, nb-card-header, nb-card-body

    CommonModule,
    NbCardModule,
    NbIconModule,
    NbTabsetModule,
    NbBadgeModule, // 👈 THÊM DÒNG NÀY
    Ng2SmartTableModule,
    NbLayoutModule,
    NbCardModule,
    NbButtonModule,
    NbIconModule,
  ]
})
export class CustomerModule { }
