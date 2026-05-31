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
  NbRadioModule,
  NbDialogModule,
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

import { BookingDateRangeFilterModule } from '../common/Booking-Date-Range-Filter/booking-date-range-filter.module';

import { NbDateFnsDateModule } from '@nebular/date-fns';
import { EmployeeListComponent } from './EmployeeList/employee-list.component';

@NgModule({
  declarations: [
  EmployeeListComponent
  ],
  imports: [
    NbDatepickerModule.forRoot(),
    NbInputModule,
    ReactiveFormsModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    NbDatepickerModule,
    ThemeModule,
    Ng2SmartTableModule,
    FullCalendarModule,
    FormsModule,
    NbInputModule,
    NbDatepickerModule.forRoot(),   // quan trọng!
     NbDateFnsDateModule, 
    NbDatepickerModule,
    BookingDateRangeFilterModule,
    NbSelectModule,
    NbInputModule,
    NbRadioModule,
    NbDatepickerModule.forRoot(), // <-- chú ý `.forRoot()`
    NbButtonModule,
    NbDialogModule.forChild(), // hoặc forRoot() nếu ở AppModule
    NbCardModule,
    FormsModule,
    BookingDateRangeFilterModule,
  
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
    RouterModule,
    NbLayoutModule,
    NbMenuModule,
    // Smart Table
    Ng2SmartTableModule,
  ]
})
export class EmployeeModule { }
